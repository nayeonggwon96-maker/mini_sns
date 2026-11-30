/** 1km당 초 → 6'15" */
export const fmtPace = (sec) => {
  if (!sec || !isFinite(sec)) return `-'--"`
  const s = Math.round(sec)
  return `${Math.floor(s / 60)}'${String(s % 60).padStart(2, '0')}"`
}

/** 초 → 1:02:03 / 32:10 */
export const fmtDuration = (sec) => {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`
}

export const fmtKm = (km) => `${Number(km).toFixed(Number(km) % 1 === 0 ? 0 : 1)}km`

export const fmtDate = (iso) => {
  const d = new Date(iso)
  return `${d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })} ${d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })}`
}

export const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

/** 오늘 / 내일 / D-3 */
export const dday = (iso) => {
  const diff = Math.round((startOfDay(new Date(iso)) - startOfDay(new Date())) / 86400000)
  if (diff <= 0) return '오늘'
  if (diff === 1) return '내일'
  return `D-${diff}`
}

export const timeAgo = (iso) => {
  const sec = (Date.now() - new Date(iso)) / 1000
  if (sec < 60) return '방금 전'
  if (sec < 3600) return `${Math.floor(sec / 60)}분 전`
  if (sec < 86400) return `${Math.floor(sec / 3600)}시간 전`
  if (sec < 86400 * 7) return `${Math.floor(sec / 86400)}일 전`
  return new Date(iso).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })
}

/** 두 GPS 좌표 사이 거리(km) - 하버사인 공식 */
export function haversineKm(a, b) {
  const R = 6371
  const toRad = (x) => (x * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** 프로필 선호 페이스 문자열 → 대략적인 초 범위 */
export const paceRange = (label) =>
  ({
    '5분 이하': [0, 300],
    '5분대': [300, 360],
    '6분대': [360, 420],
    '7분 이상': [420, 9999],
  })[label]
