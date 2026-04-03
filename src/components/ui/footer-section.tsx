'use client'
import React from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Globe, Share2, Mail, MessageCircle } from 'lucide-react'

interface FooterLink {
  title: string
  href: string
  icon?: React.ComponentType<{ className?: string }>
  external?: boolean
}

interface FooterSection {
  label: string
  links: FooterLink[]
}

const footerLinks: FooterSection[] = [
  {
    label: 'Navegação',
    links: [
      { title: 'Sobre', href: '#problema' },
      { title: 'Como Funciona', href: '#cta-final' },
      { title: 'Fundadores', href: '#hero' },
      { title: 'FAQ', href: '#hero' },
      { title: 'Blog', href: '/blog' },
    ],
  },
  {
    label: 'Empresa',
    links: [
      { title: 'Política de Privacidade', href: '/privacidade' },
      { title: 'Termos de Uso', href: '/termos' },
    ],
  },
  {
    label: 'Redes Sociais',
    links: [
      { title: 'Instagram', href: '#', icon: Globe, external: true },
      { title: 'LinkedIn', href: '#', icon: Share2, external: true },
      { title: 'WhatsApp', href: '#', icon: MessageCircle, external: true },
      { title: 'E-mail', href: '#', icon: Mail, external: true },
    ],
  },
]

export function FooterSection() {
  return (
    <footer className="relative mx-auto w-full max-w-6xl rounded-t-4xl border-t border-[#333330] bg-[radial-gradient(35%_128px_at_50%_0%,theme(backgroundColor.white/5%),transparent)] px-6 py-12 md:rounded-t-[3rem] lg:py-16">
      <div className="absolute top-0 right-1/2 left-1/2 h-px w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c8e64c]/20 blur" />

      <div className="grid w-full gap-8 xl:grid-cols-3 xl:gap-8">
        <AnimatedContainer className="space-y-4">
          <a href="#hero" className="font-heading text-2xl font-bold text-white">
            Venom<span className="text-[#c8e64c]">W</span>
          </a>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#8a8a7e]">
            Tecnologia sob medida, inteligência artificial integrada e os fundadores trabalhando
            diretamente no seu projeto.
          </p>
          <p className="text-sm text-[#8a8a7e]">
            VenomW Tecnologia · CNPJ: 49.037.198/0001-77
          </p>
        </AnimatedContainer>

        <div className="mt-10 grid grid-cols-2 gap-8 md:grid-cols-3 xl:col-span-2 xl:mt-0">
          {footerLinks.map((section, index) => (
            <AnimatedContainer key={section.label} delay={0.1 + index * 0.1}>
              <div className="mb-10 md:mb-0">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-white">
                  {section.label}
                </h3>
                <ul className="mt-4 space-y-2 text-sm text-[#8a8a7e]">
                  {section.links.map((link) => (
                    <li key={link.title}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center transition-all duration-300 hover:text-white"
                        >
                          {link.icon && <link.icon className="me-1.5 size-4" />}
                          {link.title}
                        </a>
                      ) : link.href.startsWith('#') ? (
                        <a
                          href={link.href}
                          className="inline-flex items-center transition-all duration-300 hover:text-white"
                        >
                          {link.icon && <link.icon className="me-1.5 size-4" />}
                          {link.title}
                        </a>
                      ) : (
                        <Link
                          to={link.href}
                          className="inline-flex items-center transition-all duration-300 hover:text-white"
                        >
                          {link.icon && <link.icon className="me-1.5 size-4" />}
                          {link.title}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </AnimatedContainer>
          ))}
        </div>
      </div>

      <AnimatedContainer delay={0.4} className="mt-12 border-t border-[#333330] pt-8">
        <p className="text-center text-xs text-[#8a8a7e]/60">
          © {new Date().getFullYear()} VenomW. Todos os direitos reservados.
        </p>
      </AnimatedContainer>
    </footer>
  )
}

type ViewAnimationProps = {
  delay?: number
  className?: ComponentProps<typeof motion.div>['className']
  children: ReactNode
}

function AnimatedContainer({ className, delay = 0.1, children }: ViewAnimationProps) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return <>{children}</>
  }

  return (
    <motion.div
      initial={{ filter: 'blur(4px)', translateY: -8, opacity: 0 }}
      whileInView={{ filter: 'blur(0px)', translateY: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.8 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
