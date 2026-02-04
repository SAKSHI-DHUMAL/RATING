import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../config/axios'
import Layout from '../components/Layout'

const AdminUserDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUser()
  }, [id])

  const fetchUser = async () => {
    try {
      const response = await api.get(`/api/admin/users/${id}`)
      setUser(response.data.user)
    } catch (error) {
      console.error('Error fetching user:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRoleDisplayName = (role) => {
    const roleMap = {
      system_administrator: 'System Administrator',
      normal_user: 'Normal User',
      store_owner: 'Store Owner',
    }
    return roleMap[role] || role
  }

  const renderStars = (rating) => {
    if (!rating || rating === 0) return <span className="text-gray-400">No rating</span>
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)

    return (
      <div className="flex items-center">
        {[...Array(fullStars)].map((_, i) => (
          <span key={i} className="text-yellow-400 text-xl">★</span>
        ))}
        {hasHalfStar && <span className="text-yellow-400 text-xl">☆</span>}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={i} className="text-gray-300 text-xl">★</span>
        ))}
        <span className="ml-2 text-sm text-gray-600">({rating.toFixed(1)})</span>
      </div>
    )
  }

  if (loading) {
    return (
      <Layout title="User Details">
        <div className="text-center">Loading...</div>
      </Layout>
    )
  }

  if (!user) {
    return (
      <Layout title="User Details">
        <div className="text-center text-red-600">User not found</div>
      </Layout>
    )
  }

  return (
    <Layout title="User Details">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">User Details</h2>
            <button
              onClick={() => navigate('/admin/users')}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
            >
              Back to Users
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <p className="mt-1 text-sm text-gray-900">{user.name}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 text-sm text-gray-900">{user.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <p className="mt-1 text-sm text-gray-900">{user.address || '-'}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Role</label>
              <p className="mt-1 text-sm text-gray-900">{getRoleDisplayName(user.role)}</p>
            </div>

            {user.role === 'store_owner' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Store Rating
                </label>
                <div className="mt-1">{renderStars(user.rating)}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default AdminUserDetails
