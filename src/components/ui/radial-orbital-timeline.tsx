import { useState, useEffect, useRef } from 'react'
import { ArrowRight, Link as LinkIcon, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface TimelineItem {
  id: number
  title: string
  date: string
  content: string
  category: string
  icon: React.ElementType
  relatedIds: number[]
  status: 'completed' | 'in-progress' | 'pending'
  energy: number
}

interface RadialOrbitalTimelineProps {
  timelineData: TimelineItem[]
  className?: string
}

export default function RadialOrbitalTimeline({
  timelineData,
  className = '',
}: RadialOrbitalTimelineProps) {
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({})
  const [rotationAngle, setRotationAngle] = useState(0)
  const [autoRotate, setAutoRotate] = useState(true)
  const [pulseEffect, setPulseEffect] = useState<Record<number, boolean>>({})
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const orbitRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef<Record<number, HTMLDivElement | null>>({})

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === containerRef.current || e.target === orbitRef.current) {
      setExpandedItems({})
      setActiveNodeId(null)
      setPulseEffect({})
      setAutoRotate(true)
    }
  }

  const toggleItem = (id: number) => {
    setExpandedItems((prev) => {
      const newState: Record<number, boolean> = {}
      Object.keys(prev).forEach((key) => {
        newState[parseInt(key)] = false
      })

      newState[id] = !prev[id]

      if (!prev[id]) {
        setActiveNodeId(id)
        setAutoRotate(false)

        const relatedItems = getRelatedItems(id)
        const newPulse: Record<number, boolean> = {}
        relatedItems.forEach((relId) => {
          newPulse[relId] = true
        })
        setPulseEffect(newPulse)

        centerViewOnNode(id)
      } else {
        setActiveNodeId(null)
        setAutoRotate(true)
        setPulseEffect({})
      }

      return newState
    })
  }

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>

    if (autoRotate) {
      timer = setInterval(() => {
        setRotationAngle((prev) => {
          const next = (prev + 0.3) % 360
          return Number(next.toFixed(3))
        })
      }, 50)
    }

    return () => {
      if (timer) clearInterval(timer)
    }
  }, [autoRotate])

  const centerViewOnNode = (nodeId: number) => {
    const nodeIndex = timelineData.findIndex((item) => item.id === nodeId)
    const totalNodes = timelineData.length
    const targetAngle = (nodeIndex / totalNodes) * 360
    setRotationAngle(270 - targetAngle)
  }

  const calculateNodePosition = (index: number, total: number) => {
    const angle = ((index / total) * 360 + rotationAngle) % 360
    const radius = 200
    const radian = (angle * Math.PI) / 180

    const x = radius * Math.cos(radian)
    const y = radius * Math.sin(radian)

    const zIndex = Math.round(100 + 50 * Math.cos(radian))
    const opacity = Math.max(0.4, Math.min(1, 0.4 + 0.6 * ((1 + Math.sin(radian)) / 2)))

    return { x, y, angle, zIndex, opacity }
  }

  const getRelatedItems = (itemId: number): number[] => {
    const currentItem = timelineData.find((item) => item.id === itemId)
    return currentItem ? currentItem.relatedIds : []
  }

  const isRelatedToActive = (itemId: number): boolean => {
    if (!activeNodeId) return false
    return getRelatedItems(activeNodeId).includes(itemId)
  }

  const getStatusStyles = (status: TimelineItem['status']): string => {
    switch (status) {
      case 'completed':
        return 'bg-[#c8e64c] text-[#0a0a08] border-[#c8e64c]'
      case 'in-progress':
        return 'bg-[#c8e64c]/20 text-[#c8e64c] border-[#c8e64c]/40'
      case 'pending':
        return 'bg-[#0a0a08]/60 text-[#8a8a7e] border-[#333330]'
      default:
        return 'bg-[#0a0a08]/60 text-[#8a8a7e] border-[#333330]'
    }
  }

  const getStatusLabel = (status: TimelineItem['status']): string => {
    switch (status) {
      case 'completed':
        return 'CONCLUÍDO'
      case 'in-progress':
        return 'EM ANDAMENTO'
      case 'pending':
        return 'PENDENTE'
      default:
        return 'PENDENTE'
    }
  }

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden ${className}`}
      ref={containerRef}
      onClick={handleContainerClick}
    >
      <div className="relative flex h-full w-full max-w-4xl items-center justify-center">
        <div
          className="absolute flex h-full w-full items-center justify-center"
          ref={orbitRef}
          style={{ perspective: '1000px' }}
        >
          {/* Central orb */}
          <div className="absolute z-10 flex h-16 w-16 animate-pulse items-center justify-center rounded-full bg-gradient-to-br from-[#c8e64c] via-[#a8c83e] to-[#8aab2e]">
            <div className="absolute h-20 w-20 animate-ping rounded-full border border-[#c8e64c]/20 opacity-70" />
            <div
              className="absolute h-24 w-24 animate-ping rounded-full border border-[#c8e64c]/10 opacity-50"
              style={{ animationDelay: '0.5s' }}
            />
            <div className="h-8 w-8 rounded-full bg-white/80 backdrop-blur-md" />
          </div>

          {/* Orbit ring */}
          <div className="absolute h-96 w-96 rounded-full border border-[#c8e64c]/10" />
          <div className="absolute h-[420px] w-[420px] rounded-full border border-[#c8e64c]/5" />

          {/* Nodes */}
          {timelineData.map((item, index) => {
            const position = calculateNodePosition(index, timelineData.length)
            const isExpanded = expandedItems[item.id]
            const isRelated = isRelatedToActive(item.id)
            const isPulsing = pulseEffect[item.id]
            const Icon = item.icon

            return (
              <div
                key={item.id}
                ref={(el) => {
                  nodeRefs.current[item.id] = el
                }}
                className="absolute cursor-pointer transition-all duration-700"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px)`,
                  zIndex: isExpanded ? 200 : position.zIndex,
                  opacity: isExpanded ? 1 : position.opacity,
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  toggleItem(item.id)
                }}
              >
                {/* Energy glow */}
                <div
                  className={`absolute rounded-full ${isPulsing ? 'animate-pulse' : ''}`}
                  style={{
                    background:
                      'radial-gradient(circle, rgba(200, 230, 76, 0.2) 0%, rgba(200, 230, 76, 0) 70%)',
                    width: `${item.energy * 0.5 + 40}px`,
                    height: `${item.energy * 0.5 + 40}px`,
                    left: `-${(item.energy * 0.5 + 40 - 40) / 2}px`,
                    top: `-${(item.energy * 0.5 + 40 - 40) / 2}px`,
                  }}
                />

                {/* Node circle */}
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    isExpanded
                      ? 'scale-150 border-[#c8e64c] bg-[#c8e64c] text-[#0a0a08] shadow-lg shadow-[#c8e64c]/30'
                      : isRelated
                        ? 'animate-pulse border-[#c8e64c] bg-[#c8e64c]/30 text-[#c8e64c]'
                        : 'border-[#c8e64c]/40 bg-[#0a0a08] text-[#c8e64c]'
                  }`}
                >
                  <Icon size={16} />
                </div>

                {/* Node label */}
                <div
                  className={`absolute top-12 whitespace-nowrap text-xs font-semibold tracking-wider transition-all duration-300 ${
                    isExpanded ? 'scale-110 text-[#c8e64c]' : 'text-[#8a8a7e]'
                  }`}
                >
                  {item.title}
                </div>

                {/* Expanded card */}
                {isExpanded && (
                  <Card className="absolute top-20 left-1/2 w-72 -translate-x-1/2 overflow-visible border-[#c8e64c]/20 bg-[#1a1a17]/95 shadow-xl shadow-[#c8e64c]/5 backdrop-blur-lg">
                    <div className="absolute -top-3 left-1/2 h-3 w-px -translate-x-1/2 bg-[#c8e64c]/50" />
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <Badge className={`px-2 text-xs ${getStatusStyles(item.status)}`}>
                          {getStatusLabel(item.status)}
                        </Badge>
                        <span className="font-mono text-xs text-[#8a8a7e]">{item.date}</span>
                      </div>
                      <CardTitle className="mt-2 text-sm text-white">{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-[#8a8a7e]">
                      <p>{item.content}</p>

                      <div className="mt-4 border-t border-[#333330] pt-3">
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="flex items-center text-[#c8e64c]">
                            <Zap size={10} className="mr-1" />
                            Progresso
                          </span>
                          <span className="font-mono text-[#c8e64c]">{item.energy}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#333330]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#c8e64c] to-[#a8c83e]"
                            style={{ width: `${item.energy}%` }}
                          />
                        </div>
                      </div>

                      {item.relatedIds.length > 0 && (
                        <div className="mt-4 border-t border-[#333330] pt-3">
                          <div className="mb-2 flex items-center">
                            <LinkIcon size={10} className="mr-1 text-[#8a8a7e]" />
                            <h4 className="text-xs font-medium uppercase tracking-wider text-[#8a8a7e]">
                              Etapas conectadas
                            </h4>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {item.relatedIds.map((relatedId) => {
                              const relatedItem = timelineData.find((i) => i.id === relatedId)
                              return (
                                <Button
                                  key={relatedId}
                                  variant="outline"
                                  size="sm"
                                  className="flex h-6 items-center rounded-none border-[#c8e64c]/20 bg-transparent px-2 py-0 text-xs text-[#8a8a7e] transition-all hover:border-[#c8e64c]/40 hover:bg-[#c8e64c]/10 hover:text-[#c8e64c]"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    toggleItem(relatedId)
                                  }}
                                >
                                  {relatedItem?.title}
                                  <ArrowRight size={8} className="ml-1 text-[#c8e64c]/60" />
                                </Button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
