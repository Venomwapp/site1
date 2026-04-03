import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * Extract readable text from a PDF binary buffer.
 * Uses a lightweight approach that parses PDF text operators (BT/ET blocks)
 * without requiring heavy external libraries like pdfjs-dist.
 */
function extractTextFromPdfBytes(buffer: Uint8Array): string {
  const decoder = new TextDecoder('latin1');
  const raw = decoder.decode(buffer);

  const textParts: string[] = [];

  // Strategy 1: Extract text from BT...ET blocks (PDF text objects)
  const btEtRegex = /BT\s([\s\S]*?)ET/g;
  let btMatch;
  while ((btMatch = btEtRegex.exec(raw)) !== null) {
    const block = btMatch[1];

    // Extract text from Tj operator: (text) Tj
    const tjRegex = /\(([^)]*)\)\s*Tj/g;
    let tjMatch;
    while ((tjMatch = tjRegex.exec(block)) !== null) {
      const decoded = decodePdfString(tjMatch[1]);
      if (decoded.trim()) textParts.push(decoded);
    }

    // Extract text from TJ operator: [(text) num (text)] TJ
    const tjArrayRegex = /\[([\s\S]*?)\]\s*TJ/g;
    let tjArrMatch;
    while ((tjArrMatch = tjArrayRegex.exec(block)) !== null) {
      const items = tjArrMatch[1];
      const strRegex = /\(([^)]*)\)/g;
      let strMatch;
      const parts: string[] = [];
      while ((strMatch = strRegex.exec(items)) !== null) {
        parts.push(decodePdfString(strMatch[1]));
      }
      if (parts.length > 0) textParts.push(parts.join(''));
    }
  }

  // Strategy 2: If BT/ET extraction yielded little, try extracting printable ASCII sequences
  if (textParts.join('').trim().length < 100) {
    const asciiParts: string[] = [];
    let current = '';
    for (let i = 0; i < buffer.length; i++) {
      const byte = buffer[i];
      if (byte >= 32 && byte <= 126) {
        current += String.fromCharCode(byte);
      } else if (byte === 10 || byte === 13) {
        if (current.trim().length > 3) {
          asciiParts.push(current.trim());
        }
        current = '';
      } else {
        if (current.trim().length > 3) {
          asciiParts.push(current.trim());
        }
        current = '';
      }
    }
    if (current.trim().length > 3) {
      asciiParts.push(current.trim());
    }

    // Filter out PDF structural commands and keep meaningful text
    const filtered = asciiParts.filter(part => {
      if (/^[0-9]+ [0-9]+ obj/.test(part)) return false;
      if (/^(endobj|endstream|stream|xref|trailer|startxref)/.test(part)) return false;
      if (/^\/[A-Z]/.test(part) && part.length < 30) return false;
      if (/^<[0-9A-Fa-f]+>$/.test(part)) return false;
      if (part.length < 4) return false;
      return /[a-zA-ZÀ-ÿ]{2,}/.test(part);
    });

    if (filtered.length > 0 && filtered.join(' ').length > textParts.join(' ').length) {
      return filtered.join('\n').replace(/\s{2,}/g, ' ').trim();
    }
  }

  return textParts.join(' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/(\w)\s+(\w)/g, '$1 $2')
    .trim();
}

function decodePdfString(str: string): string {
  return str
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\');
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      throw new Error('No file provided');
    }

    console.log(`Extracting text from: ${file.name}, size: ${file.size} bytes, type: ${file.type}`);

    let textContent = '';
    let pageCount = 0;

    // Handle PDF files
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      console.log('Processing PDF file...');

      try {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = new Uint8Array(arrayBuffer);

        textContent = extractTextFromPdfBytes(buffer);

        // Estimate page count from PDF structure
        const raw = new TextDecoder('latin1').decode(buffer);
        const pageMatches = raw.match(/\/Type\s*\/Page[^s]/g);
        pageCount = pageMatches ? pageMatches.length : 1;

        console.log(`PDF parsed: ~${pageCount} pages, ${textContent.length} characters extracted`);

        if (!textContent || textContent.trim().length < 50) {
          console.warn('PDF text extraction yielded minimal content - PDF might be scanned/image-based');
          return new Response(JSON.stringify({
            success: false,
            error: 'pdf_scanned',
            message: 'Este PDF parece ser uma imagem escaneada. Por favor, envie um PDF com texto selecionável, ou copie o conteúdo para um arquivo TXT.',
            suggestions: [
              'Copie o texto do contrato para um arquivo .txt',
              'Exporte o documento original como PDF (não escaneado)',
              'Use um serviço de OCR para converter a imagem em texto'
            ]
          }), {
            status: 422,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      } catch (pdfError) {
        console.error('PDF parsing failed:', pdfError);

        return new Response(JSON.stringify({
          success: false,
          error: 'pdf_unreadable',
          message: 'Não foi possível processar este PDF. Tente enviar em formato TXT ou um PDF diferente.',
          suggestions: [
            'Verifique se o PDF não está protegido por senha',
            'Tente exportar o documento como TXT',
            'Copie e cole o conteúdo em um arquivo de texto'
          ]
        }), {
          status: 422,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    } else {
      // For text files
      textContent = await file.text();
      console.log(`Text file read: ${textContent.length} characters`);
    }

    // Clean up extracted text
    textContent = textContent
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    // Calculate stats
    const wordCount = textContent.split(/\s+/).filter(w => w.length > 0).length;
    const lineCount = textContent.split('\n').length;

    return new Response(JSON.stringify({
      success: true,
      data: {
        text: textContent,
        stats: {
          characters: textContent.length,
          words: wordCount,
          lines: lineCount,
          pages: pageCount || null,
        },
        preview: textContent.substring(0, 2000) + (textContent.length > 2000 ? '...' : ''),
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in extract-text:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
