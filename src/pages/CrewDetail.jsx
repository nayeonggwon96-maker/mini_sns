import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase, MEETUP_SELECT, USER_MINI, friendlyError } from '../lib/supabase'
import { useAuth, useRequireLogin } from '../lib/auth'
import { MeetupCard } from '../components/Cards'
import { Avatar, BottomBar, Empty, Header, Loading, MoodTag } from '../components/ui'
import { IconPin, IconPlus, IconUsers } from '../components/Icons'
import { sized } from '../lib/unsplash'
import { fmtKm } from '../lib/format'

export default function CrewDetail() {
  const { id } = useParams()
  const { profile } = useAuth()
  const requireLogin = useRequireLogin()
  const [crew, setCrew] = useState(undefined)
  const [meetups, setMeetups] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [{ data: c }, { data: ms }] = await Promise.all([
      supabase.from('pace_crews')
        .select(`*, owner:pace_users!owner_id(${USER_MINI}), members:pace_crew_members(user_id, joined_at, user:pace_users(${USER_MINI}, preferred_pace))`)
        .eq('id', id).maybeSingle(),
      supabase.from('pace_meetups').select(MEETUP_SELECT).eq('crew_id', id)
        .gte('meet_at', new Date().toISOString()).order('meet_at'),
    ])
    setCrew(c)
    setMeetups(ms ?? [])
  }, [id])

  useEffect(() => { load() }, [load])

  if (crew === undefined) return <main className="page"><Header back title="" /><Loading /></main>
  if (!crew) return <main className="page"><Header back title="" /><Empty emoji="🤔" title="크루를 찾을 수 없어요" /></main>

  const isMember = !!profile && crew.members.some((m) => m.user_id === profile.id)
  const isOwner = profile?.id === crew.owner_id
  const full = crew.members.length >= crew.max_members

  const toggleJoin = async () => {
    if (!requireLogin()) return
    if (isMember && !window.confirm('크루에서 탈퇴할까요?')) return
    setBusy(true)
    setError('')
    const { error } = isMember
      ? await supabase.from('pace_crew_members').delete().match({ crew_id: crew.id, user_id: profile.id })
      : await supabase.from('pace_crew_members').insert({ crew_id: crew.id, user_id: profile.id })
    if (error) setError(friendlyError(error))
    await load()
    setBusy(false)
  }

  return (
    <main className="page">
      <div className="crew-hero" style={{ backgroundImage: `linear-gradient(180deg, rgba(27,42,74,.15), rgba(27,42,74,.85)), url(${sized(crew.image_url, 900)})` }}>
        <Header back title="" transparent />
        <div className="crew-hero__body">
          <span className="crew-hero__region"><IconPin size={14} /> {crew.region}</span>
          <h1>{crew.name}</h1>
          <p>{crew.schedule}</p>
        </div>
      </div>

      <div className="content detail">
        <section className="card">
          <div className="stat-row stat-row--lg">
            <span><small>멤버</small>{crew.members.length}/{crew.max_members}</span>
            <span><small>페이스</small>{crew.pace || '자유'}</span>
            <span><small>평균 거리</small>{crew.distance_km ? fmtKm(crew.distance_km) : '-'}</span>
          </div>
          {crew.moods?.length > 0 && <div className="tags">{crew.moods.map((t) => <MoodTag key={t} label={t} />)}</div>}
          {crew.description && <p className="desc">{crew.description}</p>}
        </section>

        <section>
          <div className="card-title-row">
            <h2 className="card-title">다가오는 크루 활동</h2>
            {isOwner && <Link className="text-btn" to={`/meetups/new?type=crew&crew=${crew.id}`}><IconPlus size={16} /> 일정 추가</Link>}
          </div>
          <div className="list list--flush">
            {meetups.length ? meetups.map((m) => <MeetupCard key={m.id} m={m} compact />) : (
              <Empty emoji="📅" title="예정된 활동이 없어요" desc={isOwner ? '첫 정기런 일정을 등록해보세요.' : '곧 새로운 일정이 올라올 거예요.'} />
            )}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title"><IconUsers size={18} /> 멤버 {crew.members.length}명</h2>
          <ul className="people">
            {crew.members.map((m) => (
              <li key={m.user_id}>
                <Avatar user={m.user} size={40} />
                <div>
                  <b>{m.user?.display_name}{m.user_id === crew.owner_id && <span className="host-tag">크루장</span>}</b>
                  <small>@{m.user?.username}{m.user?.preferred_pace ? ` · ${m.user.preferred_pace}` : ''}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>
        {error && <p className="form-error">{error}</p>}
      </div>

      <BottomBar>
        {isOwner ? (
          <Link className="btn btn--primary btn--block" to={`/meetups/new?type=crew&crew=${crew.id}`}>정기런 일정 만들기</Link>
        ) : (
          <button className={`btn btn--block ${isMember ? 'btn--ghost' : 'btn--primary'}`} disabled={busy || (!isMember && full)} onClick={toggleJoin}>
            {busy ? '처리 중…' : isMember ? '크루 탈퇴하기' : full ? '정원이 가득 찼어요' : '크루 가입하기'}
          </button>
        )}
      </BottomBar>
    </main>
  )
}
