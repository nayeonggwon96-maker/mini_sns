import { Link } from 'react-router-dom'
import { Avatar, CapacityBar, MoodTag } from './ui'
import { IconClock, IconComment, IconHeart, IconPin, IconUsers } from './Icons'
import { countOf } from '../lib/supabase'
import { dday, fmtDate, fmtKm, fmtPace, timeAgo } from '../lib/format'
import { sized } from '../lib/unsplash'

export function MeetupCard({ m, compact = false }) {
  const joined = countOf(m.participants)
  const full = joined >= m.capacity
  return (
    <Link to={`/meetups/${m.id}`} className={`card meetup-card ${compact ? 'meetup-card--compact' : ''}`}>
      <div className="meetup-card__top">
        <span className={`badge ${m.type === 'now' ? 'badge--now' : 'badge--crew'}`}>
          {m.type === 'now' ? '⚡ PACE NOW' : `👟 ${m.crew?.name ?? '크루 정기런'}`}
        </span>
        <span className={`dday ${full ? 'dday--full' : ''}`}>{full ? '마감' : dday(m.meet_at)}</span>
      </div>
      <h3 className="meetup-card__title">{m.title}</h3>
      <ul className="meta">
        <li><IconClock size={15} />{fmtDate(m.meet_at)}</li>
        <li><IconPin size={15} />{m.place}</li>
      </ul>
      <div className="stat-row">
        <span><small>거리</small>{fmtKm(m.distance_km)}</span>
        <span><small>페이스</small>{fmtPace(m.pace_sec)}</span>
        <span><small>모집</small>{m.capacity}명</span>
      </div>
      {!compact && m.moods?.length > 0 && (
        <div className="tags">{m.moods.map((t) => <MoodTag key={t} label={t} />)}</div>
      )}
      <CapacityBar current={joined} max={m.capacity} />
    </Link>
  )
}

export function CrewCard({ c, horizontal = false }) {
  const members = countOf(c.members)
  return (
    <Link to={`/crews/${c.id}`} className={`card crew-card ${horizontal ? 'crew-card--h' : ''}`}>
      <div className="crew-card__img" style={{ backgroundImage: `url(${sized(c.image_url, 600)})` }}>
        <span className="crew-card__region"><IconPin size={13} />{c.region.replace('서울 ', '')}</span>
      </div>
      <div className="crew-card__body">
        <h3>{c.name}</h3>
        <p className="crew-card__schedule">{c.schedule}</p>
        <div className="crew-card__foot">
          <span><IconUsers size={14} /> {members}/{c.max_members}명</span>
          {c.pace && <span>· {c.pace}</span>}
        </div>
        {c.moods?.length > 0 && <div className="tags">{c.moods.slice(0, 2).map((t) => <MoodTag key={t} label={t} />)}</div>}
      </div>
    </Link>
  )
}

export function PostCard({ p }) {
  return (
    <Link to={`/posts/${p.id}`} className="card post-card">
      <div className="post-card__head">
        <Avatar user={p.user} size={34} />
        <div>
          <b>{p.user?.display_name}</b>
          <small>@{p.user?.username} · {timeAgo(p.created_at)}</small>
        </div>
      </div>
      {p.image_url && <img className="post-card__img" src={sized(p.image_url, 800)} alt="러닝 후기 이미지" loading="lazy" />}
      <p className="post-card__caption">{p.caption}</p>
      <div className="post-card__foot">
        <span><IconHeart size={17} /> {p.likes_count}</span>
        <span><IconComment size={17} /> {countOf(p.comments)}</span>
      </div>
    </Link>
  )
}
