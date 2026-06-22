
import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import './index.css'

const Register = () => {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const navigate = useNavigate()

  const onSubmitForm = async event => {
    event.preventDefault()

    const userDetails = {
      name,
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

    const response = await fetch(
      'http://localhost:3000/register/',
      options,
    )

    if (response.ok) {
      navigate('/login')
    } else {
      const error = await response.text()
      setErrorMsg(error)
    }
  }

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={onSubmitForm}>
        <h1>Register</h1>

        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={event => setName(event.target.value)}
        />

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={event => setUsername(event.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={event => setPassword(event.target.value)}
        />

        <button type="submit">
          Register
        </button>

        {errorMsg !== '' && (
          <p className="error-message">
            {errorMsg}
          </p>
        )}
      </form>
    </div>
  )
}

export default Register
