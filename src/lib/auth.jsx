import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase, PROFILE_COLS } from './supabase'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined) // undefined = 아직 확인 중
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)

  const loadProfile = useCallback(async (s) => {
    if (!s) {
      setProfile(null)
      setProfileLoading(false)
      return
    }
    setProfileLoading(true)
    const { data } = await supabase
      .from('pace_users')
      .select(PROFILE_COLS)
      .eq('auth_id', s.user.id)
      .maybeSingle()
    setProfile(data)
    setProfileLoading(false)
  }, [])

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      // 콜백 안에서 바로 supabase 호출 시 교착될 수 있어 다음 틱으로 미룸
      setTimeout(() => loadProfile(s), 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [loadProfile])

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    loading: session === undefined || (!!session && profileLoading),
    refreshProfile: () => loadProfile(session),
    signOut: () => supabase.auth.signOut(),
  }
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)

/** 로그인이 필요한 행동 전에 호출: 로그인 안 되어 있으면 로그인 페이지로 이동하고 false 반환 */
export function useRequireLogin() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  return () => {
    if (profile) return true
    navigate('/login', { state: { from: location.pathname } })
    return false
  }
}
