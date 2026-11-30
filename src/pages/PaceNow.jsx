import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, MEETUP_SELECT, countOf } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { MeetupCard } from '../components/Cards'
import { ChipGroup, Empty, Loading, Segmented } from '../components/ui'
import { IconBolt } from '../components/Icons'

const WHEN = [
  { value: 'today', label: '오늘' },
  { value: 'tomorrow', label: '내일' },
  { value: 'week', label: '이번 주' },
]

export default function PaceNow() {
  const { profile } = useAuth()
  const [list, setList] = useState(null)
  const [when, setWhen] = useState('week')
  const [nearMe, setNearMe] = useState(false)
  const [moods, setMoods] = useState([])

  useEffect(() => {
    supabase.from('pace_meetups').select(MEETUP_SELECT).eq('type', 'now')
      .gte('meet_at', new Date().toISOString()).order('meet_at')
      .then(({ data }) => setList(data ?? []))
  }, [])

  const filtered = useMemo(() => {
    const today = new Date()
    const tomorrow = new Date(today.getTime() + 86400000)
    return (list ?? []).filter((m) => {
      const d = new Date(m.meet_at)
      if (when === 'today' && d.toDateString() !== today.toDateString()) return false
      if (when === 'tomorrow' && d.toDateString() !== tomorrow.toDateString()) return false
      if (when === 'week' && d - today > 7 * 86400000) return false
      if (nearMe && profile?.region && m.region !== profile.region) return false
      if (moods.length && !moods.every((x) => m.moods?.includes(x))) return false
      return true
    })
  }, [list, when, nearMe, moods, profile])

  const openCount = filtered.filter((m) => countOf(m.participants) < m.capacity).length

  return (
    <div className="now">
      <section className="now__hero">
        <span className="now__badge"><IconBolt size={14} /> PACE NOW</span>
        <h1>지금, 시간 맞는<br />러너와 함께 달려요</h1>
        <p>크루 가입 없이도 OK. 원하는 시간·장소에서 가볍게 만나요.</p>
        <div className="now__count"><b>{openCount}</b>개의 번개가 모집 중이에요</div>
      </section>

      <div className="now__filters">
        <Segmented options={WHEN} value={when} onChange={setWhen} />
        <div className="quick-filters">
          {profile?.region && (
            <button className={`chip ${nearMe ? 'is-on' : ''}`} onClick={() => setNearMe((v) => !v)}>📍 내 지역</button>
          )}
          <ChipGroup options={['조용한', '소규모', '초보 환영']} value={moods} onChange={setMoods} multiple />
        </div>
      </div>

      <div className="list">
        {!list ? <Loading /> : filtered.length ? filtered.map((m) => <MeetupCard key={m.id} m={m} />) : (
          <Empty emoji="⚡" title="조건에 맞는 번개가 없어요" desc="직접 번개를 열어보는 건 어때요? 소규모·조용한 러닝도 가능해요." />
        )}
      </div>

      <Link to="/meetups/new?type=now" className="fab fab--now"><IconBolt size={18} /> 번개 만들기</Link>
    </div>
  )
}
