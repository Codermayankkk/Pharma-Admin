import { Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Verify from './pages/Verify'
import DashboardLayout from './components/DashboardLayout'
import Headquartar from './pages/Headquartar/Headquartar'
import Stockiest from './pages/Stockiest/Stockiest'
import Users from './pages/Users/Users'
import Product from './pages/Product/Product'
import Profile from './pages/Profile'
import Scheme from './pages/Scheme/Scheme'
import Mapping from './pages/Mapping/Mapping'
import Wallet from './pages/Wallet/Wallet'
import PrimarySupply from './pages/PrimarySupply'
import SecondarySupply from './pages/SecondarySupply'
import Inventory from './pages/Inventory'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/verify" element={<Verify />} />
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/headquartar" element={<Headquartar />} />
        <Route path="/dashboard/stockiest" element={<Stockiest />} />
        <Route path="/dashboard/users" element={<Users />} />
        <Route path="/dashboard/product" element={<Product />} />
        <Route path="/dashboard/scheme" element={<Scheme />} />
        <Route path="/dashboard/mapping" element={<Mapping />} />
        <Route path="/dashboard/wallet" element={<Wallet />} />
        <Route path="/dashboard/primary-supply" element={<PrimarySupply />} />
        <Route path="/dashboard/secondary-supply" element={<SecondarySupply />} />
        <Route path="/dashboard/inventory" element={<Inventory />} />
        <Route path="/dashboard/profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
