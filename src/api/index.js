const BASE_URL = '/api'

const getToken = () => localStorage.getItem('auth_token')

const request = async (url, options = {}) => {
  const isFormData = options.body instanceof FormData
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...options.headers
  }

  const token = getToken()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers
  })

  let data = null
  
  try {
    const text = await response.text()
    data = text ? JSON.parse(text) : {}
  } catch (parseError) {
    console.warn('Failed to parse response as JSON:', parseError)
    data = { success: false, message: 'Invalid response from server' }
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`)
  }

  return data || { success: true, data: null }
}

const api = {
  get: (url) => request(url, { method: 'GET' }),

  post: (url, body) => request(url, {
    method: 'POST',
    body: JSON.stringify(body)
  }),

  put: (url, body) => request(url, {
    method: 'PUT',
    body: JSON.stringify(body)
  }),

  postForm: (url, formData) => request(url, {
    method: 'POST',
    body: formData
  }),

  delete: (url) => request(url, { method: 'DELETE' })
}

export default api
