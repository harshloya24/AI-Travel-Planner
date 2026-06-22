
import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import Cookies from 'js-cookie'
import './index.css'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const navigate = useNavigate()

  const onSubmitForm = async event => {
    event.preventDefault()

    const userDetails = {
      username,
      password,
    }

    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userDetails),
    }

    const response = await fetch('http://localhost:3000/login/', options)

    if (response.ok) {
      const data = await response.json()

      Cookies.set('jwt_token', data.jwtToken, {
        expires: 30,
      })

      navigate('/')
    } else {
      const error = await response.text()
      setErrorMsg(error)
    }
  }

  return (
    <div className="login-bg">
      <form className="login-card" onSubmit={onSubmitForm}>
        <h1 className="logo">AI Trip Planner</h1>

        <p className="subtitle">
          Plan your perfect journey with AI
        </p>

        <input
          className="input"
          type="text"
          placeholder="Username"
          value={username}
          onChange={event => setUsername(event.target.value)}
        />

        <input
          className="input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={event => setPassword(event.target.value)}
        />

        <button className="login-btn" type="submit">
          Login
        </button>

        {errorMsg !== '' && (
          <p className="error-msg">{errorMsg}</p>
        )}

        <p className="bottom-text">
          New user?
          <button
            type="button"
            className="link-btn"
            onClick={() => navigate('/register')}
          >
            Register
          </button>
        </p>
      </form>
    </div>
  )
}

export default Login
