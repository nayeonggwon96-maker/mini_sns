import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase, friendlyError } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { BottomBar, ChipGroup, Header, Segmented } from '../components/ui'
import { MOODS, REGIONS } from '../lib/options'
import { fmtPace } from '../lib/format'

const pad = (n) => String(n).padStart(2, '0')
const toDateInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export default function MeetupCreate() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [myCrews, setMyCrews] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const inTwoHours = new Date(Date.now() + 2 * 3600000)
  const [form, setForm] = useState({
    type: params.get('type') === 'crew' ? 'crew' : 'now',
    crew_id: params.get('crew') ?? '',
    title: '',
    description: '',
    date: toDateInput(inTwoHours),
    time: `${pad(inTwoHours.getHours())}:00`,
    place: '',
    region: profile?.region ?? '',
    distance_km: 5,
    pace_min: 6,
    pace_s: 30,
    capacity: 4,
    moods: [],
    progress: '',
  })
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }))

  useEffect(() => {
    supabase.from('pace_crews').select('id, name, region').eq('owner_id', profile.id)
      .then(({ data }) => {
        setMyCrews(data ?? [])
        if (data?.length) setForm((f) => (f.crew_id ? f : { ...f, crew_id: String(data[0].id) }))
      })
  }, [profile.id])

  const paceSec = Number(form.pace_min) * 60 + Number(form.pace_s)
  const valid = form.title.trim() && form.place.trim() && form.region && form.date && form.time &&
    (form.type === 'now' || form.crew_id)

  const submit = async () => {
    const meetAt = new Date(`${form.date}T${form.time}`)
    if (meetAt < new Date()) return setError('지금 이후의 시간으로 설정해주세요.')
    setBusy(true)
    setError('')
    const { data, error } = await supabase.from('pace_meetups').insert({
      host_id: profile.id,
      type: form.type,
      crew_id: form.type === 'crew' ? Number(form.crew_id) : null,
      title: form.title.trim(),
      description: form.description.trim() || null,
      meet_at: meetAt.toISOString(),
      place: form.place.trim(),
      region: form.region,
      distance_km: Number(form.distance_km),
      pace_sec: paceSec,
      capacity: Number(form.capacity),
      moods: form.moods,
      progress: form.progress.trim() || null,
    }).select('id').single()
    setBusy(false)
    if (error) return setError(friendlyError(error))
    navigate(`/meetups/${data.id}`, { replace: true })
  }

  return (
    <main className="page">
      <Header back title={form.type === 'now' ? '번개 만들기' : '정기 모임 만들기'} />
      <div className="content form">
        <Segmented
          options={[{ value: 'now', label: '⚡ PACE NOW 번개' }, { value: 'crew', label: '👟 크루 정기런' }]}
          value={form.type} onChange={set('type')} />

        {form.type === 'crew' && (
          myCrews.length ? (
            <label className="field">
              <span>크루 선택</span>
              <select value={form.crew_id} onChange={set('crew_id')}>
                {myCrews.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          ) : (
            <p className="hint">크루 정기런은 크루장만 만들 수 있어요. 먼저 크루를 만들거나, 번개로 열어보세요!</p>
          )
        )}

        <label className="field">
          <span>제목 *</span>
          <input value={form.title} onChange={set('title')} maxLength={60} placeholder="예) 퇴근 후 한강 5K 가볍게 뛰어요" />
        </label>

        <div className="field-row">
          <label className="field"><span>날짜 *</span><input type="date" value={form.date} min={toDateInput(new Date())} onChange={set('date')} /></label>
          <label className="field"><span>시간 *</span><input type="time" value={form.time} onChange={set('time')} /></label>
        </div>

        <label className="field">
          <span>모이는 장소 *</span>
          <input value={form.place} onChange={set('place')} maxLength={60} placeholder="예) 망원한강공원 2주차장 앞" />
        </label>
        <label className="field">
          <span>지역 *</span>
          <select value={form.region} onChange={set('region')}>
            <option value="">지역 선택</option>
            {REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>

        <div className="field">
          <span>예상 거리 <b className="accent">{form.distance_km}km</b></span>
          <input type="range" min="1" max="21" step="0.5" value={form.distance_km} onChange={set('distance_km')} />
        </div>

        <div className="field">
          <span>목표 페이스 <b className="accent">{fmtPace(paceSec)}/km</b></span>
          <div className="field-row">
            <select value={form.pace_min} onChange={set('pace_min')} aria-label="분">
              {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((v) => <option key={v} value={v}>{v}분</option>)}
            </select>
            <select value={form.pace_s} onChange={set('pace_s')} aria-label="초">
              {[0, 10, 15, 20, 30, 40, 45, 50].map((v) => <option key={v} value={v}>{pad(v)}초</option>)}
            </select>
          </div>
        </div>

        <div className="field">
          <span>모집 인원 (나 포함)</span>
          <div className="stepper">
            <button type="button" onClick={() => set('capacity')(Math.max(2, form.capacity - 1))} aria-label="인원 줄이기">−</button>
            <b>{form.capacity}명</b>
            <button type="button" onClick={() => set('capacity')(Math.min(100, form.capacity + 1))} aria-label="인원 늘리기">+</button>
          </div>
          <div className="chips">
            {[2, 3, 4, 6, 10].map((n) => (
              <button type="button" key={n} className={`chip ${form.capacity === n ? 'is-on' : ''}`} onClick={() => set('capacity')(n)}>{n}명</button>
            ))}
          </div>
        </div>

        <div className="field">
          <span>모임 분위기</span>
          <small>소규모, 대화 없이 달리는 조용한 러닝 등 원하는 분위기를 설정해요</small>
          <ChipGroup options={MOODS} value={form.moods} onChange={set('moods')} multiple />
        </div>

        <label className="field">
          <span>진행 방식</span>
          <input value={form.progress} onChange={set('progress')} placeholder="예) 가볍게 인사 → 5K 러닝 → 자유 해산" />
          <small>‘→’로 단계를 나누면 보기 좋게 표시돼요</small>
        </label>

        <label className="field">
          <span>소개</span>
          <textarea rows={3} value={form.description} onChange={set('description')} maxLength={500} placeholder="코스, 준비물, 참고사항 등을 적어주세요" />
        </label>
        {error && <p className="form-error">{error}</p>}
      </div>
      <BottomBar>
        <button className="btn btn--primary btn--block" disabled={!valid || busy} onClick={submit}>
          {busy ? '만드는 중…' : form.type === 'now' ? '⚡ 번개 열기' : '모임 만들기'}
        </button>
      </BottomBar>
    </main>
  )
}
