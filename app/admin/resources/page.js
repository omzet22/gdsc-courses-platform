'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'

export default function AdminResourcesPage() {
  const [resources, setResources] = useState([])
  const [filter, setFilter] = useState('pending')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchResources()
  }, [filter])

  const fetchResources = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/resources?status=${filter}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      setResources(data.resources || [])
    } catch (error) {
      console.error('Error fetching resources:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (resourceId, points = 50) => {
    const pointsInput = prompt('Enter points to award (default: 50):', points)
    if (pointsInput === null) return

    const pointsToAward = parseInt(pointsInput) || 50

    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/resources/${resourceId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ points: pointsToAward }),
      })

      const data = await res.json()

      if (!res.ok) {
        alert(data.error || 'Failed to approve resource')
        return
      }

      alert('Resource approved successfully!')
      fetchResources()
    } catch (error) {
      console.error('Error approving resource:', error)
      alert('An error occurred. Please try again.')
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800">Manage Resources</h1>
          <div className="flex space-x-2">
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'pending'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter('approved')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'approved'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Approved
            </button>
          </div>
        </div>

        {resources.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 text-lg">No {filter} resources</p>
          </div>
        ) : (
          <div className="space-y-4">
            {resources.map((resource) => (
              <div key={resource.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">{resource.title}</h2>
                    {resource.description && (
                      <p className="text-gray-600 mb-4">{resource.description}</p>
                    )}
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>By: {resource.user_name}</span>
                      <span>Type: {resource.type}</span>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        resource.status === 'approved' ? 'bg-green-100 text-green-700' :
                        resource.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {resource.status}
                      </span>
                    </div>
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-block text-primary-600 hover:text-primary-700 font-medium"
                    >
                      {resource.type === 'pdf' ? 'View PDF' : 'Open Link'} →
                    </a>
                  </div>
                  {resource.status === 'pending' && (
                    <button
                      onClick={() => handleApprove(resource.id)}
                      className="ml-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      Approve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}





