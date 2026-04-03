import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { blogArticles } from '@/data/blog-articles'
import { HoverBorderGradient } from '@/components/ui/hover-border-gradient'
import { FooterSection } from '@/components/ui/footer-section'
import { HeroSection } from '@/components/ui/hero-section'
import {
  motion,
  useInView,
  AnimatePresence,
} from 'framer-motion'
import {
  ArrowRight,
  Target,
  Plus,
  X,
  Send,
  CheckCircle2,
  Layers,
  Eye,
  Handshake,
  Wrench,
  Bot,
  Megaphone,
  Rocket,
  Quote,
  Clock,
  BookOpen,
} from 'lucide-react'

/* ──────────────────────────────────────────────
   Animation Variants
   ────────────────────────────────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' as const } },
}

const slideLeft = {
  hidden: { opacity: 0, x: -60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: 'easeOut' as const } },
}

const slideRight = {
  hidden: { opacity: 0, x: 60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: 'easeOut' as const } },
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

const stagger = {
  visible: { transition: { staggerChildren: 0.15 } },
}

function Section({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode
  className?: string
  id?: string
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.section
      ref={ref}
      id={id}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={stagger}
      className={`relative px-6 py-28 md:py-40 ${className}`}
    >
      {children}
    </motion.section>
  )
}

/* ──────────────────────────────────────────────
   Background Effects
   ────────────────────────────────────────────── */

function GlowOrb({ className }: { className?: string }) {
  return (
    <motion.div
      className={`pointer-events-none absolute rounded-full blur-[120px] ${className}`}
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.15, 0.25, 0.15],
      }}
      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

function GlowDivider() {
  return (
    <div className="relative py-4">
      <div className="mx-auto h-px max-w-3xl bg-gradient-to-r from-transparent via-[#c8e64c]/30 to-transparent" />
    </div>
  )
}

/* ──────────────────────────────────────────────
   Navbar
   ────────────────────────────────────────────── */

function Navbar({ onOpenModal }: { onOpenModal: () => void }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <AnimatePresence>
      {scrolled && (
        <motion.nav
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed top-0 right-0 left-0 z-50 border-b border-white/5 bg-[#0a0a08]/80 backdrop-blur-xl"
        >
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
            <a href="#hero" className="font-heading text-xl font-bold text-white">
              Venom<span className="text-[#c8e64c]">W</span>
            </a>
            <div className="flex items-center gap-6">
              <Link
                to="/blog"
                className="text-sm font-medium text-[#8a8a7e] transition hover:text-white"
              >
                Blog
              </Link>
              <button
                onClick={onOpenModal}
                className="rounded-full bg-[#c8e64c] px-5 py-2 text-sm font-semibold text-[#0a0a08] transition hover:brightness-110"
              >
                Agendar Call
              </button>
            </div>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}

/* ──────────────────────────────────────────────
   Seção 1 — Manifesto (O Problema)
   Estilo: frases de impacto alternando tamanhos
   ────────────────────────────────────────────── */

function Manifesto() {
  return (
    <Section id="problema" className="bg-[#0a0a08]">
      <GlowOrb className="top-0 left-1/2 h-[400px] w-[400px] -translate-x-1/2 bg-[#c8e64c]/5" />

      <div className="relative mx-auto max-w-4xl space-y-16 text-center">
        <motion.p
          variants={fadeUp}
          className="font-heading text-3xl font-bold leading-snug text-white md:text-5xl lg:text-6xl"
        >
          A tecnologia já evoluiu o suficiente.
        </motion.p>

        <motion.p
          variants={fadeUp}
          className="text-xl text-[#8a8a7e] md:text-2xl"
        >
          O que falta é alguém que saiba <span className="font-bold text-white">EXATAMENTE</span> qual solução construir.
        </motion.p>

        <motion.div variants={fadeUp} className="space-y-6">
          <p className="text-lg text-[#8a8a7e] md:text-xl">
            O mercado oferece ferramentas. Sistemas. Plataformas.
          </p>
          <p className="font-heading text-2xl font-semibold text-white md:text-3xl">
            Mas nada foi construído para <span className="text-[#c8e64c]">a sua empresa.</span>
          </p>
        </motion.div>

        <motion.p
          variants={fadeUp}
          className="text-lg leading-relaxed text-[#8a8a7e] md:text-xl"
        >
          Você usa metade, ignora o resto e mesmo assim paga.
          <br className="hidden md:block" />
          O problema continua lá — só com uma camada de tecnologia por cima.
        </motion.p>

        <motion.div variants={scaleIn}>
          <span className="inline-block rounded-full border border-[#c8e64c]/30 bg-[#c8e64c]/10 px-8 py-4 font-heading text-xl font-bold text-[#c8e64c] md:text-2xl">
            Isso é o que a VenomW resolve.
          </span>
        </motion.div>
      </div>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   Seção 2 — Como Trabalhamos (2 colunas)
   Esquerda: título grande | Direita: timeline
   ────────────────────────────────────────────── */

function ComoTrabalhamos() {
  const steps = [
    {
      n: '01',
      title: 'Mapeamos tudo',
      desc: 'Os fundadores conversam direto com você até entender cada problema que trava sua empresa.',
    },
    {
      n: '02',
      title: 'Desenhamos a solução',
      desc: 'Marketing, estratégia e programação juntos. Uma solução por problema encontrado.',
    },
    {
      n: '03',
      title: 'Executamos imediato',
      desc: 'Validamos com você, ajustamos e começamos no mesmo dia.',
    },
  ]

  return (
    <Section className="overflow-hidden bg-[#0a0a08]">
      <GlowOrb className="right-0 top-1/4 h-[400px] w-[400px] bg-[#c8e64c]/5" />

      <div className="mx-auto grid max-w-6xl items-center gap-16 md:grid-cols-2">
        {/* Left — Big text */}
        <div>
          <motion.h2
            variants={slideLeft}
            className="font-heading text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl"
          >
            Simples de
            <br />
            <span className="text-[#c8e64c]">explicar.</span>
          </motion.h2>
          <motion.p variants={slideLeft} className="mt-6 max-w-md text-lg text-[#8a8a7e]">
            Cada projeto é único, construído do zero com os dois fundadores envolvidos.
          </motion.p>
          <motion.div variants={slideLeft} className="mt-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c8e64c]/30 bg-[#c8e64c]/10 px-5 py-2.5 font-heading text-sm font-bold text-[#c8e64c]">
              <span className="text-2xl">30</span> dias de execução
            </span>
          </motion.div>
        </div>

        {/* Right — Steps */}
        <div className="space-y-0">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, x: 50 },
                visible: {
                  opacity: 1,
                  x: 0,
                  transition: { duration: 0.6, delay: i * 0.15 },
                },
              }}
              className="group relative flex gap-5 border-l-2 border-[#333330] py-8 pl-8 transition-colors hover:border-[#c8e64c]"
            >
              <span className="absolute -left-[13px] top-8 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#333330] bg-[#0a0a08] text-[10px] font-bold text-[#c8e64c] transition group-hover:border-[#c8e64c] group-hover:bg-[#c8e64c] group-hover:text-[#0a0a08]">
                {step.n}
              </span>
              <div>
                <h3 className="font-heading text-lg font-bold text-white">{step.title}</h3>
                <p className="mt-1 text-sm text-[#8a8a7e]">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   Seção 3 — Sócios (cards enxutos com números)
   ────────────────────────────────────────────── */

function Socios() {
  return (
    <Section className="overflow-hidden bg-[#0a0a08]">
      <GlowOrb className="left-0 top-0 h-[400px] w-[400px] bg-[#c8e64c]/5" />

      <div className="mx-auto mb-16 max-w-3xl text-center">
        <motion.h2
          variants={fadeUp}
          className="font-heading text-4xl font-bold text-white md:text-6xl"
        >
          Os <span className="text-[#c8e64c]">fundadores</span>
          <br />
          no seu projeto.
        </motion.h2>
      </div>

      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
        {/* Pedro */}
        <motion.div variants={slideLeft}>
          <HoverBorderGradient className="h-full p-8">
            <div className="mb-6 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#c8e64c]/10 font-heading text-2xl font-bold text-[#c8e64c]">
                P
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-white">Pedro Silvestrini</h3>
                <p className="text-xs font-medium text-[#c8e64c]">CEO — Marketing & Escala</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#8a8a7e]">
              Estratégias de marketing em escala para negócios em <span className="text-white">3 continentes</span>.
              Investimentos acima de <span className="text-white">R$40k/dia</span> em mídia.
            </p>

            <div className="mt-6 flex gap-3">
              {[
                { val: 'R$9M+', label: 'em oportunidades' },
                { val: '3', label: 'continentes' },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-xl border border-[#333330] bg-[#0a0a08] p-3 text-center"
                >
                  <p className="font-heading text-lg font-bold text-[#c8e64c]">{stat.val}</p>
                  <p className="text-[10px] text-[#8a8a7e]">{stat.label}</p>
                </div>
              ))}
            </div>
          </HoverBorderGradient>
        </motion.div>

        {/* Samuel */}
        <motion.div variants={slideRight}>
          <HoverBorderGradient className="h-full p-8">
            <div className="mb-6 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#c8e64c]/10 font-heading text-2xl font-bold text-[#c8e64c]">
                S
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-white">Samuel Rodrigues</h3>
                <p className="text-xs font-medium text-[#c8e64c]">CTO — Tecnologia & Produto</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#8a8a7e]">
              Empresário que programa. Desenha e executa soluções escaláveis com sua equipe interna.
              Sistemas que movimentavam <span className="text-white">7 dígitos/mês</span>.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {['React', 'Node', 'Cloud', 'IA'].map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-[#c8e64c]/20 bg-[#c8e64c]/5 px-3 py-1 text-xs font-medium text-[#c8e64c]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </HoverBorderGradient>
        </motion.div>
      </div>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   Seção 4 — Na Prática (3 cards enxutos)
   ────────────────────────────────────────────── */

function NaPratica() {
  const pilares = [
    {
      icon: Rocket,
      title: 'Escala para sua ideia',
      desc: 'Transformamos soluções únicas que dominaram o físico em negócios digitais escaláveis.',
    },
    {
      icon: Bot,
      title: 'Funcionários Tech (FTs)',
      desc: 'IAs personalizadas que trabalham 24/7 com programação única para sua empresa.',
    },
    {
      icon: Megaphone,
      title: 'Marketing com tecnologia',
      desc: 'Encontramos, atraímos e convertemos clientes melhorando seu marketing com tech.',
    },
  ]

  return (
    <Section className="bg-[#0a0a08]">
      <div className="mx-auto mb-16 max-w-3xl text-center">
        <motion.h2
          variants={fadeUp}
          className="font-heading text-4xl font-bold text-white md:text-6xl"
        >
          O que <span className="text-[#c8e64c]">entregamos</span>
        </motion.h2>
      </div>

      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        {pilares.map((pilar, i) => (
          <motion.div
            key={i}
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.6, delay: i * 0.15 },
              },
            }}
          >
            <HoverBorderGradient className="relative h-full p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#c8e64c]/30 bg-[#c8e64c]/10 text-[#c8e64c]">
                <pilar.icon className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-lg font-bold text-white">{pilar.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#8a8a7e]">{pilar.desc}</p>
            </HoverBorderGradient>
          </motion.div>
        ))}
      </div>

      <motion.p
        variants={fadeUp}
        className="mx-auto mt-12 max-w-xl text-center text-lg text-[#8a8a7e]"
      >
        Seu problema pode virar um <span className="font-semibold text-white">produto que o mercado inteiro vai querer.</span>
      </motion.p>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   Seção 5 — Parceria (2 colunas: texto + quote)
   ────────────────────────────────────────────── */

function Parceria() {
  return (
    <Section className="bg-[#0a0a08]">
      <GlowOrb className="top-1/2 left-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 bg-[#c8e64c]/5" />

      <div className="relative mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-2">
        {/* Left — Statements */}
        <div>
          <motion.h2
            variants={slideLeft}
            className="font-heading text-4xl font-bold leading-tight text-white md:text-5xl"
          >
            Sócios,
            <br />
            não <span className="text-[#c8e64c]">clientes.</span>
          </motion.h2>

          <div className="mt-10 space-y-6">
            {[
              'Nos envolvemos de corpo e alma em cada projeto.',
              'Seu projeto não vai para um estagiário. Os fundadores trabalham nele.',
              'Você entra em um ecossistema de empresários que se ajudam.',
            ].map((text, i) => (
              <motion.div
                key={i}
                variants={{
                  hidden: { opacity: 0, x: -30 },
                  visible: {
                    opacity: 1,
                    x: 0,
                    transition: { duration: 0.5, delay: i * 0.1 },
                  },
                }}
                className="flex items-start gap-3"
              >
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#c8e64c]" />
                <span className="text-lg text-[#8a8a7e]">{text}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right — Quote card */}
        <motion.div variants={slideRight}>
          <div className="rounded-2xl border border-[#333330] bg-[#1a1a17]/80 p-8">
            <Quote className="mb-4 h-8 w-8 text-[#c8e64c]/30" />
            <p className="text-lg italic leading-relaxed text-[#8a8a7e]">
              "Queremos que seu projeto funcione. Queremos que ele dê lucro.
              Queremos que você fique feliz vendo a sua ideia tomando forma."
            </p>
            <div className="mt-6 border-t border-[#333330] pt-4">
              <p className="font-heading text-sm font-bold text-white">
                Pedro & Samuel
              </p>
              <p className="text-xs text-[#8a8a7e]">Co-fundadores da VenomW</p>
            </div>
          </div>
        </motion.div>
      </div>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   Seção 6 — Como Funciona (3 fases + pills)
   ────────────────────────────────────────────── */

function Processo() {
  const phases = [
    {
      n: '01',
      icon: Eye,
      title: 'Diagnóstico Real',
      desc: 'Conhecemos seus reais problemas antes de qualquer proposta.',
    },
    {
      n: '02',
      icon: Wrench,
      title: 'A Solução Certa',
      desc: 'Desenvolvemos tecnologia personalizada para o seu momento.',
    },
    {
      n: '03',
      icon: Handshake,
      title: 'Parceria Ativa',
      desc: 'Definimos prazo e iniciamos imediatamente a produção.',
    },
  ]

  const entregas = [
    'Marketing & Copywriting',
    'Agentes de IA',
    'Apps Mobile & Web',
    'Plataformas SaaS',
    'CRMs Proprietários',
    'SEO Integrado',
  ]

  return (
    <Section className="bg-[#0a0a08]">
      <div className="mx-auto mb-16 max-w-3xl text-center">
        <motion.h2
          variants={fadeUp}
          className="font-heading text-4xl font-bold text-white md:text-6xl"
        >
          Como <span className="text-[#c8e64c]">funciona</span>
        </motion.h2>
      </div>

      {/* 3 phase cards */}
      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        {phases.map((phase, i) => (
          <motion.div
            key={i}
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.6, delay: i * 0.15 },
              },
            }}
            className="group relative rounded-2xl border border-[#333330] bg-[#1a1a17]/50 p-6 transition hover:border-[#c8e64c]/20"
          >
            <span className="font-heading text-5xl font-black text-[#c8e64c]/10 transition group-hover:text-[#c8e64c]/20">
              {phase.n}
            </span>
            <div className="mt-2 flex items-center gap-2">
              <phase.icon className="h-4 w-4 text-[#c8e64c]" />
              <h3 className="font-heading text-lg font-bold text-white">{phase.title}</h3>
            </div>
            <p className="mt-2 text-sm text-[#8a8a7e]">{phase.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Delivery pills */}
      <motion.div variants={fadeUp} className="mx-auto mt-12 max-w-3xl text-center">
        <p className="mb-4 text-sm uppercase tracking-widest text-[#8a8a7e]">
          A entrega pode incluir
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {entregas.map((item) => (
            <span
              key={item}
              className="rounded-full border border-[#333330] bg-[#1a1a17] px-4 py-2 text-sm text-[#8a8a7e] transition hover:border-[#c8e64c]/30 hover:text-white"
            >
              {item}
            </span>
          ))}
        </div>
      </motion.div>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   Seção 7 — Hub (mockup visual)
   ────────────────────────────────────────────── */

function Hub() {
  return (
    <Section className="overflow-hidden bg-[#0a0a08]">
      <div className="mx-auto mb-12 max-w-3xl text-center">
        <motion.h2
          variants={fadeUp}
          className="font-heading text-4xl font-bold text-white md:text-6xl"
        >
          Transparência <span className="text-[#c8e64c]">total</span>
        </motion.h2>
        <motion.p variants={fadeUp} className="mt-4 text-lg text-[#8a8a7e]">
          Acompanhe cada etapa no Hub da VenomW. Sem caixa preta.
        </motion.p>
      </div>

      <div className="mx-auto max-w-4xl">
        <motion.div
          variants={fadeUp}
          whileHover={{ y: -4, transition: { duration: 0.3 } }}
          className="relative overflow-hidden rounded-2xl border border-[#333330] bg-[#1a1a17] p-1 shadow-[0_0_60px_-15px_#c8e64c20]"
        >
          <div className="flex items-center gap-2 border-b border-[#333330] px-4 py-3">
            <div className="h-3 w-3 rounded-full bg-[#e54d2e]" />
            <div className="h-3 w-3 rounded-full bg-[#f59e0b]" />
            <div className="h-3 w-3 rounded-full bg-[#3ecf8e]" />
            <div className="ml-4 flex-1 rounded-lg bg-[#0a0a08] px-4 py-1.5 text-xs text-[#8a8a7e]">
              hub.venomw.com
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 p-6">
            {[
              { label: 'Projetos ativos', val: '3', icon: Layers },
              { label: 'Tasks concluídas', val: '847', icon: CheckCircle2 },
              { label: 'Entregas no prazo', val: '100%', icon: Target },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 + 0.3 }}
                viewport={{ once: true }}
                className="rounded-xl bg-[#0a0a08] p-4"
              >
                <div className="flex items-center gap-2">
                  <s.icon className="h-3.5 w-3.5 text-[#c8e64c]" />
                  <p className="text-xs text-[#8a8a7e]">{s.label}</p>
                </div>
                <p className="mt-1 font-heading text-2xl font-bold text-[#c8e64c]">{s.val}</p>
              </motion.div>
            ))}
            <div className="col-span-2 h-32 rounded-xl bg-[#0a0a08] p-4">
              <p className="text-xs text-[#8a8a7e]">Performance do Projeto</p>
              <div className="mt-4 flex items-end gap-1">
                {[40, 55, 35, 65, 80, 70, 90, 85, 95].map((h, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    whileInView={{ height: `${h}%` }}
                    transition={{ delay: i * 0.05 + 0.5, duration: 0.6 }}
                    viewport={{ once: true }}
                    className="flex-1 rounded-t bg-gradient-to-t from-[#c8e64c]/40 to-[#c8e64c]/80"
                  />
                ))}
              </div>
            </div>
            <div className="h-32 rounded-xl bg-[#0a0a08] p-4">
              <p className="text-xs text-[#8a8a7e]">Status</p>
              <div className="mt-3 space-y-2">
                {[
                  { w: '75%', color: '#c8e64c', label: 'Design' },
                  { w: '50%', color: '#3ecf8e', label: 'Dev' },
                  { w: '85%', color: '#6e56cf', label: 'Deploy' },
                ].map((bar, i) => (
                  <div key={i}>
                    <div className="mb-1 flex justify-between text-[10px] text-[#8a8a7e]">
                      <span>{bar.label}</span>
                      <span>{bar.w}</span>
                    </div>
                    <div
                      className="h-2 w-full rounded-full"
                      style={{ backgroundColor: `${bar.color}30` }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: bar.w }}
                        transition={{ delay: 0.8, duration: 1 }}
                        viewport={{ once: true }}
                        className="h-2 rounded-full"
                        style={{ backgroundColor: bar.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   Seção 8 — Aviso (número 3 gigante)
   ────────────────────────────────────────────── */

function Aviso({ onOpenModal }: { onOpenModal: () => void }) {
  return (
    <Section className="bg-[#0a0a08]">
      <GlowOrb className="top-1/2 left-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 bg-[#c8e64c]/5" />

      <div className="relative mx-auto max-w-3xl text-center">
        <motion.div variants={fadeUp}>
          <span className="font-heading text-[120px] font-black leading-none text-[#c8e64c]/15 md:text-[180px]">
            3
          </span>
        </motion.div>

        <motion.h2
          variants={fadeUp}
          className="-mt-8 font-heading text-3xl font-bold text-white md:-mt-12 md:text-5xl"
        >
          parceiros por mês.
        </motion.h2>

        <motion.p variants={fadeUp} className="mt-6 text-lg text-[#8a8a7e]">
          Os fundadores trabalham pessoalmente em cada projeto.
          <br />
          Esse nível de envolvimento tem um <span className="font-semibold text-white">limite real.</span>
        </motion.p>

        <motion.div variants={fadeUp} className="mt-10">
          <button
            onClick={onOpenModal}
            className="group relative inline-flex items-center gap-3 rounded-full bg-[#c8e64c] px-10 py-5 text-lg font-bold text-[#0a0a08] transition hover:brightness-110"
          >
            <span className="absolute inset-0 animate-pulse rounded-full bg-[#c8e64c] opacity-30 blur-xl" />
            <span className="relative">AGENDAR CALL DE QUALIFICAÇÃO</span>
            <ArrowRight className="relative h-5 w-5 transition group-hover:translate-x-1" />
          </button>
          <p className="mt-4 text-sm text-[#8a8a7e]">Leva menos de 3 minutos. Sem compromisso.</p>
        </motion.div>
      </div>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   Seção Blog
   ────────────────────────────────────────────── */

function BlogSection() {
  const articles = blogArticles.slice(0, 3)

  return (
    <Section id="blog" className="bg-[#0a0a08]">
      <div className="mx-auto mb-16 max-w-3xl text-center">
        <motion.p variants={fadeUp} className="mb-3 text-sm font-medium tracking-widest uppercase text-[#c8e64c]">
          Blog
        </motion.p>
        <motion.h2
          variants={fadeUp}
          className="font-heading text-4xl font-bold text-white md:text-6xl"
        >
          Artigos & <span className="text-[#c8e64c]">Insights</span>
        </motion.h2>
        <motion.p variants={fadeUp} className="mt-4 text-lg text-[#8a8a7e]">
          O que pensamos sobre tecnologia, SaaS e o futuro do mercado digital.
        </motion.p>
      </div>

      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        {articles.map((article, i) => (
          <motion.div
            key={article.slug}
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.6, delay: i * 0.15 },
              },
            }}
          >
            <Link
              to={`/blog/${article.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#333330] bg-[#1a1a17]/50 transition-all duration-300 hover:border-[#c8e64c]/20 hover:bg-[#1a1a17]"
            >
              {/* Cover */}
              <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-[#c8e64c]/8 to-transparent">
                <BookOpen className="h-10 w-10 text-[#c8e64c]/20" />
                <div className="absolute top-3 left-3">
                  <span className="rounded-full bg-[#c8e64c]/15 px-2.5 py-0.5 text-xs font-medium text-[#c8e64c]">
                    {article.category}
                  </span>
                </div>
              </div>
              {/* Content */}
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-heading text-base font-bold leading-snug text-white transition-colors group-hover:text-[#c8e64c]">
                  {article.title}
                </h3>
                <p className="mt-3 line-clamp-2 flex-1 text-sm text-[#8a8a7e]">{article.excerpt}</p>
                <div className="mt-4 flex items-center gap-3 text-xs text-[#8a8a7e]">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {article.readingTime} min
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs font-medium text-[#c8e64c]">
                  Ler artigo
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <motion.div variants={fadeUp} className="mt-10 text-center">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 rounded-full border border-[#c8e64c]/30 bg-[#c8e64c]/10 px-6 py-3 text-sm font-semibold text-[#c8e64c] transition hover:bg-[#c8e64c]/20"
        >
          Ver todos os artigos
          <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   FAQ
   ────────────────────────────────────────────── */

function FAQ() {
  const [open, setOpen] = useState<number | null>(null)
  const items = [
    {
      q: 'Como entregam em 30 dias o que outros levam meses?',
      a: 'Aceitamos no máximo 3 projetos por mês. Toda a energia é concentrada no seu. O diagnóstico elimina retrabalho e decisões erradas antes de qualquer linha de código.',
    },
    {
      q: 'E se eu não entender nada de tecnologia?',
      a: 'A maioria dos nossos parceiros não entende. Você entra com o negócio e o problema. O Hub da VenomW foi criado para que você acompanhe cada etapa sem entender uma linha de código.',
    },
    {
      q: 'O que acontece depois da entrega?',
      a: 'Os fundadores continuam ao lado. Acompanhamos métricas, ajustamos o que precisa e evoluímos a solução. Lançamento não é o fim.',
    },
    {
      q: 'Por que aceitam tão poucos projetos?',
      a: 'Porque os fundadores trabalham pessoalmente em cada um. Preferimos fazer pouco e extraordinário do que muito e medíocre.',
    },
    {
      q: 'Posso ajustar a solução durante o processo?',
      a: 'Cada etapa é validada junto com você. Nenhuma decisão importante acontece sem o parceiro saber.',
    },
  ]

  return (
    <Section className="bg-[#0a0a08]">
      <div className="mx-auto mb-16 max-w-3xl text-center">
        <motion.h2
          variants={fadeUp}
          className="font-heading text-4xl font-bold text-white md:text-6xl"
        >
          Perguntas <span className="text-[#c8e64c]">frequentes</span>
        </motion.h2>
      </div>

      <div className="mx-auto max-w-2xl space-y-3">
        {items.map((item, i) => (
          <motion.div
            key={i}
            variants={fadeUp}
            className="overflow-hidden rounded-xl border border-[#333330] bg-[#1a1a17]/50 transition hover:border-[#c8e64c]/20"
          >
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between px-6 py-5 text-left"
            >
              <span className="pr-4 font-medium text-white">{item.q}</span>
              <motion.div
                animate={{ rotate: open === i ? 45 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <Plus className="h-5 w-5 shrink-0 text-[#c8e64c]" />
              </motion.div>
            </button>
            <AnimatePresence>
              {open === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="px-6 pb-5 text-sm leading-relaxed text-[#8a8a7e]">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   CTA Final
   ────────────────────────────────────────────── */

function CTAFinal({ onOpenModal }: { onOpenModal: () => void }) {
  return (
    <Section id="cta-final" className="bg-[#0a0a08]">
      <GlowOrb className="top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 bg-[#c8e64c]/5" />

      <div className="relative mx-auto max-w-3xl text-center">
        <motion.div variants={fadeUp}>
          <button
            onClick={onOpenModal}
            className="group relative inline-flex items-center gap-3 rounded-full bg-[#c8e64c] px-10 py-5 text-lg font-bold text-[#0a0a08] transition hover:brightness-110"
          >
            <span className="absolute inset-0 animate-pulse rounded-full bg-[#c8e64c] opacity-30 blur-xl" />
            <span className="relative">AGENDAR CALL DE QUALIFICAÇÃO</span>
            <ArrowRight className="relative h-5 w-5 transition group-hover:translate-x-1" />
          </button>
        </motion.div>

        <motion.p variants={fadeUp} className="mt-4 text-sm text-[#8a8a7e]">
          Leva menos de 3 minutos. Sem compromisso.
        </motion.p>
      </div>
    </Section>
  )
}

/* ──────────────────────────────────────────────
   Modal de Qualificação
   ────────────────────────────────────────────── */

function QualificationModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSubmitted(true)
    }, 1500)
  }

  function handleClose() {
    onClose()
    setTimeout(() => setSubmitted(false), 300)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#333330] bg-[#1a1a17] shadow-2xl shadow-[#c8e64c]/5"
          >
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 rounded-lg p-1.5 text-[#8a8a7e] transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {submitted ? (
              <div className="flex flex-col items-center px-8 py-16 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="mb-4 rounded-full bg-[#c8e64c]/10 p-4"
                >
                  <CheckCircle2 className="h-10 w-10 text-[#c8e64c]" />
                </motion.div>
                <h3 className="font-heading text-2xl font-bold text-white">
                  Recebemos sua aplicação!
                </h3>
                <p className="mt-3 text-[#8a8a7e]">
                  Nossa equipe vai analisar seu perfil e entrar em contato em até 48h úteis.
                </p>
                <button
                  onClick={handleClose}
                  className="mt-8 rounded-full bg-[#c8e64c] px-6 py-2.5 text-sm font-semibold text-[#0a0a08] transition hover:brightness-110"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <>
                <div className="border-b border-[#333330] px-8 pt-8 pb-6">
                  <h3 className="font-heading text-2xl font-bold text-white">
                    Agendar Call de Qualificação
                  </h3>
                  <p className="mt-2 text-sm text-[#8a8a7e]">
                    Preencha abaixo. Entraremos em contato para agendar.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 px-8 py-6">
                  {[
                    { label: 'Nome completo', type: 'text', placeholder: 'Seu nome' },
                    { label: 'E-mail', type: 'email', placeholder: 'seu@email.com' },
                    { label: 'WhatsApp', type: 'tel', placeholder: '(11) 99999-9999' },
                    { label: 'Nome da empresa', type: 'text', placeholder: 'Sua empresa' },
                  ].map((field) => (
                    <div key={field.label}>
                      <label className="mb-1.5 block text-sm font-medium text-[#edeee6]">
                        {field.label}
                      </label>
                      <input
                        type={field.type}
                        required
                        placeholder={field.placeholder}
                        className="w-full rounded-xl border border-[#333330] bg-[#0a0a08] px-4 py-3 text-sm text-white placeholder-[#8a8a7e] outline-none transition focus:border-[#c8e64c]"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#edeee6]">
                      Faturamento mensal
                    </label>
                    <select
                      required
                      className="w-full rounded-xl border border-[#333330] bg-[#0a0a08] px-4 py-3 text-sm text-white outline-none transition focus:border-[#c8e64c]"
                    >
                      <option value="">Selecione</option>
                      <option value="50-100k">R$50k - R$100k</option>
                      <option value="100-300k">R$100k - R$300k</option>
                      <option value="300k-1m">R$300k - R$1M</option>
                      <option value="1m+">Acima de R$1M</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#edeee6]">
                      Qual sua maior dor hoje?
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Descreva brevemente..."
                      className="w-full resize-none rounded-xl border border-[#333330] bg-[#0a0a08] px-4 py-3 text-sm text-white placeholder-[#8a8a7e] outline-none transition focus:border-[#c8e64c]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#c8e64c] py-3.5 text-sm font-bold text-[#0a0a08] transition hover:brightness-110 disabled:opacity-70"
                  >
                    {loading ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#0a0a08] border-t-transparent" />
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        ENVIAR APLICAÇÃO
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ──────────────────────────────────────────────
   Landing Page (main export)
   ────────────────────────────────────────────── */

export function LandingPage() {
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth'
    document.body.style.backgroundColor = '#0a0a08'
    return () => {
      document.documentElement.style.scrollBehavior = ''
      document.body.style.backgroundColor = ''
    }
  }, [])

  useEffect(() => {
    if (modalOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [modalOpen])

  return (
    <div className="dark min-h-screen bg-[#0a0a08] font-sans text-[#edeee6]">
      <QualificationModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <Navbar onOpenModal={() => setModalOpen(true)} />
      <HeroSection onOpenModal={() => setModalOpen(true)} />
      <Manifesto />
      <GlowDivider />
      <ComoTrabalhamos />
      <GlowDivider />
      <Socios />
      <GlowDivider />
      <NaPratica />
      <GlowDivider />
      <Parceria />
      <GlowDivider />
      <Processo />
      <Hub />
      <GlowDivider />
      <Aviso onOpenModal={() => setModalOpen(true)} />
      <GlowDivider />
      <BlogSection />
      <GlowDivider />
      <FAQ />
      <CTAFinal onOpenModal={() => setModalOpen(true)} />
      <FooterSection />
    </div>
  )
}
