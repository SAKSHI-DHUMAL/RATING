import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import Login from './pages/Login'
import Signup from './pages/Signup'
import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import AdminStores from './pages/AdminStores'
import AdminCreateUser from './pages/AdminCreateUser'
import AdminCreateStore from './pages/AdminCreateStore'
import AdminUserDetails from './pages/AdminUserDetails'
import UserStores from './pages/UserStores'
import UserChangePassword from './pages/UserChangePassword'
import StoreOwnerDashboard from './pages/StoreOwnerDashboard'
import StoreOwnerChangePassword from './pages/StoreOwnerChangePassword'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute allowedRoles={['system_administrator']}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute allowedRoles={['system_administrator']}>
                <AdminUsers />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users/create"
            element={
              <PrivateRoute allowedRoles={['system_administrator']}>
                <AdminCreateUser />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users/:id"
            element={
              <PrivateRoute allowedRoles={['system_administrator']}>
                <AdminUserDetails />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/stores"
            element={
              <PrivateRoute allowedRoles={['system_administrator']}>
                <AdminStores />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/stores/create"
            element={
              <PrivateRoute allowedRoles={['system_administrator']}>
                <AdminCreateStore />
              </PrivateRoute>
            }
          />

          {/* Normal User Routes */}
          <Route
            path="/user/stores"
            element={
              <PrivateRoute allowedRoles={['normal_user']}>
                <UserStores />
              </PrivateRoute>
            }
          />
          <Route
            path="/user/change-password"
            element={
              <PrivateRoute allowedRoles={['normal_user']}>
                <UserChangePassword />
              </PrivateRoute>
            }
          />

          {/* Store Owner Routes */}
          <Route
            path="/store-owner/dashboard"
            element={
              <PrivateRoute allowedRoles={['store_owner']}>
                <StoreOwnerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/store-owner/change-password"
            element={
              <PrivateRoute allowedRoles={['store_owner']}>
                <StoreOwnerChangePassword />
              </PrivateRoute>
            }
          />

          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
