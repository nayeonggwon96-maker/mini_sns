export const REGIONS = [
  '서울 마포구', '서울 성동구', '서울 송파구', '서울 영등포구', '서울 서초구', '서울 광진구',
  '서울 강남구', '서울 용산구', '서울 종로구', '서울 강서구', '경기 성남시', '경기 고양시', '기타 지역',
]

export const EXPERIENCES = ['입문', '1년 미만', '1~3년', '3년 이상']
export const DISTANCES = ['3~5km', '5~10km', '10km 이상']
export const PACES = ['5분 이하', '5분대', '6분대', '7분 이상']

// 모임 분위기 - 내성적인 사용자를 위한 옵션을 앞쪽에 배치
export const MOODS = [
  { label: '조용한', emoji: '🤫', desc: '대화 없이 각자 달려요' },
  { label: '소규모', emoji: '👥', desc: '2~6명 정도로 가볍게' },
  { label: '초보 환영', emoji: '🌱', desc: '천천히, 걷뛰도 OK' },
  { label: '수다 러닝', emoji: '💬', desc: '이야기 나누며 즐겁게' },
  { label: '기록 중심', emoji: '⏱️', desc: '페이스·훈련에 집중' },
]
export const moodEmoji = (label) => MOODS.find((m) => m.label === label)?.emoji ?? '🏃'

export const GOALS = ['꾸준히 달리기 습관 만들기', '첫 5km 완주', '10km 완주', '하프 마라톤 완주', '풀 마라톤 도전', '기록 단축']
