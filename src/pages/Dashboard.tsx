import SectionHeader from '../components/SectionHeader';

const cards = [
  { label: 'Headquartar', value: '12', hint: 'HQ records ready' },
  { label: 'Stockiest', value: '48', hint: 'Active stockiest' },
  { label: 'Users', value: '124', hint: 'Doctors and admins' },
  { label: 'Wallet', value: '₹8.4L', hint: 'Commission balance' },
]

function Dashboard() {
  return (
    <div>
      <SectionHeader
        eyebrow="Dashboard"
        title="Welcome to the admin portal"
        description="Use the left menu to move between master data, stockiest, users, product, scheme, and wallet screens."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm shadow-sky-100/60"
          >
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</p>
            <p className="mt-2 text-sm text-sky-600">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[1.75rem] border border-sky-100 bg-white p-6 shadow-sm shadow-sky-100/60">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-500">
            Quick guide
          </p>
          <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            <div className="rounded-2xl bg-sky-50/70 px-4 py-3">1. Verify OTP to open the portal.</div>
            <div className="rounded-2xl bg-sky-50/70 px-4 py-3">
              2. Use HQ and stockiest screens for master data.
            </div>
            <div className="rounded-2xl bg-sky-50/70 px-4 py-3">
              3. Manage users, products, schemes, and wallet data from the menu.
            </div>
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-sky-100 bg-gradient-to-br from-sky-50 to-white p-6 shadow-sm shadow-sky-100/60">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-500">
            Theme
          </p>
          <div className="mt-4 rounded-3xl border border-sky-100 bg-white p-5">
            <p className="text-base font-semibold text-slate-900">Sky blue, simple, readable</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              The portal keeps spacing open and uses white cards with soft blue accents for easy
              testing.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
