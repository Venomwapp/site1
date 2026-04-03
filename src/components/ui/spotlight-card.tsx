import React, { useEffect, useRef, type ReactNode } from 'react'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
  glowColor?: 'lime' | 'blue' | 'purple' | 'green' | 'red' | 'orange'
  spotlightSize?: number
  borderSize?: number
  radius?: number
}

const glowColorMap: Record<string, { base: number; spread: number }> = {
  lime: { base: 72, spread: 60 },
  blue: { base: 220, spread: 200 },
  purple: { base: 280, spread: 300 },
  green: { base: 120, spread: 200 },
  red: { base: 0, spread: 200 },
  orange: { base: 30, spread: 200 },
}

let styleInjected = false

function injectStyles() {
  if (styleInjected) return
  styleInjected = true

  const css = `
    [data-spotlight]::before,
    [data-spotlight]::after {
      pointer-events: none;
      content: "";
      position: absolute;
      inset: calc(var(--border-size) * -1);
      border: var(--border-size) solid transparent;
      border-radius: calc(var(--radius) * 1px);
      background-attachment: fixed;
      background-size: calc(100% + (2 * var(--border-size))) calc(100% + (2 * var(--border-size)));
      background-repeat: no-repeat;
      background-position: 50% 50%;
      mask: linear-gradient(transparent, transparent), linear-gradient(white, white);
      mask-clip: padding-box, border-box;
      mask-composite: intersect;
      -webkit-mask: linear-gradient(transparent, transparent), linear-gradient(white, white);
      -webkit-mask-clip: padding-box, border-box;
      -webkit-mask-composite: xor;
    }

    [data-spotlight]::before {
      background-image: radial-gradient(
        calc(var(--spotlight-size) * 0.75) calc(var(--spotlight-size) * 0.75) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(var(--hue, 72) calc(var(--saturation, 100) * 1%) calc(var(--lightness, 50) * 1%) / var(--border-spot-opacity, 1)),
        transparent 100%
      );
      filter: brightness(2);
    }

    [data-spotlight]::after {
      background-image: radial-gradient(
        calc(var(--spotlight-size) * 0.5) calc(var(--spotlight-size) * 0.5) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(0 100% 100% / var(--border-light-opacity, 1)),
        transparent 100%
      );
    }

  `

  const style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)
}

const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  glowColor = 'lime',
  spotlightSize = 200,
  borderSize = 2,
  radius = 16,
}) => {
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    injectStyles()

    const syncPointer = (e: PointerEvent) => {
      const { clientX: x, clientY: y } = e
      if (cardRef.current) {
        cardRef.current.style.setProperty('--x', x.toFixed(2))
        cardRef.current.style.setProperty('--xp', (x / window.innerWidth).toFixed(2))
        cardRef.current.style.setProperty('--y', y.toFixed(2))
        cardRef.current.style.setProperty('--yp', (y / window.innerHeight).toFixed(2))
      }
    }

    document.addEventListener('pointermove', syncPointer)
    return () => document.removeEventListener('pointermove', syncPointer)
  }, [])

  const { base, spread } = glowColorMap[glowColor] ?? glowColorMap.lime

  const inlineStyles: React.CSSProperties & Record<string, string | number> = {
    '--base': base,
    '--spread': spread,
    '--radius': radius,
    '--border': borderSize,
    '--backup-border': 'hsl(0 0% 100% / 0.06)',
    '--size': spotlightSize,
    '--outer': '1',
    '--border-size': `calc(var(--border, 2) * 1px)`,
    '--spotlight-size': `calc(var(--size, 150) * 1px)`,
    '--hue': `calc(var(--base) + (var(--xp, 0) * var(--spread, 0)))`,
    border: 'var(--border-size) solid var(--backup-border)',
    position: 'relative',
    touchAction: 'none',
  }

  return (
    <div
      ref={cardRef}
      data-spotlight
      style={inlineStyles}
      className={`rounded-2xl backdrop-blur-[5px] shadow-[0_1rem_2rem_-1rem_rgba(0,0,0,0.5)] ${className}`}
    >
      {children}
    </div>
  )
}

export { SpotlightCard }
