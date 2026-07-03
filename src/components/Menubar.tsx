import {
  FaBoxOpen,
  FaBoxes,
  FaDoorOpen,
  FaFileInvoice,
  FaHome,
  FaUpload,
  FaUsers,
  FaWallet,
  FaWarehouse,
} from 'react-icons/fa'
import { Link, NavLink } from 'react-router-dom'

const items = [
  { to: '/dashboard/headquartar', label: 'Headquartar(HQ)', icon: FaHome },
  { to: '/dashboard/stockiest', label: 'Stockiest', icon: FaWarehouse },
  { to: '/dashboard/users', label: 'Users', icon: FaUsers },
  { to: '/dashboard/product', label: 'Product', icon: FaBoxOpen },
  { to: '/dashboard/scheme', label: 'Scheme', icon: FaFileInvoice },
  { to: '/dashboard/wallet', label: 'Wallet', icon: FaWallet },
  { to: '/dashboard/primary-supply', label: 'Primary Supply', icon: FaUpload },
  { to: '/dashboard/secondary-supply', label: 'Secondary Supply', icon: FaUpload },
  { to: '/dashboard/inventory', label: 'Inventory', icon: FaBoxes },
]

function Menubar() {
  return (
    <aside className="flex h-full w-full flex-col border-r border-sky-100 bg-white/90 backdrop-blur-xl lg:w-72">
      <div className="border-b border-sky-100 px-5 py-5">
        <Link to="/dashboard" className="inline-flex items-center gap-3 rounded-2xl bg-sky-50 px-4 py-3 transition hover:bg-sky-100">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-sm">
            <FaDoorOpen />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-500">
              Pharma Admin
            </p>
            <p className="mt-1 text-sm text-slate-600">Doctor application portal</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-2 px-4 py-5">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                  isActive
                    ? 'bg-sky-100 text-sky-700 shadow-sm'
                    : 'text-slate-600 hover:bg-sky-50 hover:text-slate-900',
                ].join(' ')
              }
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm ring-1 ring-sky-100">
                <Icon />
              </span>
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}

export default Menubar
