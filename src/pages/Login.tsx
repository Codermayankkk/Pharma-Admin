import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import type { AppDispatch, RootState } from '../../store/configStore'
import { sendOtpThunk } from '../../store/slices/sendOtp'

function Login() {
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const { isLoading, error } = useSelector((state: RootState) => state.sendOtpSlice)
  const [mobileNumber, setMobileNumber] = useState('')

  const handleSendOtp = async () => {
    const result = await dispatch(
      sendOtpThunk({
        payload: {
          phone: mobileNumber,
        },
      }),
    )

    if (sendOtpThunk.fulfilled.match(result)) {
      window.localStorage.setItem('phoneNumber', mobileNumber)
      navigate('/verify')
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(186,230,253,0.75),_transparent_28%),linear-gradient(180deg,_#f8fbff_0%,_#e0f2fe_100%)] px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-sky-100 bg-white shadow-[0_20px_80px_rgba(14,165,233,0.15)] lg:grid-cols-[1.05fr_0.95fr]">
          <section className="flex flex-col justify-between bg-gradient-to-br from-sky-500 via-sky-400 to-cyan-400 p-8 text-white sm:p-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-50/90">
                Pharma Admin
              </p>
              <h1 className="mt-4 max-w-md text-3xl font-semibold tracking-tight sm:text-5xl">
                Access the doctor admin portal
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-6 text-sky-50/90 sm:text-base">
                Use your registered mobile number to receive a secure OTP and continue to the
                admin workspace.
              </p>
            </div>
          </section>

          <section className="flex items-center justify-center p-6 sm:p-8 lg:p-10">
            <div className="w-full max-w-md">
              <div className="rounded-[1.75rem] border border-sky-100 bg-sky-50/60 p-6 sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-[0.32em] text-sky-600">
                  Login
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                  Continue with mobile number
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Enter the registered admin number to receive OTP verification and access the
                  portal securely.
                </p>

                <form className="mt-8 space-y-5">
                  <label className="block text-sm font-medium text-slate-700">
                    Mobile number
                    <div className="mt-2 flex items-center overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm transition focus-within:border-sky-400 focus-within:ring-4 focus-within:ring-sky-100">
                      <span className="border-r border-sky-100 bg-sky-50 px-4 py-3 text-sm font-medium text-sky-700">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={mobileNumber}
                        onChange={(event) => setMobileNumber(event.target.value)}
                        placeholder="Enter mobile number"
                        className="w-full bg-transparent px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                      />
                    </div>
                  </label>

                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isLoading}
                    className="block w-full rounded-2xl bg-sky-600 px-5 py-3.5 text-center text-sm font-semibold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
                  >
                    {isLoading ? 'Sending OTP...' : 'Send OTP'}
                  </button>

                  {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}

                  <div className="rounded-2xl border border-sky-100 bg-white px-4 py-3 text-sm text-slate-600">
                    Secure access is required to manage HQ, stockiest, users, products, schemes,
                    and wallet data.
                  </div>
                </form>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default Login
