import SectionHeader from '../components/SectionHeader'

function Profile() {
  return (
    <div>
      <SectionHeader
        eyebrow="Settings"
        title="Profile settings"
        description="Manage the admin profile details from the profile dropdown."
      />

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-sm shadow-sky-100/60">
          <h2 className="text-lg font-semibold text-slate-900">Profile</h2>
          <div className="mt-5 grid gap-4">
            <input
              className="rounded-2xl border border-sky-200 px-4 py-3 outline-none focus:border-sky-400"
              placeholder="Name"
              defaultValue="Admin User"
            />
            <input
              className="rounded-2xl border border-sky-200 px-4 py-3 outline-none focus:border-sky-400"
              placeholder="Mobile number"
              defaultValue="7225921126"
            />
            <input
              className="rounded-2xl border border-sky-200 px-4 py-3 outline-none focus:border-sky-400"
              placeholder="Email"
              defaultValue="admin@example.com"
            />
            <button className="rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-700">
              Save profile
            </button>
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-sm shadow-sky-100/60">
          <h2 className="text-lg font-semibold text-slate-900">Security</h2>
          <div className="mt-5 space-y-3">
            <div className="rounded-2xl bg-sky-50/70 px-4 py-3 text-sm text-slate-700">
              OTP login enabled
            </div>
            <div className="rounded-2xl bg-sky-50/70 px-4 py-3 text-sm text-slate-700">
              Profile settings can be extended later
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Profile
