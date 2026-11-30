import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { supabase, friendlyError } from '../lib/supabase'
import { useAuth } from '../lib/auth'

const redirectUrl = () => window.location.origin + import.meta.env.BASE_URL

export default function Login() {
  const { profile } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState('login') // login | signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  if (profile) return <Navigate to={location.state?.from || '/'} replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectUrl() },
        })
        if (error) throw error
        if (!data.session) {
          setNotice('인증 메일을 보냈어요 📮 메일의 링크를 누른 뒤 로그인해주세요.')
          setMode('login')
        }
      }
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  const social = async (provider) => {
    setError('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: redirectUrl() },
    })
    if (error) setError(friendlyError(error))
  }

  return (
    <main className="page login">
      <section className="login__hero">
        <div className="logo">PACE</div>
        <p className="login__tagline">나의 페이스로,<br />함께 달리는 즐거움</p>
        <p className="login__sub">낯가림이 있어도 괜찮아요. 조용한 러닝부터 시작해요.</p>
      </section>

      <section className="login__card">
        <div className="segmented">
          <button className={`segmented__item ${mode === 'login' ? 'is-on' : ''}`} onClick={() => setMode('login')}>로그인</button>
          <button className={`segmented__item ${mode === 'signup' ? 'is-on' : ''}`} onClick={() => setMode('signup')}>회원가입</button>
        </div>

        <form onSubmit={submit} className="form">
          <label className="field">
            <span>이메일</span>
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="runner@pace.com" />
          </label>
          <label className="field">
            <span>비밀번호</span>
            <input type="password" required minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6자 이상" />
          </label>
          {error && <p className="form-error">{error}</p>}
          {notice && <p className="form-notice">{notice}</p>}
          <button className="btn btn--primary btn--block" disabled={busy}>
            {busy ? '잠시만요…' : mode === 'login' ? '이메일로 로그인' : '이메일로 가입하기'}
          </button>
        </form>

        <div className="divider"><span>또는 간편하게</span></div>
        <div className="social">
          <button className="btn btn--kakao btn--block" onClick={() => social('kakao')}>
            <span className="social__icon">💬</span> 카카오로 시작하기
          </button>
          <button className="btn btn--google btn--block" onClick={() => social('google')}>
            <span className="social__icon social__icon--g">G</span> Google로 시작하기
          </button>
        </div>
        <Link to="/" className="login__guest">먼저 둘러볼게요 →</Link>
      </section>
    </main>
  )
}
