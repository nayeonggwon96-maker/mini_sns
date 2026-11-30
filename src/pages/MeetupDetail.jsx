import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase, USER_MINI, friendlyError } from '../lib/supabase'
import { useAuth, useRequireLogin } from '../lib/auth'
import { Avatar, BottomBar, CapacityBar, Header, Loading, MoodTag, Empty } from '../components/ui'
import { IconClock, IconPin, IconTrash } from '../components/Icons'
import { dday, fmtDate, fmtKm, fmtPace } from '../lib/format'
import { moodEmoji, MOODS } from '../lib/options'

export default function MeetupDetail() {
  const { id } = useParams()
  const { profile } = useAuth()
  const requireLogin = useRequireLogin()
  const navigate = useNavigate()
  const [m, setM] = useState(undefined)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('pace_meetups')
      .select(`*, host:pace_users!host_id(${USER_MINI}, bio, run_experience), crew:pace_crews(id, name),
        participants:pace_meetup_participants(user_id, joined_at, user:pace_users(${USER_MINI}, run_experience, preferred_pace))`)
      .eq('id', id)
      .maybeSingle()
    setM(data)
  }, [id])

  useEffect(() => { load() }, [load])

  if (m === undefined) return <main className="page"><Header back title="" /><Loading /></main>
  if (!m) return <main className="page"><Header back title="" /><Empty emoji="🤔" title="모임을 찾을 수 없어요" /></main>

  const joinedCount = m.participants.length
  const isJoined = !!profile && m.participants.some((p) => p.user_id === profile.id)
  const isHost = profile?.id === m.host_id
  const full = joinedCount >= m.capacity
  const past = new Date(m.meet_at) < new Date()

  const join = async () => {
    if (!requireLogin()) return
    setBusy(true)
    setError('')
    const { error } = isJoined
      ? await supabase.from('pace_meetup_participants').delete().match({ meetup_id: m.id, user_id: profile.id })
      : await supabase.from('pace_meetup_participants').insert({ meetup_id: m.id, user_id: profile.id })
    if (error) setError(friendlyError(error))
    await load()
    setBusy(false)
  }

  const remove = async () => {
    if (!window.confirm('모임을 삭제할까요? 참가자 목록도 함께 삭제돼요.')) return
    const { error } = await supabase.from('pace_meetups').delete().eq('id', m.id)
    if (error) return setError(friendlyError(error))
    navigate(-1)
  }

  return (
    <main className="page">
      <Header back title={m.type === 'now' ? 'PACE NOW' : '크루 정기런'}
        right={isHost ? <button className="icon-btn" onClick={remove} aria-label="모임 삭제"><IconTrash size={20} /></button> : null} />

      <div className="content detail">
        <div className="detail__badges">
          <span className={`badge ${m.type === 'now' ? 'badge--now' : 'badge--crew'}`}>{m.type === 'now' ? '⚡ 번개 러닝' : '👟 정기 모임'}</span>
          <span className="dday">{past ? '종료' : dday(m.meet_at)}</span>
        </div>
        <h1 className="detail__title">{m.title}</h1>
        {m.crew && <Link to={`/crews/${m.crew.id}`} className="detail__crew">{m.crew.name} →</Link>}

        <section className="card info-card">
          <div className="info-row"><IconClock size={18} /><div><small>일정</small><b>{fmtDate(m.meet_at)}</b></div></div>
          <div className="info-row"><IconPin size={18} /><div><small>장소</small><b>{m.place}</b><span>{m.region}</span></div></div>
          <div className="stat-row stat-row--lg">
            <span><small>예상 거리</small>{fmtKm(m.distance_km)}</span>
            <span><small>페이스</small>{fmtPace(m.pace_sec)}<em>/km</em></span>
            <span><small>모집 인원</small>{m.capacity}명</span>
          </div>
        </section>

        {/* 참여 전 부담을 줄이기 위해 모임 성격을 명확하게 */}
        <section className="card">
          <h2 className="card-title">이런 분위기예요</h2>
          {m.moods?.length ? (
            <ul className="mood-list">
              {m.moods.map((t) => (
                <li key={t}><span>{moodEmoji(t)}</span><b>{t}</b><small>{MOODS.find((x) => x.label === t)?.desc}</small></li>
              ))}
            </ul>
          ) : <p className="muted">자유로운 분위기의 모임이에요.</p>}
          {m.capacity <= 6 && <p className="hint">👥 {m.capacity}명 이하의 소규모 모임이라 부담 없이 참여할 수 있어요.</p>}
        </section>

        {(m.progress || m.description) && (
          <section className="card">
            <h2 className="card-title">진행 방식</h2>
            {m.progress && <p className="progress-flow">{m.progress.split('→').map((s, i) => <span key={i}>{s.trim()}</span>)}</p>}
            {m.description && <p className="desc">{m.description}</p>}
          </section>
        )}

        <section className="card">
          <div className="card-title-row">
            <h2 className="card-title">참여자</h2>
            <CapacityBar current={joinedCount} max={m.capacity} />
          </div>
          <ul className="people">
            {m.participants.map((p) => (
              <li key={p.user_id}>
                <Avatar user={p.user} size={40} />
                <div>
                  <b>{p.user?.display_name}{p.user_id === m.host_id && <span className="host-tag">호스트</span>}</b>
                  <small>{[p.user?.run_experience, p.user?.preferred_pace].filter(Boolean).join(' · ') || '러너'}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>
        {error && <p className="form-error">{error}</p>}
      </div>

      <BottomBar>
        {isHost ? (
          <button className="btn btn--ghost btn--block" disabled>내가 만든 모임이에요</button>
        ) : past ? (
          <button className="btn btn--block" disabled>종료된 모임이에요</button>
        ) : (
          <button className={`btn btn--block ${isJoined ? 'btn--ghost' : 'btn--primary'}`} disabled={busy || (!isJoined && full)} onClick={join}>
            {busy ? '처리 중…' : isJoined ? '참가 취소하기' : full ? '모집이 마감되었어요' : '참가 신청하기'}
          </button>
        )}
      </BottomBar>
    </main>
  )
}
