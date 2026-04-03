import { useEffect } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Clock, ArrowRight } from 'lucide-react'
import { blogArticles } from '@/data/blog-articles'
import { FooterSection } from '@/components/ui/footer-section'

function renderMarkdown(content: string) {
  const lines = content.split('\n')
  const elements: React.ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // Headings
    if (line.startsWith('## ')) {
      elements.push(
        <h2 key={i} className="mt-12 mb-4 font-heading text-2xl font-bold text-white md:text-3xl">
          {processInline(line.slice(3))}
        </h2>
      )
      i++
      continue
    }

    // Horizontal rule
    if (line.trim() === '---') {
      elements.push(<hr key={i} className="my-10 border-[#333330]" />)
      i++
      continue
    }

    // Unordered list items
    if (line.startsWith('- ')) {
      const items: string[] = []
      while (i < lines.length && lines[i].startsWith('- ')) {
        items.push(lines[i].slice(2))
        i++
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-4 space-y-2 pl-6">
          {items.map((item, j) => (
            <li key={j} className="list-disc text-[#c5c5b8]">{processInline(item)}</li>
          ))}
        </ul>
      )
      continue
    }

    // Empty line
    if (line.trim() === '') {
      i++
      continue
    }

    // Paragraph
    elements.push(
      <p key={i} className="my-4 text-lg leading-relaxed text-[#c5c5b8]">
        {processInline(line)}
      </p>
    )
    i++
  }

  return elements
}

function processInline(text: string): React.ReactNode {
  const parts: React.ReactNode[] = []
  const regex = /\*\*(.+?)\*\*/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    parts.push(
      <strong key={match.index} className="font-semibold text-white">
        {match[1]}
      </strong>
    )
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return parts.length === 1 ? parts[0] : parts
}

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>()

  useEffect(() => { window.scrollTo(0, 0) }, [slug])

  const article = blogArticles.find((a) => a.slug === slug)

  if (!article) return <Navigate to="/blog" replace />

  const currentIndex = blogArticles.indexOf(article)
  const nextArticle = blogArticles[currentIndex + 1] || blogArticles[0]

  return (
    <div className="min-h-screen bg-[#0a0a08] text-white">
      {/* Nav */}
      <nav className="fixed top-0 z-50 w-full border-b border-white/5 bg-[#0a0a08]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-heading text-xl font-bold">
            Venom<span className="text-[#c8e64c]">W</span>
          </Link>
          <Link
            to="/blog"
            className="flex items-center gap-2 text-sm text-[#8a8a7e] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Blog
          </Link>
        </div>
      </nav>

      <article className="mx-auto max-w-3xl px-6 pt-28 pb-20">
        {/* Meta */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-[#8a8a7e]">
            <span className="rounded-full bg-[#c8e64c]/15 px-3 py-1 text-xs font-medium text-[#c8e64c]">
              {article.category}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {article.readingTime} min de leitura
            </span>
            <span>
              {new Date(article.publishedAt).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </div>

          <h1 className="font-heading text-3xl font-bold leading-tight md:text-4xl lg:text-5xl">
            {article.title}
          </h1>

          <div className="mt-8 h-px w-full bg-gradient-to-r from-[#c8e64c]/30 via-[#c8e64c]/10 to-transparent" />
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-8"
        >
          {renderMarkdown(article.content)}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-16 rounded-2xl border border-[#c8e64c]/20 bg-gradient-to-br from-[#c8e64c]/10 to-transparent p-8 text-center md:p-12"
        >
          <h3 className="font-heading text-2xl font-bold">Quer transformar seu negócio?</h3>
          <p className="mx-auto mt-3 max-w-md text-[#8a8a7e]">
            Agende uma call de qualificação com Pedro e Samuel e descubra o que a Venomw pode construir para você.
          </p>
          <a
            href="https://www.venomw.com.br"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#c8e64c] px-6 py-3 text-sm font-semibold text-[#0a0a08] transition-transform hover:scale-105"
          >
            Conhecer a Venomw
            <ArrowRight className="h-4 w-4" />
          </a>
        </motion.div>

        {/* Next article */}
        {nextArticle.slug !== article.slug && (
          <div className="mt-16 border-t border-white/5 pt-10">
            <p className="mb-3 text-xs font-medium tracking-widest uppercase text-[#8a8a7e]">Próximo artigo</p>
            <Link
              to={`/blog/${nextArticle.slug}`}
              className="group flex items-center justify-between gap-4 rounded-xl border border-white/5 bg-[#141412] p-6 transition-all hover:border-[#c8e64c]/20 hover:bg-[#1a1a17]"
            >
              <div>
                <h4 className="font-heading text-lg font-bold transition-colors group-hover:text-[#c8e64c]">
                  {nextArticle.title}
                </h4>
                <p className="mt-1 text-sm text-[#8a8a7e]">{nextArticle.readingTime} min de leitura</p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#c8e64c] transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        )}
      </article>

      <div className="bg-[#0a0a08]">
        <FooterSection />
      </div>
    </div>
  )
}
