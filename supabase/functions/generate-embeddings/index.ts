import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Split text into chunks for embedding
function chunkText(text: string, chunkSize: number = 1000, overlap: number = 200): string[] {
  const chunks: string[] = [];
  let start = 0;
  
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    let chunk = text.slice(start, end);
    
    // Try to break at sentence boundary
    if (end < text.length) {
      const lastPeriod = chunk.lastIndexOf('.');
      const lastNewline = chunk.lastIndexOf('\n');
      const breakPoint = Math.max(lastPeriod, lastNewline);
      
      if (breakPoint > chunkSize * 0.5) {
        chunk = chunk.slice(0, breakPoint + 1);
      }
    }
    
    chunks.push(chunk.trim());
    start = start + chunk.length - overlap;
    
    if (start >= text.length) break;
    if (chunks.length > 100) break; // Safety limit
  }
  
  return chunks.filter(c => c.length > 50);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { projectId, documentId, content } = await req.json();

    if (!projectId || !content) {
      throw new Error('projectId and content are required');
    }

    console.log(`Generating embeddings for project ${projectId}, document ${documentId}`);

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Split content into chunks
    const chunks = chunkText(content);
    console.log(`Split content into ${chunks.length} chunks`);

    // Generate embeddings for each chunk
    const embeddings: Array<{
      content: string;
      embedding: number[];
      chunk_index: number;
    }> = [];

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      
      try {
        const embeddingResponse = await fetch('https://api.openai.com/v1/embeddings', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'text-embedding-3-small',
            input: chunk,
          }),
        });

        if (!embeddingResponse.ok) {
          const errorText = await embeddingResponse.text();
          console.error(`OpenAI embedding error for chunk ${i}:`, errorText);
          continue;
        }

        const embeddingData = await embeddingResponse.json();
        const embedding = embeddingData.data[0]?.embedding;

        if (embedding) {
          embeddings.push({
            content: chunk,
            embedding,
            chunk_index: i,
          });
        }
      } catch (chunkError) {
        console.error(`Error processing chunk ${i}:`, chunkError);
      }

      // Small delay to avoid rate limiting
      if (i < chunks.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    console.log(`Generated ${embeddings.length} embeddings`);

    // Delete existing embeddings for this document (if any)
    if (documentId) {
      const { error: deleteError } = await supabase
        .from('project_embeddings')
        .delete()
        .eq('document_id', documentId);

      if (deleteError) {
        console.error('Error deleting existing embeddings:', deleteError);
      }
    }

    // Insert new embeddings
    const embeddingRecords = embeddings.map(e => ({
      project_id: projectId,
      document_id: documentId || null,
      content: e.content,
      embedding: `[${e.embedding.join(',')}]`,
      chunk_index: e.chunk_index,
      metadata: {
        chunk_size: e.content.length,
        total_chunks: chunks.length,
      },
    }));

    if (embeddingRecords.length > 0) {
      const { error: insertError } = await supabase
        .from('project_embeddings')
        .insert(embeddingRecords);

      if (insertError) {
        console.error('Error inserting embeddings:', insertError);
        throw new Error('Failed to store embeddings');
      }
    }

    return new Response(JSON.stringify({
      success: true,
      chunks_processed: embeddings.length,
      total_chunks: chunks.length,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in generate-embeddings:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
