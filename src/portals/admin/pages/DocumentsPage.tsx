import { useState } from 'react'
import {
  Upload,
  Folder,
  FolderOpen,
  FileText,
  File,
  FileImage,
  ChevronRight,
  Search,
  MoreVertical,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { MOCK_PARTNERS } from '@/lib/mock-data'
import { format, subDays } from 'date-fns'

const now = new Date()

const SUBFOLDERS = ['Contratos', 'Propostas', 'NDAs', 'Relatórios'] as const
type Subfolder = (typeof SUBFOLDERS)[number]

interface DocFile {
  id: string
  name: string
  type: 'pdf' | 'doc' | 'img' | 'xls' | 'other'
  size: string
  uploadedAt: Date
  uploadedBy: string
  companyId: string | null
  subfolder: Subfolder
}

const FILE_ICONS: Record<DocFile['type'], React.ElementType> = {
  pdf: FileText,
  doc: File,
  img: FileImage,
  xls: File,
  other: File,
}

const FILE_COLORS: Record<DocFile['type'], string> = {
  pdf: 'bg-red-500/10 text-red-400',
  doc: 'bg-blue-500/10 text-blue-400',
  img: 'bg-emerald-500/10 text-emerald-400',
  xls: 'bg-green-500/10 text-green-400',
  other: 'bg-gray-500/10 text-gray-400',
}

const uid = (i: number) => `00000000-0000-0000-0000-00000000000${i}`

const MOCK_DOCUMENTS: DocFile[] = [
  { id: '1', name: 'Contrato-Servicos-2025.pdf', type: 'pdf', size: '2.4 MB', uploadedAt: subDays(now, 2), uploadedBy: 'Lucas Andrade', companyId: uid(1), subfolder: 'Contratos' },
  { id: '2', name: 'Proposta-Redesign-Portal.pdf', type: 'pdf', size: '1.8 MB', uploadedAt: subDays(now, 5), uploadedBy: 'Camila Lima', companyId: uid(1), subfolder: 'Propostas' },
  { id: '3', name: 'NDA-TechNova-VenomW.pdf', type: 'pdf', size: '520 KB', uploadedAt: subDays(now, 30), uploadedBy: 'Lucas Andrade', companyId: uid(1), subfolder: 'NDAs' },
  { id: '4', name: 'Relatorio-Mensal-Jan.pdf', type: 'pdf', size: '3.1 MB', uploadedAt: subDays(now, 12), uploadedBy: 'Mariana Costa', companyId: uid(1), subfolder: 'Relatórios' },
  { id: '5', name: 'Contrato-App-Mobile.pdf', type: 'pdf', size: '2.1 MB', uploadedAt: subDays(now, 8), uploadedBy: 'Lucas Andrade', companyId: uid(2), subfolder: 'Contratos' },
  { id: '6', name: 'Proposta-Entrega-v2.docx', type: 'doc', size: '980 KB', uploadedAt: subDays(now, 3), uploadedBy: 'Rafael Souza', companyId: uid(2), subfolder: 'Propostas' },
  { id: '7', name: 'NDA-Vertigo-2025.pdf', type: 'pdf', size: '490 KB', uploadedAt: subDays(now, 15), uploadedBy: 'Bruno Ferreira', companyId: uid(2), subfolder: 'NDAs' },
  { id: '8', name: 'Contrato-Ecommerce.pdf', type: 'pdf', size: '1.9 MB', uploadedAt: subDays(now, 20), uploadedBy: 'Lucas Andrade', companyId: uid(3), subfolder: 'Contratos' },
  { id: '9', name: 'Proposta-Bloom-Landing.pdf', type: 'pdf', size: '1.5 MB', uploadedAt: subDays(now, 1), uploadedBy: 'Camila Lima', companyId: uid(3), subfolder: 'Propostas' },
  { id: '10', name: 'Mockups-Ecommerce.png', type: 'img', size: '8.2 MB', uploadedAt: subDays(now, 6), uploadedBy: 'Mariana Costa', companyId: uid(3), subfolder: 'Relatórios' },
  { id: '11', name: 'Contrato-Dashboard.pdf', type: 'pdf', size: '2.0 MB', uploadedAt: subDays(now, 10), uploadedBy: 'Lucas Andrade', companyId: uid(4), subfolder: 'Contratos' },
  { id: '12', name: 'Proposta-Analytics-BI.docx', type: 'doc', size: '1.3 MB', uploadedAt: subDays(now, 14), uploadedBy: 'Rafael Souza', companyId: uid(4), subfolder: 'Propostas' },
  { id: '13', name: 'Contrato-API-Migration.pdf', type: 'pdf', size: '1.7 MB', uploadedAt: subDays(now, 22), uploadedBy: 'Lucas Andrade', companyId: uid(5), subfolder: 'Contratos' },
  { id: '14', name: 'Relatorio-Performance-API.xlsx', type: 'xls', size: '640 KB', uploadedAt: subDays(now, 4), uploadedBy: 'Bruno Ferreira', companyId: uid(5), subfolder: 'Relatórios' },
  { id: '15', name: 'Manual-Onboarding.pdf', type: 'pdf', size: '4.2 MB', uploadedAt: subDays(now, 7), uploadedBy: 'Ana Oliveira', companyId: null, subfolder: 'Relatórios' },
  { id: '16', name: 'Template-NDA-Padrao.docx', type: 'doc', size: '320 KB', uploadedAt: subDays(now, 40), uploadedBy: 'Lucas Andrade', companyId: null, subfolder: 'NDAs' },
  { id: '17', name: 'Modelo-Proposta-2025.docx', type: 'doc', size: '450 KB', uploadedAt: subDays(now, 35), uploadedBy: 'Camila Lima', companyId: null, subfolder: 'Propostas' },
]

export function AdminDocumentsPage() {
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null)
  const [selectedSubfolder, setSelectedSubfolder] = useState<Subfolder | null>(null)
  const [expandedCompanies, setExpandedCompanies] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')

  function toggleCompany(companyId: string) {
    const next = new Set(expandedCompanies)
    if (next.has(companyId)) {
      next.delete(companyId)
      if (selectedCompany === companyId) {
        setSelectedCompany(null)
        setSelectedSubfolder(null)
      }
    } else {
      next.add(companyId)
      setSelectedCompany(companyId)
      setSelectedSubfolder(null)
    }
    setExpandedCompanies(next)
  }

  function selectSubfolder(companyId: string, sub: Subfolder) {
    setSelectedCompany(companyId)
    setSelectedSubfolder(sub)
  }

  const filteredFiles = MOCK_DOCUMENTS.filter(d => {
    if (selectedCompany && selectedSubfolder) {
      const companyMatch = selectedCompany === 'geral' ? d.companyId === null : d.companyId === selectedCompany
      return companyMatch && d.subfolder === selectedSubfolder
    }
    if (selectedCompany && !selectedSubfolder) {
      return selectedCompany === 'geral' ? d.companyId === null : d.companyId === selectedCompany
    }
    return true
  }).filter(d => !search || d.name.toLowerCase().includes(search.toLowerCase()))

  function getFileCount(companyId: string | null, sub?: Subfolder) {
    return MOCK_DOCUMENTS.filter(d => {
      const companyMatch = companyId === 'geral' ? d.companyId === null : d.companyId === companyId
      return companyMatch && (!sub || d.subfolder === sub)
    }).length
  }

  const breadcrumb = (() => {
    const parts: string[] = []
    if (selectedCompany === 'geral') {
      parts.push('Geral')
    } else if (selectedCompany) {
      const partner = MOCK_PARTNERS.find(p => p.id === selectedCompany)
      if (partner) parts.push(partner.name)
    }
    if (selectedSubfolder) parts.push(selectedSubfolder)
    return parts.length > 0 ? parts : ['Todos os documentos']
  })()

  return (
    <div className="mx-auto max-w-[1400px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Documentos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Documentos organizados por empresa. Contratos, propostas e NDAs.
          </p>
        </div>
        <Button className="gap-2">
          <Upload className="size-4" />
          Upload
        </Button>
      </div>

      <div className="mt-6 flex gap-6">
        {/* Sidebar: Folder tree */}
        <div className="hidden w-64 shrink-0 lg:block">
          <div className="rounded-xl border border-border bg-card p-3">
            <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Pastas
            </p>
            <nav className="space-y-0.5">
              {MOCK_PARTNERS.map(partner => {
                const isExpanded = expandedCompanies.has(partner.id)
                const isActive = selectedCompany === partner.id && !selectedSubfolder
                const count = getFileCount(partner.id)
                return (
                  <div key={partner.id}>
                    <button
                      onClick={() => toggleCompany(partner.id)}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-all',
                        isActive
                          ? 'bg-primary/10 font-medium text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )}
                    >
                      <ChevronRight
                        className={cn(
                          'size-3.5 shrink-0 transition-transform',
                          isExpanded && 'rotate-90',
                        )}
                      />
                      {isExpanded ? (
                        <FolderOpen className="size-4 shrink-0" />
                      ) : (
                        <Folder className="size-4 shrink-0" />
                      )}
                      <span className="truncate">{partner.name}</span>
                      <span className="ml-auto text-[10px] text-muted-foreground">{count}</span>
                    </button>
                    {isExpanded && (
                      <div className="ml-5 mt-0.5 space-y-0.5 border-l border-border pl-3">
                        {SUBFOLDERS.map(sub => {
                          const subCount = getFileCount(partner.id, sub)
                          const subActive = selectedCompany === partner.id && selectedSubfolder === sub
                          return (
                            <button
                              key={sub}
                              onClick={() => selectSubfolder(partner.id, sub)}
                              className={cn(
                                'flex w-full items-center gap-2 rounded-md px-2 py-1 text-xs transition-all',
                                subActive
                                  ? 'bg-primary/10 font-medium text-primary'
                                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                              )}
                            >
                              <Folder className="size-3 shrink-0" />
                              <span>{sub}</span>
                              <span className="ml-auto text-[10px] text-muted-foreground">{subCount}</span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Geral folder */}
              <div>
                <button
                  onClick={() => {
                    const next = new Set(expandedCompanies)
                    if (next.has('geral')) {
                      next.delete('geral')
                      if (selectedCompany === 'geral') {
                        setSelectedCompany(null)
                        setSelectedSubfolder(null)
                      }
                    } else {
                      next.add('geral')
                      setSelectedCompany('geral')
                      setSelectedSubfolder(null)
                    }
                    setExpandedCompanies(next)
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-all',
                    selectedCompany === 'geral' && !selectedSubfolder
                      ? 'bg-primary/10 font-medium text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <ChevronRight
                    className={cn(
                      'size-3.5 shrink-0 transition-transform',
                      expandedCompanies.has('geral') && 'rotate-90',
                    )}
                  />
                  {expandedCompanies.has('geral') ? (
                    <FolderOpen className="size-4 shrink-0" />
                  ) : (
                    <Folder className="size-4 shrink-0" />
                  )}
                  <span>Geral</span>
                  <span className="ml-auto text-[10px] text-muted-foreground">
                    {getFileCount('geral')}
                  </span>
                </button>
                {expandedCompanies.has('geral') && (
                  <div className="ml-5 mt-0.5 space-y-0.5 border-l border-border pl-3">
                    {SUBFOLDERS.map(sub => {
                      const subCount = getFileCount('geral', sub)
                      const subActive = selectedCompany === 'geral' && selectedSubfolder === sub
                      return (
                        <button
                          key={sub}
                          onClick={() => selectSubfolder('geral', sub)}
                          className={cn(
                            'flex w-full items-center gap-2 rounded-md px-2 py-1 text-xs transition-all',
                            subActive
                              ? 'bg-primary/10 font-medium text-primary'
                              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                          )}
                        >
                          <Folder className="size-3 shrink-0" />
                          <span>{sub}</span>
                          <span className="ml-auto text-[10px] text-muted-foreground">{subCount}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </nav>
          </div>
        </div>

        {/* Main area */}
        <div className="min-w-0 flex-1">
          {/* Search + breadcrumb */}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              {breadcrumb.map((part, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="size-3" />}
                  <span className={i === breadcrumb.length - 1 ? 'font-medium text-foreground' : ''}>
                    {part}
                  </span>
                </span>
              ))}
            </div>
            <div className="relative ml-auto w-64">
              <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar arquivo..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>

          {/* File grid */}
          {filteredFiles.length === 0 ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border">
              <div className="text-center">
                <FileText className="mx-auto size-8 text-muted-foreground/40" />
                <p className="mt-2 text-sm text-muted-foreground">Nenhum documento nesta pasta.</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredFiles.map(file => {
                const Icon = FILE_ICONS[file.type]
                return (
                  <div
                    key={file.id}
                    className="group rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/20"
                  >
                    <div className="flex items-start justify-between">
                      <div className={cn('flex size-10 items-center justify-center rounded-lg', FILE_COLORS[file.type])}>
                        <Icon className="size-5" />
                      </div>
                      <button className="rounded-md p-1 text-muted-foreground opacity-0 transition-all hover:bg-muted group-hover:opacity-100">
                        <MoreVertical className="size-4" />
                      </button>
                    </div>
                    <h3 className="mt-3 truncate text-sm font-semibold" title={file.name}>
                      {file.name}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
                        {file.type}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{file.size}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                      <span className="text-[11px] text-muted-foreground">{file.uploadedBy}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {format(file.uploadedAt, 'dd/MM/yyyy')}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
