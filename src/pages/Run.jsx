import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, friendlyError } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { fmtDuration, fmtPace, haversineKm } from '../lib/format'

const MAX_ACCURACY_M = 35 // 정확도가 낮은 GPS 점은 무시
const MIN_STEP_KM = 0.003 // 3m 미만 이동은 GPS 떨림으로 간주

/** GPS 기반 러닝 측정 */
export default function Run() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [status, setStatus] = useState('idle') // idle | running | paused | done
  const [distance, setDistance] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [gpsMsg, setGpsMsg] = useState('')
  const [memo, setMemo] = useState('')
  const [manual, setManual] = useState({ km: '', min: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const watchId = useRef(null)
  const lastPoint = useRef(null)
  const timer = useRef(null)

  const stopTracking = () => {
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current)
    watchId.current = null
    clearInterval(timer.current)
  }
  useEffect(() => stopTracking, [])

  const startTracking = () => {
    if (!('geolocation' in navigator)) {
      setGpsMsg('이 기기에서는 GPS를 사용할 수 없어요. 아래에서 직접 기록할 수 있어요.')
      return
    }
    setGpsMsg('GPS 신호를 찾는 중…')
    lastPoint.current = null
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lng, accuracy } = pos.coords
        if (accuracy > MAX_ACCURACY_M) {
          setGpsMsg(`GPS 정확도가 낮아요 (±${Math.round(accuracy)}m)`)
          return
        }
        setGpsMsg('')
        const p = { lat, lng }
        if (lastPoint.current) {
          const step = haversineKm(lastPoint.current, p)
          if (step < MIN_STEP_KM) return
          setDistance((d) => d + step)
        }
        lastPoint.current = p
      },
      (err) => setGpsMsg(err.code === 1 ? '위치 권한을 허용해주세요.' : 'GPS 신호를 받을 수 없어요.'),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
    )
    timer.current = setInterval(() => setElapsed((s) => s + 1), 1000)
    setStatus('running')
  }

  const pause = () => { stopTracking(); setStatus('paused') }
  const finish = () => { stopTracking(); setStatus('done') }
  const reset = () => { setDistance(0); setElapsed(0); setMemo(''); setStatus('idle') }

  const save = async (km, sec) => {
    setBusy(true)
    setError('')
    const { error } = await supabase.from('pace_run_records').insert({
      user_id: profile.id, distance_km: Number(km.toFixed(2)), duration_sec: Math.round(sec), memo: memo.trim() || null,
    })
    setBusy(false)
    if (error) return setError(friendlyError(error))
    navigate('/me?tab=records')
  }

  const pace = distance > 0.01 ? elapsed / distance : 0
  const manualValid = Number(manual.km) > 0 && Number(manual.min) > 0

  return (
    <div className="run">
      <h1 className="page-title">러닝 기록</h1>

      <section className={`run-panel run-panel--${status}`}>
        <small>거리</small>
        <div className="run-panel__km">{distance.toFixed(2)}<span>km</span></div>
        <div className="run-panel__stats">
          <div><small>시간</small><b>{fmtDuration(elapsed)}</b></div>
          <div><small>평균 페이스</small><b>{fmtPace(pace)}</b></div>
        </div>
        {gpsMsg && <p className="run-panel__msg">{gpsMsg}</p>}
      </section>

      {status === 'done' ? (
        <section className="card form">
          <h2 className="card-title">수고했어요! 🎉</h2>
          <label className="field"><span>메모</span>
            <input value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="오늘 러닝 한 줄 메모" maxLength={100} /></label>
          {error && <p className="form-error">{error}</p>}
          <div className="btn-row">
            <button className="btn btn--ghost" onClick={reset}>기록 버리기</button>
            <button className="btn btn--primary" disabled={busy || elapsed === 0} onClick={() => save(distance, elapsed)}>기록 저장</button>
          </div>
        </section>
      ) : (
        <div className="run-controls">
          {status === 'idle' && <button className="run-btn run-btn--start" onClick={startTracking}>시작</button>}
          {status === 'running' && <button className="run-btn run-btn--pause" onClick={pause}>일시정지</button>}
          {status === 'paused' && (
            <>
              <button className="run-btn run-btn--stop" onClick={finish}>종료</button>
              <button className="run-btn run-btn--start" onClick={startTracking}>계속</button>
            </>
          )}
        </div>
      )}

      {status === 'idle' && (
        <section className="card form manual">
          <h2 className="card-title">직접 기록하기</h2>
          <p className="muted">GPS 없이 달렸다면 거리와 시간을 입력해 기록할 수 있어요.</p>
          <div className="field-row">
            <label className="field"><span>거리(km)</span>
              <input type="number" inputMode="decimal" min="0.1" step="0.1" value={manual.km} onChange={(e) => setManual({ ...manual, km: e.target.value })} placeholder="5" /></label>
            <label className="field"><span>시간(분)</span>
              <input type="number" inputMode="numeric" min="1" value={manual.min} onChange={(e) => setManual({ ...manual, min: e.target.value })} placeholder="32" /></label>
          </div>
          <label className="field"><span>메모</span>
            <input value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="선택" maxLength={100} /></label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn--primary btn--block" disabled={!manualValid || busy}
            onClick={() => save(Number(manual.km), Number(manual.min) * 60)}>기록 저장</button>
        </section>
      )}
    </div>
  )
}
