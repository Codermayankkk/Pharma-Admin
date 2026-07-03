import { useEffect } from 'react'
import { FaSignOutAlt, FaUserCircle } from 'react-icons/fa'
import { useDispatch, useSelector } from 'react-redux'
import { Outlet, useNavigate } from 'react-router-dom'
import type { AppDispatch, RootState } from '../../store/configStore'
import Menubar from './Menubar'
import { clearSession, logoutUser } from '../../store/slices/sessionSlice'

function DashboardLayout() {
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const accessToken = useSelector((state: RootState) => state.sessionSlice.accessToken)

  useEffect(() => {
    if (!accessToken) {
      navigate('/login', { replace: true })
    }
  }, [accessToken, navigate])

  if (!accessToken) {
    return null
  }

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap()
    } catch {
      // We still clear local session below so the user is logged out even if the API fails.
    } finally {
      dispatch(clearSession())
      window.localStorage.removeItem('accessToken')
      window.localStorage.removeItem('tokenType')
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(186,230,253,0.55),_transparent_26%),linear-gradient(180deg,_#f8fbff_0%,_#eff8ff_100%)] text-slate-900">
      <div className="flex min-h-screen w-full flex-col lg:flex-row">
        <div className="lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:shrink-0">
          <Menubar />
        </div>
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-0">
          <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 bg-white/80 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-500">
                Doctor application portal
              </p>
              <p className="mt-1 text-sm text-slate-600">Admin workspace</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                className="flex items-center gap-3 rounded-2xl border border-sky-100 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-sky-50"
              >
                <FaUserCircle className="text-lg text-sky-600" />
                Admin
              </button>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-700 shadow-sm transition hover:bg-sky-100"
              >
                <FaSignOutAlt />
                Logout
              </button>
            </div>
          </header>

          <div className="px-0 py-5 sm:py-6 lg:px-0 lg:py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
