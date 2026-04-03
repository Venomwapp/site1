import { cn } from '@/lib/utils'
import { ArrowRight, PhoneCall } from 'lucide-react'
import { motion } from 'framer-motion'

interface HeroSectionProps {
  onOpenModal: () => void
}

export function HeroSection({ onOpenModal }: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0a0a08] pt-16"
    >
      {/* Radial shade */}
      <div aria-hidden="true" className="absolute inset-0 size-full overflow-hidden">
        <div
          className={cn(
            'absolute inset-0 isolate -z-10',
            'bg-[radial-gradient(20%_80%_at_20%_0%,rgba(200,230,76,0.08),transparent)]'
          )}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-5 px-6">
        {/* Badge pill */}
        <motion.a
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          href="#problema"
          className="group flex w-fit items-center gap-3 rounded-full border border-[#333330] bg-[#1a1a17] p-1 shadow-xs transition-all hover:border-[#c8e64c]/30"
        >
          <div className="rounded-full border border-[#c8e64c]/30 bg-[#c8e64c]/10 px-2.5 py-0.5">
            <p className="font-mono text-xs font-semibold text-[#c8e64c]">NOVO</p>
          </div>
          <span className="text-xs text-[#8a8a7e]">aceitando novos projetos parceiros</span>
          <span className="block h-5 border-l border-[#333330]" />
          <div className="pr-1.5">
            <ArrowRight className="size-3 -translate-x-0.5 text-[#8a8a7e] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-[#c8e64c]" />
          </div>
        </motion.a>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="max-w-4xl text-balance font-heading text-4xl font-bold leading-tight text-white md:text-6xl"
        >
          A tecnologia certa pode resolver qualquer problema da sua empresa.{' '}
          <span className="relative inline-block">
            <span className="text-[#c8e64c]">A VenomW constrói essa solução.</span>
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 1.4 }}
              className="absolute -bottom-2 left-0 h-1 w-full origin-left rounded-full bg-[#c8e64c]/40"
            />
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="max-w-2xl text-sm tracking-wider text-[#8a8a7e] sm:text-lg md:text-xl"
        >
          Cada solução é construída do zero, sob medida, com alta tecnologia e os fundadores
          envolvidos diretamente no seu projeto.
        </motion.p>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.9 }}
          className="flex w-fit items-center gap-3 pt-2"
        >
          <button
            onClick={onOpenModal}
            className="group relative inline-flex items-center gap-2 rounded-full bg-[#c8e64c] px-8 py-4 text-sm font-bold text-[#0a0a08] transition hover:brightness-110 md:text-base"
          >
            <span className="absolute inset-0 rounded-full bg-[#c8e64c] opacity-50 blur-lg transition group-hover:opacity-75" />
            <PhoneCall className="relative size-4" />
            <span className="relative">AGENDAR CALL DE QUALIFICAÇÃO</span>
          </button>
          <a
            href="#problema"
            className="inline-flex items-center gap-2 rounded-full border border-[#333330] bg-[#1a1a17] px-6 py-4 text-sm font-medium text-[#8a8a7e] transition hover:border-[#c8e64c]/30 hover:text-white md:text-base"
          >
            Saiba mais
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </a>
        </motion.div>
      </div>

      {/* Bottom gradient fade */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0a0a08] to-transparent" />

    </section>
  )
}
