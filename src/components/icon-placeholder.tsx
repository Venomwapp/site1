import * as LucideIcons from 'lucide-react'

interface IconPlaceholderProps extends React.SVGAttributes<SVGElement> {
  lucide?: string
  tabler?: string
  hugeicons?: string
  size?: number
}

export function IconPlaceholder({
  lucide,
  className,
  size,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  tabler: _tabler,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  hugeicons: _hugeicons,
  ...props
}: IconPlaceholderProps) {
  if (!lucide) return null
  const Icon = (LucideIcons as Record<string, React.ComponentType<LucideIcons.LucideProps>>)[lucide]
  if (!Icon) return null
  return <Icon className={className} size={size} {...(props as LucideIcons.LucideProps)} />
}
