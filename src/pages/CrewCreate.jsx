import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, friendlyError } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { BottomBar, ChipGroup, Header } from '../components/ui'
import ImagePicker from '../components/ImagePicker'
import { MOODS, REGIONS } from '../lib/options'

export default function CrewCreate() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', description: '', region: profile?.region ?? '', schedule: '', pace: '', distance_km: '',
    moods: [], max_members: 20, image_url: '',
  })
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }))
  const valid = form.name.trim() && form.region

  const submit = async () => {
    setBusy(true)
    setError('')
    const { data, error } = await supabase.from('pace_crews').insert({
      owner_id: profile.id,
      name: form.name.trim(),
      description: form.description.trim() || null,
      region: form.region,
      schedule: form.schedule.trim() || null,
      pace: form.pace.trim() || null,
      distance_km: form.distance_km ? Number(form.distance_km) : null,
      moods: form.moods,
      max_members: Number(form.max_members),
      image_url: form.image_url || null,
    }).select('id').single()
    setBusy(false)
    if (error) return setError(friendlyError(error))
    navigate(`/crews/${data.id}`, { replace: true })
  }

  return (
    <main className="page">
      <Header back title="크루 만들기" />
      <div className="content form">
        <label className="field"><span>크루 이름 *</span>
          <input value={form.name} onChange={set('name')} maxLength={40} placeholder="예) 망원 선셋 러너스" /></label>
        <label className="field"><span>활동 지역 *</span>
          <select value={form.region} onChange={set('region')}>
            <option value="">지역 선택</option>
            {REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select></label>
        <label className="field"><span>정기 일정</span>
          <input value={form.schedule} onChange={set('schedule')} placeholder="예) 매주 화·목 19:30" /></label>
        <div className="field-row">
          <label className="field"><span>페이스</span><input value={form.pace} onChange={set('pace')} placeholder={`6'00"~6'30"`} /></label>
          <label className="field"><span>평균 거리(km)</span><input type="number" min="1" max="50" step="0.5" value={form.distance_km} onChange={set('distance_km')} placeholder="5" /></label>
        </div>
        <label className="field"><span>최대 인원</span>
          <input type="number" min="2" max="500" value={form.max_members} onChange={set('max_members')} /></label>
        <div className="field"><span>크루 분위기</span><ChipGroup options={MOODS} value={form.moods} onChange={set('moods')} multiple /></div>
        <label className="field"><span>소개</span>
          <textarea rows={3} value={form.description} onChange={set('description')} placeholder="어떤 크루인지 소개해주세요" /></label>
        <div className="field"><span>대표 이미지</span><ImagePicker value={form.image_url} onChange={set('image_url')} /></div>
        {error && <p className="form-error">{error}</p>}
      </div>
      <BottomBar>
        <button className="btn btn--primary btn--block" disabled={!valid || busy} onClick={submit}>{busy ? '만드는 중…' : '크루 만들기'}</button>
      </BottomBar>
    </main>
  )
}
