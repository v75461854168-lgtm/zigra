import { createContext, useContext, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ClientForm } from '@/features/clients/ClientForm'
import { ProjectForm } from '@/features/projects/ProjectForm'
import { TaskForm, type TaskDefaults } from '@/features/tasks/TaskForm'
import { TaskDrawer } from '@/features/tasks/TaskDrawer'
import type { ProjectStage } from '@/lib/types'

type Open =
  | { kind: 'client' }
  | { kind: 'project'; defaults?: { client_id?: string; stage?: ProjectStage } }
  | { kind: 'task'; defaults?: TaskDefaults }
  | null

type Ctx = {
  newClient: () => void
  newProject: (d?: { client_id?: string; stage?: ProjectStage }) => void
  newTask: (d?: TaskDefaults) => void
  openTask: (id: string) => void
}
const C = createContext<Ctx | null>(null)

/** Atalhos de criação globais + gaveta de tarefa controlada pela URL (?tarefa=id). */
export function CreateProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<Open>(null)
  const [params, setParams] = useSearchParams()
  const taskId = params.get('tarefa')

  const value: Ctx = {
    newClient: () => setOpen({ kind: 'client' }),
    newProject: (defaults) => setOpen({ kind: 'project', defaults }),
    newTask: (defaults) => setOpen({ kind: 'task', defaults }),
    openTask: (id) => setParams((p) => { p.set('tarefa', id); return p }),
  }
  const close = () => setOpen(null)

  return (
    <C.Provider value={value}>
      {children}
      <ClientForm open={open?.kind === 'client'} onClose={close} />
      <ProjectForm open={open?.kind === 'project'} onClose={close} defaults={open?.kind === 'project' ? open.defaults : undefined} />
      <TaskForm open={open?.kind === 'task'} onClose={close} defaults={open?.kind === 'task' ? open.defaults : undefined} />
      <TaskDrawer taskId={taskId} onClose={() => setParams((p) => { p.delete('tarefa'); return p })} />
    </C.Provider>
  )
}

export function useCreate() {
  const c = useContext(C)
  if (!c) throw new Error('useCreate fora do CreateProvider')
  return c
}
