import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '../config/axios'
import Layout from '../components/Layout'
import { createStoreSchema } from '../utils/validations'

const AdminCreateStore = () => {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [storeOwners, setStoreOwners] = useState([])

  useEffect(() => {
    fetchStoreOwners()
  }, [])

  const fetchStoreOwners = async () => {
    try {
      const response = await api.get('/api/admin/users?role=store_owner')
      setStoreOwners(response.data.users)
    } catch (error) {
      console.error('Error fetching store owners:', error)
    }
  }

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createStoreSchema),
  })

  const onSubmit = async (data) => {
    setError('')
    setSuccess('')
    
    console.log('Form data received:', data)
    
    try {
      // Transform the data - handle empty strings and convert owner_id
      const payload = {
        name: data.name.trim(),
        email: data.email.trim(),
        address: data.address && data.address.trim() ? data.address.trim() : undefined,
      }
      
      // Handle owner_id - convert empty string to undefined, string to number
      if (data.owner_id && data.owner_id !== '') {
        const ownerId = typeof data.owner_id === 'string' ? parseInt(data.owner_id, 10) : data.owner_id
        if (!isNaN(ownerId) && ownerId > 0) {
          payload.owner_id = ownerId
        }
      }
      
      console.log('Payload being sent:', payload)
      
      await api.post('/api/admin/stores', payload)
      setSuccess('Store created successfully!')
      setTimeout(() => {
        navigate('/admin/stores')
      }, 1500)
    } catch (err) {
      console.error('Error creating store:', err)
      console.error('Error response:', err.response?.data)
      
      const errorMessage = err.response?.data?.error || 'Failed to create store'
      const validationDetails = err.response?.data?.details
      
      if (validationDetails && Array.isArray(validationDetails)) {
        const validationErrors = validationDetails
          .map((err) => `${err.field}: ${err.message}`)
          .join(', ')
        setError(`Validation failed: ${validationErrors}`)
      } else {
        setError(errorMessage)
      }
    }
  }

  return (
    <Layout title="Create New Store">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Store</h2>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-4">
              <div className="text-sm text-red-800 font-medium">{error}</div>
            </div>
          )}
          
          {/* Display form validation errors */}
          {Object.keys(errors).length > 0 && (
            <div className="mb-4 rounded-md bg-yellow-50 p-4">
              <div className="text-sm text-yellow-800 font-medium">Please fix the following errors:</div>
              <ul className="mt-2 list-disc list-inside text-sm text-yellow-700">
                {Object.entries(errors).map(([field, error]) => (
                  <li key={field}>{field}: {error?.message || 'Invalid value'}</li>
                ))}
              </ul>
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-md bg-green-50 p-4">
              <div className="text-sm text-green-800">{success}</div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Store Name
              </label>
              <input
                {...register('name')}
                type="text"
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="Enter store name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                {...register('email')}
                type="email"
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="Enter store email"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Address
              </label>
              <textarea
                {...register('address')}
                rows={3}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="Enter store address"
              />
              {errors.address && (
                <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Store Owner
              </label>
              <select
                {...register('owner_id')}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="">No Owner</option>
                {storeOwners.map((owner) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.name} ({owner.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Creating...' : 'Create Store'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/stores')}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}

export default AdminCreateStore
