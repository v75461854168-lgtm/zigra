import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/lib/types'

type AuthCtx = {
  session: Session | null
  profile: Profile | null
  loading: boolean
  isStaff: boolean
  isManager: boolean
  isAdmin: boolean
  signOut: () => Promise<void>
  refreshProfile: () => void
}
const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const qc = useQueryClient()

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      if (!s) qc.clear()
    })
    return () => sub.subscription.unsubscribe()
  }, [qc])

  const uid = session?.user.id
  const profileQ = useQuery({
    queryKey: ['me', uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', uid!).maybeSingle()
      if (error) throw error
      return data as Profile | null
    },
  })

  const profile = profileQ.data ?? null
  const role = profile?.status === 'ativo' ? profile.role : 'pending'
  const value: AuthCtx = {
    session,
    profile,
    loading: !ready || (!!uid && profileQ.isLoading),
    isStaff: role === 'admin' || role === 'manager' || role === 'member',
    isManager: role === 'admin' || role === 'manager',
    isAdmin: role === 'admin',
    signOut: async () => { await supabase.auth.signOut(); qc.clear() },
    refreshProfile: () => profileQ.refetch(),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth fora do AuthProvider')
  return c
}
