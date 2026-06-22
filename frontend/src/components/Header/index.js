
import Cookies from 'js-cookie'
import {useNavigate} from 'react-router-dom'
import './index.css'

const Header = () => {
  const navigate = useNavigate()

  const username = Cookies.get('username')

  const logout = () => {
    Cookies.remove('jwt_token')
    Cookies.remove('username')

    navigate('/login')
  }

  return (
    <nav className="header">
      <div>
        <h1 className="logo">AI Trip Planner</h1>
      </div>

      <div className="header-right">
        <p className="username">
          Welcome, {username}
        </p>

        <button
          className="logout-btn"
          type="button"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </nav>
  )
}

export default Header
