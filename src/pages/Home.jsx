import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, CREW_SELECT, MEETUP_SELECT, PROFILE_COLS, countOf } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { CrewCard, MeetupCard } from '../components/Cards'
import Slider from '../components/Slider'
import { Avatar, Empty, Loading, SectionTitle } from '../components/ui'
import { IconActivity, IconBolt } from '../components/Icons'
import { fmtDuration, fmtKm, paceRange } from '../lib/format'

/** 사용자 성향과의 일치 점수 (지역 +3, 분위기 일치 +2씩, 페이스 범위 +2) */
function matchScore(item, profile) {
  if (!profile) return 0
  let score = 0
  if (profile.region && item.region === profile.region) score += 3
  score += (item.moods ?? []).filter((m) => profile.moods?.includes(m)).length * 2
  const range = paceRange(profile.preferred_pace)
  if (range && item.pace_sec && item.pace_sec >= range[0] && item.pace_sec < range[1]) score += 2
  return score
}

export default function Home() {
  const { profile } = useAuth()
  const [crews, setCrews] = useState(null)
  const [meetups, setMeetups] = useState(null)
  const [mates, setMates] = useState([])
  const [records, setRecords] = useState([])

  useEffect(() => {
    const now = new Date().toISOString()
    supabase.from('pace_crews').select(CREW_SELECT).then(({ data }) => setCrews(data ?? []))
    supabase.from('pace_meetups').select(MEETUP_SELECT).gte('meet_at', now).order('meet_at')
      .then(({ data }) => setMeetups(data ?? []))
  }, [])

  useEffect(() => {
    if (!profile) return
    // 러닝 메이트 매칭: 같은 지역 또는 같은 페이스대의 러너
    const filters = [profile.region && `region.eq."${profile.region}"`, profile.preferred_pace && `preferred_pace.eq."${profile.preferred_pace}"`]
      .filter(Boolean).join(',')
    let q = supabase.from('pace_users').select(PROFILE_COLS).neq('id', profile.id).limit(10)
    if (filters) q = q.or(filters)
    q.then(({ data }) => setMates(data ?? []))

    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()
    supabase.from('pace_run_records').select('distance_km, duration_sec').gte('run_at', monthStart)
      .then(({ data }) => setRecords(data ?? []))
  }, [profile])

  const recommendedCrews = useMemo(
    () => (crews ?? []).map((c) => ({ ...c, score: matchScore(c, profile) })).sort((a, b) => b.score - a.score).slice(0, 5),
    [crews, profile],
  )
  const popularNow = useMemo(
    () => (meetups ?? []).filter((m) => m.type === 'now').sort((a, b) => countOf(b.participants) - countOf(a.participants)).slice(0, 3),
    [meetups],
  )
  const recent = useMemo(
    () => (meetups ?? [])
      .filter((m) => countOf(m.participants) < m.capacity)
      .map((m) => ({ ...m, score: matchScore(m, profile) }))
      .sort((a, b) => b.score - a.score || new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 4),
    [meetups, profile],
  )

  const totalKm = records.reduce((s, r) => s + Number(r.distance_km), 0)
  const totalSec = records.reduce((s, r) => s + r.duration_sec, 0)

  return (
    <div className="home">
      <header className="home__header">
        <div className="logo logo--sm">PACE</div>
        {profile ? <Link to="/me"><Avatar user={profile} size={36} /></Link> : <Link to="/login" className="btn btn--sm btn--primary">로그인</Link>}
      </header>

      <section className="home__greet">
        <h1>{profile ? `${profile.display_name}님,` : '안녕하세요,'}<br />오늘은 어떻게 달려볼까요?</h1>
        {profile?.region && <p>📍 {profile.region} 기준으로 추천해드려요</p>}
      </section>

      {/* 혼자 달리기 / 함께 달리기 선택 */}
      <section className="mode-pick">
        <Link to="/run" className="mode-pick__item mode-pick__item--solo">
          <IconActivity size={26} />
          <b>혼자 달리기</b>
          <small>GPS로 기록 측정</small>
        </Link>
        <Link to="/now" className="mode-pick__item mode-pick__item--together">
          <IconBolt size={26} />
          <b>함께 달리기</b>
          <small>지금 번개 찾기</small>
        </Link>
      </section>

      {profile && (
        <section className="my-record card">
          <div>
            <small>이번 달 나의 러닝</small>
            <b>{fmtKm(totalKm.toFixed(1))}</b>
          </div>
          <div><small>횟수</small><b>{records.length}회</b></div>
          <div><small>시간</small><b>{fmtDuration(totalSec)}</b></div>
        </section>
      )}

      <SectionTitle title="추천 러닝크루" sub={profile ? '나의 지역·성향과 잘 맞는 크루' : '지금 인기 있는 크루'}
        action={<Link to="/explore?tab=crew" className="more">전체보기</Link>} />
      {!crews ? <Loading /> : (
        <Slider label="추천 러닝크루">
          {recommendedCrews.map((c) => <CrewCard key={c.id} c={c} horizontal />)}
        </Slider>
      )}

      <SectionTitle title="⚡ 인기 번개 러닝" sub="참여자가 많은 PACE NOW" action={<Link to="/now" className="more">더보기</Link>} />
      {!meetups ? <Loading /> : popularNow.length ? (
        <div className="list">{popularNow.map((m) => <MeetupCard key={m.id} m={m} compact />)}</div>
      ) : <Empty emoji="⚡" title="아직 번개가 없어요" desc="첫 번개를 만들어보세요!" />}

      {profile && mates.length > 0 && (
        <>
          <SectionTitle title="나와 비슷한 러너" sub="같은 지역이나 페이스로 달리는 메이트" />
          <div className="h-scroll mates">
            {mates.map((u) => (
              <div key={u.id} className="mate">
                <Avatar user={u} size={52} />
                <b>{u.display_name}</b>
                <small>{[u.preferred_pace, u.region?.replace('서울 ', '')].filter(Boolean).join(' · ') || '러너'}</small>
              </div>
            ))}
          </div>
        </>
      )}

      <SectionTitle title="최근 모집 중인 모임" action={<Link to="/explore" className="more">전체보기</Link>} />
      {!meetups ? <Loading /> : recent.length ? (
        <div className="list">{recent.map((m) => <MeetupCard key={m.id} m={m} />)}</div>
      ) : <Empty title="모집 중인 모임이 없어요" />}
    </div>
  )
}
