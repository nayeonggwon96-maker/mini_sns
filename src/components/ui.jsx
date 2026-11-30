import { NavLink, useNavigate } from 'react-router-dom'
import { IconActivity, IconBack, IconBolt, IconHome, IconSearch, IconUser } from './Icons'
import { moodEmoji } from '../lib/options'

/** 상단 헤더: 뒤로가기 + 제목 + 오른쪽 액션 */
export function Header({ title, back = false, onBack = null, right = null, transparent = false }) {
  const navigate = useNavigate()
  const goBack = onBack ?? (() => (window.history.length > 1 ? navigate(-1) : navigate('/')))
  return (
    <header className={`header ${transparent ? 'header--transparent' : ''}`}>
      <div className="header__side">
        {back && (
          <button className="icon-btn" onClick={goBack} aria-label="뒤로 가기">
            <IconBack />
          </button>
        )}
      </div>
      <h1 className="header__title">{title}</h1>
      <div className="header__side header__side--right">{right}</div>
    </header>
  )
}

const TABS = [
  { to: '/', label: '홈', Icon: IconHome, end: true },
  { to: '/explore', label: '탐색', Icon: IconSearch },
  { to: '/now', label: 'NOW', Icon: IconBolt, center: true },
  { to: '/run', label: '기록', Icon: IconActivity },
  { to: '/me', label: '마이', Icon: IconUser },
]

/** 하단 탭 네비게이션 */
export function TabBar() {
  return (
    <nav className="tabbar" aria-label="주요 메뉴">
      {TABS.map(({ to, label, Icon, end, center }) => (
        <NavLink key={to} to={to} end={end}
          className={({ isActive }) => `tabbar__item ${center ? 'tabbar__item--center' : ''} ${isActive ? 'is-active' : ''}`}>
          <span className="tabbar__icon"><Icon size={center ? 24 : 22} /></span>
          <span className="tabbar__label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

/** 화면 하단 고정 버튼 영역 (주요 버튼은 화면 하단에) */
export function BottomBar({ children }) {
  return <div className="bottombar">{children}</div>
}

const AVATAR_COLORS = ['#5B8DEF', '#7FA8F5', '#3F6FD8', '#8FB7E8', '#1B2A4A', '#6C8EBF']

export function Avatar({ user, size = 40 }) {
  const name = user?.display_name || user?.username || '?'
  const color = AVATAR_COLORS[(user?.id ?? 0) % AVATAR_COLORS.length]
  if (user?.avatar_url) {
    return <img className="avatar" src={user.avatar_url} alt="" style={{ width: size, height: size }} />
  }
  return (
    <span className="avatar avatar--initial" style={{ width: size, height: size, background: color, fontSize: size * 0.42 }}>
      {name.slice(0, 1)}
    </span>
  )
}

export function MoodTag({ label }) {
  return <span className="tag">{moodEmoji(label)} {label}</span>
}

/** 선택 칩 (단일/다중 선택) */
export function ChipGroup({ options, value, onChange, multiple = false }) {
  const isOn = (o) => (multiple ? value.includes(o) : value === o)
  const toggle = (o) => {
    if (multiple) onChange(isOn(o) ? value.filter((v) => v !== o) : [...value, o])
    else onChange(isOn(o) ? '' : o)
  }
  return (
    <div className="chips">
      {options.map((o) => {
        const label = typeof o === 'string' ? o : o.label
        return (
          <button type="button" key={label} className={`chip ${isOn(label) ? 'is-on' : ''}`} onClick={() => toggle(label)}
            aria-pressed={isOn(label)}>
            {typeof o === 'string' ? o : `${o.emoji} ${o.label}`}
          </button>
        )
      })}
    </div>
  )
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="segmented" role="tablist">
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value}
          className={`segmented__item ${value === o.value ? 'is-on' : ''}`} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Empty({ emoji = '🏃', title, desc, action }) {
  return (
    <div className="empty">
      <div className="empty__emoji">{emoji}</div>
      <p className="empty__title">{title}</p>
      {desc && <p className="empty__desc">{desc}</p>}
      {action}
    </div>
  )
}

export function Loading({ full = false }) {
  return (
    <div className={`loading ${full ? 'loading--full' : ''}`}>
      <span className="spinner" aria-label="불러오는 중" />
    </div>
  )
}

export function SectionTitle({ title, sub, action }) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {action}
    </div>
  )
}

/** 모집 인원 진행 바 */
export function CapacityBar({ current, max }) {
  const pct = Math.min(100, Math.round((current / max) * 100))
  return (
    <div className="capacity">
      <div className="capacity__bar"><span style={{ width: `${pct}%` }} /></div>
      <span className="capacity__text"><b>{current}</b>/{max}명</span>
    </div>
  )
}
