import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase, CREW_SELECT, MEETUP_SELECT, POST_SELECT, countOf } from '../lib/supabase'
import { CrewCard, MeetupCard, PostCard } from '../components/Cards'
import { ChipGroup, Empty, Loading, Segmented } from '../components/ui'
import { IconPlus } from '../components/Icons'
import { MOODS, REGIONS } from '../lib/options'

const TABS = [
  { value: 'meetup', label: '러닝 모임' },
  { value: 'crew', label: '크루' },
  { value: 'review', label: '후기' },
]

const DATE_OPTS = ['오늘', '내일', '이번 주', '주말']
const TIME_OPTS = ['새벽 (5~9시)', '낮 (9~17시)', '저녁 (17시~)']
const DIST_OPTS = ['5km 미만', '5~10km', '10km 이상']
const PACE_OPTS = ["5'30\" 이하", "5'30\"~6'30\"", "6'30\" 이상"]
const TYPE_OPTS = ['정기 크루런', 'PACE NOW']

const sameDay = (a, b) => a.toDateString() === b.toDateString()

/** 러닝 모임 필터 */
function matchMeetup(m, f) {
  const d = new Date(m.meet_at)
  const now = new Date()
  if (f.type === '정기 크루런' && m.type !== 'crew') return false
  if (f.type === 'PACE NOW' && m.type !== 'now') return false
  if (f.region && m.region !== f.region) return false
  if (f.date === '오늘' && !sameDay(d, now)) return false
  if (f.date === '내일' && !sameDay(d, new Date(now.getTime() + 86400000))) return false
  if (f.date === '이번 주' && d - now > 7 * 86400000) return false
  if (f.date === '주말' && ![0, 6].includes(d.getDay())) return false
  const h = d.getHours()
  if (f.time === TIME_OPTS[0] && !(h >= 5 && h < 9)) return false
  if (f.time === TIME_OPTS[1] && !(h >= 9 && h < 17)) return false
  if (f.time === TIME_OPTS[2] && !(h >= 17 || h < 5)) return false
  const km = Number(m.distance_km)
  if (f.dist === DIST_OPTS[0] && km >= 5) return false
  if (f.dist === DIST_OPTS[1] && (km < 5 || km > 10)) return false
  if (f.dist === DIST_OPTS[2] && km < 10) return false
  if (f.pace === PACE_OPTS[0] && m.pace_sec > 330) return false
  if (f.pace === PACE_OPTS[1] && (m.pace_sec < 330 || m.pace_sec > 390)) return false
  if (f.pace === PACE_OPTS[2] && m.pace_sec < 390) return false
  if (f.moods.length && !f.moods.every((x) => m.moods?.includes(x) || (x === '소규모' && m.capacity <= 6))) return false
  if (f.openOnly && countOf(m.participants) >= m.capacity) return false
  return true
}

const EMPTY_FILTER = { type: '', region: '', date: '', time: '', dist: '', pace: '', moods: [], openOnly: false }

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'meetup'
  const [q, setQ] = useState('')
  const [f, setF] = useState(EMPTY_FILTER)
  const [showFilter, setShowFilter] = useState(false)
  const [meetups, setMeetups] = useState(null)
  const [crews, setCrews] = useState(null)
  const [posts, setPosts] = useState(null)

  useEffect(() => {
    if (tab === 'meetup' && !meetups) {
      supabase.from('pace_meetups').select(MEETUP_SELECT).gte('meet_at', new Date().toISOString()).order('meet_at')
        .then(({ data }) => setMeetups(data ?? []))
    }
    if (tab === 'crew' && !crews) {
      supabase.from('pace_crews').select(CREW_SELECT).order('created_at', { ascending: false })
        .then(({ data }) => setCrews(data ?? []))
    }
    if (tab === 'review' && !posts) {
      supabase.from('pace_posts').select(POST_SELECT).order('created_at', { ascending: false }).limit(50)
        .then(({ data }) => setPosts(data ?? []))
    }
  }, [tab, meetups, crews, posts])

  const setFilter = (k) => (v) => setF((prev) => ({ ...prev, [k]: v }))
  const keyword = q.trim()
  const hit = (...fields) => !keyword || fields.some((s) => s?.includes(keyword))

  const filteredMeetups = useMemo(
    () => (meetups ?? []).filter((m) => matchMeetup(m, f) && hit(m.title, m.place, m.region, m.description)),
    [meetups, f, keyword],
  )
  const filteredCrews = useMemo(
    () => (crews ?? []).filter((c) =>
      (!f.region || c.region === f.region) &&
      (!f.moods.length || f.moods.every((x) => c.moods?.includes(x))) &&
      hit(c.name, c.description, c.region)),
    [crews, f, keyword],
  )
  const filteredPosts = useMemo(
    () => (posts ?? []).filter((p) => hit(p.caption, p.user?.display_name)),
    [posts, keyword],
  )

  const activeCount = [f.type, f.region, f.date, f.time, f.dist, f.pace, f.openOnly].filter(Boolean).length + f.moods.length

  return (
    <div className="explore">
      <div className="sticky-top">
        <h1 className="page-title">탐색</h1>
        <div className="search">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="지역, 장소, 크루 이름으로 검색" aria-label="검색" />
        </div>
        <Segmented options={TABS} value={tab} onChange={(v) => setParams({ tab: v })} />

        {tab !== 'review' && (
          <div className="quick-filters">
            <button className={`chip ${activeCount ? 'is-on' : ''}`} onClick={() => setShowFilter((s) => !s)}>
              ⚙️ 필터{activeCount ? ` ${activeCount}` : ''}
            </button>
            <button className={`chip ${f.moods.includes('조용한') ? 'is-on' : ''}`}
              onClick={() => setFilter('moods')(f.moods.includes('조용한') ? f.moods.filter((x) => x !== '조용한') : [...f.moods, '조용한'])}>
              🤫 조용한
            </button>
            <button className={`chip ${f.moods.includes('소규모') ? 'is-on' : ''}`}
              onClick={() => setFilter('moods')(f.moods.includes('소규모') ? f.moods.filter((x) => x !== '소규모') : [...f.moods, '소규모'])}>
              👥 소규모
            </button>
            {tab === 'meetup' && (
              <button className={`chip ${f.openOnly ? 'is-on' : ''}`} onClick={() => setFilter('openOnly')(!f.openOnly)}>모집 중만</button>
            )}
          </div>
        )}
      </div>

      {showFilter && tab !== 'review' && (
        <section className="filter-panel card">
          <label className="field">
            <span>지역</span>
            <select value={f.region} onChange={(e) => setFilter('region')(e.target.value)}>
              <option value="">전체 지역</option>
              {REGIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          {tab === 'meetup' && (
            <>
              <div className="field"><span>모임 종류</span><ChipGroup options={TYPE_OPTS} value={f.type} onChange={setFilter('type')} /></div>
              <div className="field"><span>날짜</span><ChipGroup options={DATE_OPTS} value={f.date} onChange={setFilter('date')} /></div>
              <div className="field"><span>시간</span><ChipGroup options={TIME_OPTS} value={f.time} onChange={setFilter('time')} /></div>
              <div className="field"><span>거리</span><ChipGroup options={DIST_OPTS} value={f.dist} onChange={setFilter('dist')} /></div>
              <div className="field"><span>페이스 (1km당)</span><ChipGroup options={PACE_OPTS} value={f.pace} onChange={setFilter('pace')} /></div>
            </>
          )}
          <div className="field"><span>분위기</span><ChipGroup options={MOODS} value={f.moods} onChange={setFilter('moods')} multiple /></div>
          <div className="btn-row">
            <button className="btn btn--ghost" onClick={() => setF(EMPTY_FILTER)}>초기화</button>
            <button className="btn btn--primary" onClick={() => setShowFilter(false)}>적용하기</button>
          </div>
        </section>
      )}

      <div className="list">
        {tab === 'meetup' && (!meetups ? <Loading /> : filteredMeetups.length
          ? filteredMeetups.map((m) => <MeetupCard key={m.id} m={m} />)
          : <Empty emoji="🔍" title="조건에 맞는 모임이 없어요" desc="필터를 바꾸거나 직접 모임을 만들어보세요." />)}

        {tab === 'crew' && (!crews ? <Loading /> : filteredCrews.length
          ? filteredCrews.map((c) => <CrewCard key={c.id} c={c} />)
          : <Empty emoji="👟" title="조건에 맞는 크루가 없어요" />)}

        {tab === 'review' && (!posts ? <Loading /> : filteredPosts.length
          ? filteredPosts.map((p) => <PostCard key={p.id} p={p} />)
          : <Empty emoji="📝" title="아직 후기가 없어요" desc="첫 러닝 후기를 남겨보세요!" />)}
      </div>

      <Link to={tab === 'crew' ? '/crews/new' : tab === 'review' ? '/posts/new' : '/meetups/new'} className="fab"
        aria-label={tab === 'crew' ? '크루 만들기' : tab === 'review' ? '후기 쓰기' : '모임 만들기'}>
        <IconPlus size={20} /> {tab === 'crew' ? '크루 만들기' : tab === 'review' ? '후기 쓰기' : '모임 만들기'}
      </Link>
    </div>
  )
}
