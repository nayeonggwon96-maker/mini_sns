import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './lib/auth'
import { Loading, TabBar } from './components/ui'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Home from './pages/Home'
import Explore from './pages/Explore'
import PaceNow from './pages/PaceNow'
import Run from './pages/Run'
import MyPage from './pages/MyPage'
import CrewDetail from './pages/CrewDetail'
import CrewCreate from './pages/CrewCreate'
import MeetupDetail from './pages/MeetupDetail'
import MeetupCreate from './pages/MeetupCreate'
import PostCreate from './pages/PostCreate'
import PostDetail from './pages/PostDetail'

/** 로그인했지만 프로필을 아직 만들지 않았다면 온보딩으로 */
function Gate() {
  const { loading, session, profile } = useAuth()
  const { pathname } = useLocation()
  if (loading) return <Loading full />
  if (session && !profile && pathname !== '/onboarding') return <Navigate to="/onboarding" replace />
  return <Outlet />
}

/** 로그인 필요 페이지 */
function RequireAuth() {
  const { profile } = useAuth()
  const location = useLocation()
  if (!profile) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

/** 하단 탭바가 있는 메인 화면 */
function TabLayout() {
  return (
    <>
      <main className="page page--tabbed"><Outlet /></main>
      <TabBar />
    </>
  )
}

export default function App() {
  return (
    <div className="app">
      <Routes>
        <Route element={<Gate />}>
          <Route path="/login" element={<Login />} />
          <Route path="/onboarding" element={<Onboarding />} />

          {/* 둘러보기는 로그인 없이 가능 */}
          <Route element={<TabLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/now" element={<PaceNow />} />
            <Route element={<RequireAuth />}>
              <Route path="/run" element={<Run />} />
              <Route path="/me" element={<MyPage />} />
            </Route>
          </Route>

          <Route path="/crews/:id" element={<CrewDetail />} />
          <Route path="/meetups/:id" element={<MeetupDetail />} />
          <Route path="/posts/:id" element={<PostDetail />} />

          <Route element={<RequireAuth />}>
            <Route path="/crews/new" element={<CrewCreate />} />
            <Route path="/meetups/new" element={<MeetupCreate />} />
            <Route path="/posts/new" element={<PostCreate />} />
            <Route path="/me/edit" element={<Onboarding edit />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <div className="rotate-notice">📱 PACE는 세로 모드에서 이용해주세요</div>
    </div>
  )
}
