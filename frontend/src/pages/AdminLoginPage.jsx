import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminLogin } from '../services/api'
import '../styles/pages/admin-login.less'

function AdminLoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      const { token } = await adminLogin(username, password)
      localStorage.setItem('adminToken', token)
      navigate('/admin/bookings')
    } catch {
      setError('Invalid username or password.')
    }
  }

  return (
    <div className="page admin-login-page">
      <h1>Staff Login</h1>
      <form onSubmit={handleSubmit} className="admin-login-form">
        <label>
          Username
          <input required value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label>
          Password
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="button">
          Log In
        </button>
      </form>
    </div>
  )
}

export default AdminLoginPage
