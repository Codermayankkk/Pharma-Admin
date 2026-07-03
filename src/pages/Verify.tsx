import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import type { AppDispatch, RootState } from '../../store/configStore'
import { setAccessToken } from '../../store/slices/sessionSlice'
import { verifyOtpThunk } from '../../store/slices/verifyOtp'
import Checkbox from '../components/Checkbox'

const demoPhone = '7225921126'
const otpLength = 6

function Verify() {
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const phoneNumber = window.localStorage.getItem('phoneNumber') ?? demoPhone
  const { isLoading, error } = useSelector((state: RootState) => state.verifyOtpSlice)
  const [otp, setOtp] = useState(Array.from({ length: otpLength }, () => ''))
  const [activeIndex, setActiveIndex] = useState(0)

  const otpValue = useMemo(() => otp.join(''), [otp])
  const isComplete = otpValue.length === otpLength && otp.every((digit) => digit.length === 1)

  const updateDigit = (index: number, value: string) => {
    const next = [...otp]
    next[index] = value
    setOtp(next)

    if (value && index < otpLength - 1) {
      setActiveIndex(index + 1)
    }
  }

  const handleBackspace = (index: number) => {
    if (index > 0) {
      const next = [...otp]
      next[index - 1] = ''
      setOtp(next)
      setActiveIndex(index - 1)
    }
  }

  const handleVerify = async () => {
    if (!isComplete || !phoneNumber) return

    try {
      const result = await dispatch(
        verifyOtpThunk({
          payload: {
            phone: phoneNumber,
            otp: otpValue,
          },
        }),
      ).unwrap()

      dispatch(setAccessToken(result.access_token))
      window.localStorage.setItem('accessToken', result.access_token)
      window.localStorage.setItem('tokenType', result.token_type ?? 'bearer')
      navigate('/dashboard')
    } catch {
      // Error state is already handled by the slice and toast layer.
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(186,230,253,0.75),_transparent_28%),linear-gradient(180deg,_#f8fbff_0%,_#e0f2fe_100%)] px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl items-center justify-center">
        <div className="w-full overflow-hidden rounded-[2rem] border border-sky-100 bg-white shadow-[0_20px_80px_rgba(14,165,233,0.15)]">
          <div className="grid gap-0 lg:grid-cols-[0.95fr_1.05fr]">
            <section className="flex flex-col justify-between bg-gradient-to-br from-sky-500 via-sky-400 to-cyan-400 p-8 text-white sm:p-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-50/90">
                  Verify OTP
                </p>
                <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
                  Secure OTP verification
                </h1>
                <p className="mt-4 max-w-md text-sm leading-6 text-sky-50/90 sm:text-base">
                  Enter the one-time password sent to your registered mobile number to continue
                  to the admin workspace.
                </p>
                <div className="mt-8 rounded-3xl border border-white/20 bg-white/10 p-4 backdrop-blur">
                  <p className="text-xs uppercase tracking-[0.28em] text-sky-50/80">Mobile</p>
                  <p className="mt-3 text-lg font-semibold">{demoPhone}</p>
                </div>
              </div>
            </section>

            <section className="flex items-center justify-center p-6 sm:p-8 lg:p-10">
              <div className="w-full max-w-md rounded-[1.75rem] border border-sky-100 bg-sky-50/60 p-6 sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-[0.32em] text-sky-600">
                  Verify
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                  Enter OTP to continue
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Please enter the 6 digit OTP sent to your registered mobile number.
                </p>

                <div className="mt-8">
                  <div className="grid grid-cols-6 gap-2 sm:gap-3">
                    {otp.map((digit, index) => (
                      <Checkbox
                        key={index}
                        value={digit}
                        index={index}
                        activeIndex={activeIndex}
                        onChange={updateDigit}
                        onBackspace={handleBackspace}
                        onFocusIndex={setActiveIndex}
                      />
                    ))}
                  </div>
                  <div className="mt-6 flex">
                    <button
                      type="button"
                      onClick={handleVerify}
                      disabled={!isComplete || isLoading}
                      className="w-full rounded-2xl bg-sky-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
                    >
                      {isLoading ? 'Verifying OTP...' : 'Verify OTP'}
                    </button>
                  </div>
                  {error ? <p className="mt-4 text-sm font-medium text-rose-600">{error}</p> : null}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Verify
