import { Navigate, useParams } from 'react-router-dom'

/** Redireciona para a visualização Kanban dedicada (`/admin/kanban/:id`). */
export function AdminProjectBoardPage() {
  const { id } = useParams<{ id: string }>()
  if (!id) return <Navigate to="/admin/kanban" replace />
  return <Navigate to={`/admin/kanban/${id}`} replace />
}
