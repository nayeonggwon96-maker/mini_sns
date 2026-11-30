import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase, CREW_SELECT, MEETUP_SELECT, POST_SELECT } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { CrewCard, MeetupCard, PostCard } from '../components/Cards'
import { Avatar, Empty, Loading, MoodTag, Segmented } from '../components/ui'
import { IconSettings, IconTrash } from '../components/Icons'
import { fmtDuration, fmtKm, fmtPace } from '../lib/format'

const TABS = [
  { value: 'meetups', label: '신청 모임' },
  { value: 'crews', label: '내 크루' },
  { value: 'records', label: '기록' },
  { value: 'posts', label: '후기' },
]

export default function MyPage() {
  const { profile, user, signOut } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'meetups'
  const [crews, setCrews] = useState(null)
  const [meetups, setMeetups] = useState(null)
  const [records, setRecords] = useState(null)
  const [posts, setPosts] = useState(null)

  useEffect(() => {
    // 내가 가입한 크루 / 신청한 모임은 !inner 조인으로 필터링
    supabase.from('pace_crews').select(`${CREW_SELECT}, me:pace_crew_members!inner(user_id)`).eq('me.user_id', profile.id)
      .then(({ data }) => setCrews(data ?? []))
    supabase.from('pace_meetups').select(`${MEETUP_SELECT}, me:pace_meetup_participants!inner(user_id)`).eq('me.user_id', profile.id)
      .order('meet_at', { ascending: false })
      .then(({ data }) => setMeetups(data ?? []))
    supabase.from('pace_run_records').select('*').order('run_at', { ascending: false })
      .then(({ data }) => setRecords(data ?? []))
    supabase.from('pace_posts').select(POST_SELECT).eq('user_id', profile.id).order('created_at', { ascending: false })
      .then(({ data }) => setPosts(data ?? []))
  }, [profile.id])

  const deleteRecord = async (id) => {
    if (!window.confirm('이 기록을 삭제할까요?')) return
    await supabase.from('pace_run_records').delete().eq('id', id)
    setRecords((rs) => rs.filter((r) => r.id !== id))
  }

  const totalKm = (records ?? []).reduce((s, r) => s + Number(r.distance_km), 0)
  const totalSec = (records ?? []).reduce((s, r) => s + r.duration_sec, 0)
  const now = new Date()
  const upcoming = (meetups ?? []).filter((m) => new Date(m.meet_at) >= now).reverse()
  const pastMeetups = (meetups ?? []).filter((m) => new Date(m.meet_at) < now)
  const prefs = [profile.run_experience, profile.preferred_distance, profile.preferred_pace && `${profile.preferred_pace} 페이스`].filter(Boolean)

  return (
    <div className="mypage">
      <header className="mypage__top">
        <h1 className="page-title">마이페이지</h1>
        <Link to="/me/edit" className="icon-btn" aria-label="프로필 수정"><IconSettings size={20} /></Link>
      </header>

      <section className="profile card">
        <div className="profile__head">
          <Avatar user={profile} size={64} />
          <div>
            <h2>{profile.display_name}</h2>
            <small>@{profile.username}{profile.region ? ` · 📍 ${profile.region}` : ''}</small>
          </div>
        </div>
        {profile.bio && <p className="profile__bio">{profile.bio}</p>}
        {(prefs.length > 0 || profile.moods?.length > 0) && (
          <div className="tags">
            {prefs.map((p) => <span key={p} className="tag tag--plain">{p}</span>)}
            {profile.moods?.map((t) => <MoodTag key={t} label={t} />)}
          </div>
        )}
        {profile.goal && <div className="goal">🎯 나의 목표 · <b>{profile.goal}</b></div>}
        {!prefs.length && !profile.moods?.length && (
          <Link to="/me/edit" className="hint hint--link">러닝 성향을 설정하면 더 잘 맞는 모임을 추천해드려요 →</Link>
        )}
      </section>

      <section className="my-record card">
        <div><small>누적 거리</small><b>{fmtKm(totalKm.toFixed(1))}</b></div>
        <div><small>러닝</small><b>{records?.length ?? 0}회</b></div>
        <div><small>참여 모임</small><b>{pastMeetups.length + upcoming.length}회</b></div>
        <div><small>총 시간</small><b>{fmtDuration(totalSec)}</b></div>
      </section>

      <Segmented options={TABS} value={tab} onChange={(v) => setParams({ tab: v }, { replace: true })} />

      <div className="list">
        {tab === 'meetups' && (!meetups ? <Loading /> : meetups.length ? (
          <>
            {upcoming.length > 0 && <h3 className="list-label">다가오는 모임</h3>}
            {upcoming.map((m) => <MeetupCard key={m.id} m={m} compact />)}
            {pastMeetups.length > 0 && <h3 className="list-label">지난 모임</h3>}
            {pastMeetups.map((m) => <MeetupCard key={m.id} m={m} compact />)}
          </>
        ) : <Empty emoji="📅" title="신청한 모임이 없어요" action={<Link to="/now" className="btn btn--primary btn--sm">번개 둘러보기</Link>} />)}

        {tab === 'crews' && (!crews ? <Loading /> : crews.length ? crews.map((c) => <CrewCard key={c.id} c={c} />) : (
          <Empty emoji="👟" title="가입한 크루가 없어요" action={<Link to="/explore?tab=crew" className="btn btn--primary btn--sm">크루 찾기</Link>} />
        ))}

        {tab === 'records' && (!records ? <Loading /> : records.length ? (
          <ul className="records">
            {records.map((r) => (
              <li key={r.id} className="card record">
                <div className="record__date">
                  <b>{new Date(r.run_at).getDate()}</b>
                  <small>{new Date(r.run_at).toLocaleDateString('ko-KR', { month: 'short', weekday: 'short' })}</small>
                </div>
                <div className="record__body">
                  <b>{fmtKm(r.distance_km)}</b>
                  <small>{fmtDuration(r.duration_sec)} · {fmtPace(r.duration_sec / Number(r.distance_km))}/km</small>
                  {r.memo && <p>{r.memo}</p>}
                </div>
                <button className="icon-btn icon-btn--sm" onClick={() => deleteRecord(r.id)} aria-label="기록 삭제"><IconTrash size={16} /></button>
              </li>
            ))}
          </ul>
        ) : <Empty emoji="⏱️" title="아직 러닝 기록이 없어요" action={<Link to="/run" className="btn btn--primary btn--sm">첫 러닝 시작하기</Link>} />)}

        {tab === 'posts' && (!posts ? <Loading /> : posts.length ? posts.map((p) => <PostCard key={p.id} p={p} />) : (
          <Empty emoji="📝" title="작성한 후기가 없어요" action={<Link to="/posts/new" className="btn btn--primary btn--sm">후기 쓰기</Link>} />
        ))}
      </div>

      <div className="mypage__foot">
        <small className="muted">{user?.email}</small>
        <button className="text-btn" onClick={signOut}>로그아웃</button>
      </div>
    </div>
  )
}
