import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Clock, ArrowLeft } from 'lucide-react'
import { blogArticles } from '@/data/blog-articles'
import { FooterSection } from '@/components/ui/footer-section'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
}

const categoryColors: Record<string, string> = {
  Mercado: 'bg-blue-500/20 text-blue-400',
  Fundadores: 'bg-purple-500/20 text-purple-400',
  Negócios: 'bg-amber-500/20 text-amber-400',
  Processo: 'bg-emerald-500/20 text-emerald-400',
  Venomw: 'bg-[#c8e64c]/20 text-[#c8e64c]',
}

export function BlogListingPage() {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  const featured = blogArticles[0]
  const rest = blogArticles.slice(1)

  return (
    <div className="min-h-screen bg-[#0a0a08] text-white">
      {/* Nav */}
      <nav className="fixed top-0 z-50 w-full border-b border-white/5 bg-[#0a0a08]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-heading text-xl font-bold">
            Venom<span className="text-[#c8e64c]">W</span>
          </Link>
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-[#8a8a7e] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-6 pt-28 pb-20">
        {/* Header */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="mb-16"
        >
          <motion.p variants={fadeUp} className="mb-3 text-sm font-medium tracking-widest uppercase text-[#c8e64c]">
            Blog
          </motion.p>
          <motion.h1 variants={fadeUp} className="font-heading text-4xl font-bold leading-tight md:text-5xl">
            Artigos & Insights
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-4 max-w-2xl text-lg text-[#8a8a7e]">
            Tudo sobre tecnologia, SaaS, inteligência artificial e o futuro do mercado digital brasileiro.
          </motion.p>
        </motion.div>

        {/* Featured Article */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mb-16"
        >
          <Link
            to={`/blog/${featured.slug}`}
            className="group relative block overflow-hidden rounded-2xl border border-white/5 bg-[#141412] transition-all duration-300 hover:border-[#c8e64c]/20 hover:bg-[#1a1a17]"
          >
            <div className="flex flex-col md:flex-row">
              {/* Cover placeholder */}
              <div className="relative flex h-64 items-center justify-center bg-gradient-to-br from-[#c8e64c]/10 to-transparent md:h-auto md:w-2/5">
                <span className="font-heading text-3xl font-bold text-[#c8e64c]/30">{featured.coverLabel}</span>
                <div className="absolute top-4 left-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${categoryColors[featured.category] || 'bg-white/10 text-white/60'}`}>
                    {featured.category}
                  </span>
                </div>
              </div>
              {/* Content */}
              <div className="flex flex-1 flex-col justify-center p-8 md:p-10">
                <span className="mb-3 text-xs font-medium tracking-widest uppercase text-[#c8e64c]">Destaque</span>
                <h2 className="font-heading text-2xl font-bold leading-tight transition-colors group-hover:text-[#c8e64c] md:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-4 line-clamp-3 text-[#8a8a7e]">{featured.excerpt}</p>
                <div className="mt-6 flex items-center gap-4 text-sm text-[#8a8a7e]">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {featured.readingTime} min de leitura
                  </span>
                  <span>{new Date(featured.publishedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                </div>
                <div className="mt-6 flex items-center gap-2 text-sm font-medium text-[#c8e64c]">
                  Ler artigo completo
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Articles Grid */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {rest.map((article) => (
            <motion.div key={article.slug} variants={fadeUp}>
              <Link
                to={`/blog/${article.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-white/5 bg-[#141412] transition-all duration-300 hover:border-[#c8e64c]/20 hover:bg-[#1a1a17]"
              >
                {/* Cover placeholder */}
                <div className="relative flex h-44 items-center justify-center bg-gradient-to-br from-[#c8e64c]/5 to-transparent">
                  <span className="font-heading text-xl font-bold text-[#c8e64c]/20">{article.coverLabel}</span>
                  <div className="absolute top-3 left-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryColors[article.category] || 'bg-white/10 text-white/60'}`}>
                      {article.category}
                    </span>
                  </div>
                </div>
                {/* Content */}
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-heading text-lg font-bold leading-snug transition-colors group-hover:text-[#c8e64c]">
                    {article.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 flex-1 text-sm text-[#8a8a7e]">{article.excerpt}</p>
                  <div className="mt-4 flex items-center gap-3 text-xs text-[#8a8a7e]">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {article.readingTime} min
                    </span>
                    <span>{new Date(article.publishedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-xs font-medium text-[#c8e64c]">
                    Ler mais
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </main>

      <div className="bg-[#0a0a08]">
        <FooterSection />
      </div>
    </div>
  )
}
