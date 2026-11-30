import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { supabase, friendlyError } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { BottomBar, ChipGroup, Header, Loading } from '../components/ui'
import { DISTANCES, EXPERIENCES, GOALS, MOODS, PACES, REGIONS } from '../lib/options'

const suggestUsername = (email = '') =>
  email.split('@')[0].toLowerCase().replace(/[^a-z0-9_.]/g, '').slice(0, 16).padEnd(3, '0')

/**
 * 가입 후 프로필 설정 (edit=true면 마이페이지 > 프로필 수정)
 * 1단계: 이름/아이디 (필수)  2단계: 러닝 정보 (선택)  3단계: 모임 분위기 (선택)
 */
export default function Onboarding({ edit = false }) {
  const { user, profile, loading, refreshProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState(() => ({
    display_name: profile?.display_name ?? user?.user_metadata?.full_name ?? user?.user_metadata?.name ?? '',
    username: profile?.username ?? suggestUsername(user?.email),
    bio: profile?.bio ?? '',
    run_experience: profile?.run_experience ?? '',
    preferred_distance: profile?.preferred_distance ?? '',
    preferred_pace: profile?.preferred_pace ?? '',
    region: profile?.region ?? '',
    moods: profile?.moods ?? [],
    goal: profile?.goal ?? '',
  }))

  if (loading) return <Loading full />
  if (!user) return <Navigate to="/login" replace />
  if (!edit && profile) return <Navigate to="/" replace />

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }))

  const save = async () => {
    setBusy(true)
    setError('')
    const payload = {
      ...form,
      username: form.username.trim().toLowerCase(),
      display_name: form.display_name.trim(),
      bio: form.bio.trim() || null,
      run_experience: form.run_experience || null,
      preferred_distance: form.preferred_distance || null,
      preferred_pace: form.preferred_pace || null,
      region: form.region || null,
      goal: form.goal || null,
    }
    const { error } = edit
      ? await supabase.from('pace_users').update(payload).eq('id', profile.id)
      : await supabase.from('pace_users').insert({ ...payload, auth_id: user.id, email: user.email })
    setBusy(false)
    if (error) {
      setError(friendlyError(error))
      setStep(1)
      return
    }
    await refreshProfile()
    navigate(edit ? '/me' : '/', { replace: true })
  }

  const step1Valid = form.display_name.trim() && /^[a-z0-9_.]{3,20}$/.test(form.username.trim().toLowerCase())

  return (
    <main className="page">
      <Header title={edit ? '프로필 수정' : '프로필 만들기'} back={edit || step > 1} onBack={!edit && step > 1 ? () => setStep(step - 1) : null}
        right={!edit && step === 1 ? <button className="text-btn" onClick={signOut}>로그아웃</button> : null} />
      {!edit && (
        <div className="steps"><span className={step >= 1 ? 'on' : ''} /><span className={step >= 2 ? 'on' : ''} /><span className={step >= 3 ? 'on' : ''} /></div>
      )}

      <div className="content">
        {(edit || step === 1) && (
          <section className="form">
            {!edit && <h2 className="onb-title">반가워요! 👋<br />어떻게 불러드릴까요?</h2>}
            <label className="field">
              <span>표시 이름 *</span>
              <input value={form.display_name} onChange={set('display_name')} maxLength={30} placeholder="예) 한강 러너" />
            </label>
            <label className="field">
              <span>아이디 *</span>
              <div className="input-prefix"><b>@</b><input value={form.username} onChange={set('username')} maxLength={20} placeholder="pace_runner" /></div>
              <small>영문 소문자, 숫자, _ . 사용 (3~20자)</small>
            </label>
            <label className="field">
              <span>소개글</span>
              <textarea value={form.bio} onChange={set('bio')} maxLength={200} rows={2} placeholder="한 줄 소개 (선택)" />
            </label>
          </section>
        )}

        {(edit || step === 2) && (
          <section className="form">
            {!edit && (
              <>
                <h2 className="onb-title">러닝에 대해 알려주세요 🏃</h2>
                <p className="onb-desc">맞춤 크루와 모임을 추천해드려요. 모두 선택사항이라 건너뛰어도 괜찮아요.</p>
              </>
            )}
            <div className="field"><span>러닝 경험</span><ChipGroup options={EXPERIENCES} value={form.run_experience} onChange={set('run_experience')} /></div>
            <div className="field"><span>선호 거리</span><ChipGroup options={DISTANCES} value={form.preferred_distance} onChange={set('preferred_distance')} /></div>
            <div className="field"><span>선호 페이스 (1km당)</span><ChipGroup options={PACES} value={form.preferred_pace} onChange={set('preferred_pace')} /></div>
            <label className="field">
              <span>활동 지역</span>
              <select value={form.region} onChange={set('region')}>
                <option value="">선택 안 함</option>
                {REGIONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
          </section>
        )}

        {(edit || step === 3) && (
          <section className="form">
            {!edit && (
              <>
                <h2 className="onb-title">어떤 분위기가 편하세요? 🌿</h2>
                <p className="onb-desc">여러 개 고를 수 있어요. 성향은 다른 사람에게 강요되지 않고, 추천에만 사용돼요.</p>
              </>
            )}
            <div className="field"><span>원하는 모임 분위기</span>
              <div className="mood-grid">
                {MOODS.map((m) => {
                  const on = form.moods.includes(m.label)
                  return (
                    <button type="button" key={m.label} className={`mood-card ${on ? 'is-on' : ''}`} aria-pressed={on}
                      onClick={() => set('moods')(on ? form.moods.filter((x) => x !== m.label) : [...form.moods, m.label])}>
                      <span className="mood-card__emoji">{m.emoji}</span>
                      <b>{m.label}</b>
                      <small>{m.desc}</small>
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="field"><span>러닝 목표</span><ChipGroup options={GOALS} value={form.goal} onChange={set('goal')} /></div>
          </section>
        )}
        {error && <p className="form-error">{error}</p>}
      </div>

      <BottomBar>
        {edit ? (
          <button className="btn btn--primary btn--block" disabled={!step1Valid || busy} onClick={save}>{busy ? '저장 중…' : '저장하기'}</button>
        ) : step === 1 ? (
          <button className="btn btn--primary btn--block" disabled={!step1Valid} onClick={() => setStep(2)}>다음</button>
        ) : (
          <div className="btn-row">
            <button className="btn btn--ghost" disabled={busy} onClick={step === 2 ? () => setStep(3) : save}>건너뛰기</button>
            <button className="btn btn--primary" disabled={busy} onClick={step === 2 ? () => setStep(3) : save}>
              {step === 2 ? '다음' : busy ? '저장 중…' : 'PACE 시작하기'}
            </button>
          </div>
        )}
      </BottomBar>
    </main>
  )
}
