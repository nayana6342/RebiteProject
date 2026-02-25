import { Route, Routes } from 'react-router-dom'
import './App.css'
import Home from './components/Home'
import Signup from './components/Signup'
import Login from './components/Login'
import AdminDashboard from './components/AdminDashboard'
import Approveusers from './components/Approveusers'
import DonorDashboard from './components/DonorDashboard'
import NgoDashboard from './components/NgoDashboard'
import DonateFoodPage from './components/DonateFoodPage'
import ManageUsersPage from './components/ManageUsersPage'
import AdminDonations from './components/AdminDonations'
import FoodApprovals from './components/FoodApprovals'
import AssignNgoPage from './components/AssignNgoPage'
import SystemReportsPage from './components/SystemReportsPage'
import DonorDonationsPage from './components/DonorDonationsPage'
import AdminProfilePage from './components/AdminProfilePage'
import AssignedPickupsPage from './components/AssignedPickupsPage'
import TrackPickupPage from './components/TrackPickupPage'
import DonorImpactPage from './components/DonorImpactPage'
import CollectionReportPage from './components/CollectionReportPage'
import DistributionUpdatesPage from './components/DistributionUpdatesPage'
import NgoProfilePage from './components/NgoProfilePage'
import AvailableDonationsPage from './components/AvailableDonationsPage'
import DonorProfilePage from './components/DonorProfilePage'
import AdminContentManagement from './components/AdminContentManagement'
import AdminFeedbackPage from './components/AdminFeedbackPage'

function App() {

  return (
    <div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/approve-users" element={<Approveusers />} />
        <Route path="/food-approvals" element={<FoodApprovals />} />
        <Route path="/assign-ngos" element={<AssignNgoPage />} />
        <Route path="/manage-users" element={<ManageUsersPage />} />
        <Route path="/admin-donations" element={<AdminDonations />} />
        <Route path="/donor-dashboard" element={<DonorDashboard />} />
        <Route path="/donor-dashboard/impact" element={<DonorImpactPage />} />
        <Route path="/donor-donations" element={<DonorDonationsPage />} />
        <Route path="/track-pickup" element={<TrackPickupPage />} />
        <Route path="/donate-food" element={<DonateFoodPage />} />
        <Route path="/ngo-dashboard" element={<NgoDashboard />} />
        <Route path="/available-donations" element={<AvailableDonationsPage />} />
        <Route path="/assigned-pickups" element={<AssignedPickupsPage />} />
        <Route path="/collection-reports" element={<CollectionReportPage />} />
        <Route path="/distribution-updates" element={<DistributionUpdatesPage />} />
        <Route path="/ngo-profile" element={<NgoProfilePage />} />
        <Route path="/donor-profile" element={<DonorProfilePage />} />
        <Route path="/admin/profile" element={<AdminProfilePage />} />
        <Route path="/system-reports" element={<SystemReportsPage />} />
        <Route path="/admin-content" element={<AdminContentManagement />} />
        <Route path="/admin/feedback" element={<AdminFeedbackPage />} />
      </Routes>
    </div>
  )
}

export default App
