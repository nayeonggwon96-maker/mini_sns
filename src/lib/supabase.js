import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  console.error('VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY 환경변수가 필요합니다.')
}

// HashRouter와 충돌하지 않도록 OAuth는 PKCE(?code=) 방식을 사용
export const supabase = createClient(url, key, {
  auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
})

// 이메일은 다른 사람에게 공개되지 않으므로 select('*') 대신 공개 컬럼만 조회
export const PROFILE_COLS =
  'id, auth_id, username, display_name, bio, avatar_url, run_experience, preferred_distance, preferred_pace, region, moods, goal, created_at'

export const USER_MINI = 'id, username, display_name, avatar_url'

export const MEETUP_SELECT = `*, host:pace_users!host_id(${USER_MINI}), crew:pace_crews(id, name), participants:pace_meetup_participants(count)`

export const CREW_SELECT = `*, owner:pace_users!owner_id(${USER_MINI}), members:pace_crew_members(count)`

export const POST_SELECT = `*, user:pace_users(${USER_MINI}), comments:pace_comments(count)`

export const countOf = (rel) => (Array.isArray(rel) && rel[0] ? rel[0].count : 0)

// Supabase 오류 메시지를 사용자 친화적으로
export function friendlyError(error) {
  const msg = error?.message || String(error)
  if (msg.includes('Invalid login credentials')) return '이메일 또는 비밀번호가 맞지 않아요.'
  if (msg.includes('Email not confirmed')) return '이메일 인증을 먼저 완료해주세요. 받은 메일함을 확인해보세요.'
  if (msg.includes('User already registered')) return '이미 가입된 이메일이에요. 로그인해주세요.'
  if (msg.includes('Password should be')) return '비밀번호는 6자 이상이어야 해요.'
  if (msg.includes('provider is not enabled')) return '이 SNS 로그인은 아직 준비 중이에요. 이메일로 시작해주세요.'
  if (msg.includes('pace_users_username_key')) return '이미 사용 중인 아이디예요.'
  if (msg.includes('pace_users_username_check')) return '아이디는 영문 소문자·숫자·_ · . 3~20자로 입력해주세요.'
  if (msg.includes('rate limit')) return '요청이 너무 많아요. 잠시 후 다시 시도해주세요.'
  return msg
}
