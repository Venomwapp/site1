import { Navigate, useParams } from 'react-router-dom'

/** Redireciona para a visualização Kanban dedicada (`/app/kanban/:id`). */
export function TeamProjectBoardPage() {
  const { id } = useParams<{ id: string }>()
  if (!id) return <Navigate to="/app/kanban" replace />
  return <Navigate to={`/app/kanban/${id}`} replace />
}
