import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../config/axios'
import Layout from '../components/Layout'

const UserStores = () => {
  const navigate = useNavigate()
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState('asc')
  const [ratings, setRatings] = useState({})

  useEffect(() => {
    fetchStores()
  }, [search, sortBy, sortOrder])

  const fetchStores = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (search) {
        params.append('search', search)
      }
      params.append('sortBy', sortBy)
      params.append('sortOrder', sortOrder)

      const response = await api.get(`/api/stores?${params.toString()}`)
      setStores(response.data.stores)

      // Fetch ratings for each store
      const ratingPromises = response.data.stores.map((store) =>
        api.get(`/api/ratings/${store.id}`).catch(() => ({ data: { rating: null } }))
      )
      const ratingResponses = await Promise.all(ratingPromises)
      const ratingMap = {}
      response.data.stores.forEach((store, index) => {
        ratingMap[store.id] = ratingResponses[index].data.rating
      })
      setRatings(ratingMap)
    } catch (error) {
      console.error('Error fetching stores:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRatingSubmit = async (storeId, rating) => {
    try {
      await api.post(`/api/ratings/${storeId}`, { rating })
      setRatings((prev) => ({ ...prev, [storeId]: rating }))
      await fetchStores() // Refresh to update overall rating
    } catch (error) {
      console.error('Error submitting rating:', error)
      alert('Failed to submit rating')
    }
  }

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('asc')
    }
  }

  const renderStars = (rating, interactive = false, storeId = null) => {
    const handleStarClick = (value) => {
      if (interactive && storeId) {
        handleRatingSubmit(storeId, value)
      }
    }

    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => handleStarClick(value)}
            disabled={!interactive}
            className={`${
              interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'
            } text-2xl ${
              value <= rating ? 'text-yellow-400' : 'text-gray-300'
            } transition-transform`}
          >
            ★
          </button>
        ))}
        {!interactive && rating > 0 && (
          <span className="ml-2 text-sm text-gray-600">({rating.toFixed(1)})</span>
        )}
      </div>
    )
  }

  return (
    <Layout title="Stores">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">All Stores</h2>
          <button
            onClick={() => navigate('/user/change-password')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Change Password
          </button>
        </div>

        {/* Search */}
        <div className="bg-white shadow rounded-lg p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Search by Name or Address
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="Search stores..."
              />
            </div>
          </div>
        </div>

        {/* Stores List */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : stores.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No stores found</div>
          ) : (
            <div className="divide-y divide-gray-200">
              {stores.map((store) => (
                <div key={store.id} className="p-6 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {store.name}
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">{store.email}</p>
                      <p className="mt-1 text-sm text-gray-500">{store.address || '-'}</p>
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700">
                          Overall Rating:
                        </p>
                        {renderStars(store.overall_rating)}
                      </div>
                      {ratings[store.id] && (
                        <div className="mt-2">
                          <p className="text-sm font-medium text-gray-700">
                            Your Rating:
                          </p>
                          {renderStars(ratings[store.id])}
                        </div>
                      )}
                    </div>
                    <div className="ml-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">
                          {ratings[store.id] ? 'Modify Your Rating:' : 'Submit Rating:'}
                        </p>
                        {renderStars(ratings[store.id] || 0, true, store.id)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}

export default UserStores
