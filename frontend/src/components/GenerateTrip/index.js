
import {useState} from 'react'
import Cookies from 'js-cookie'
import {useNavigate} from 'react-router-dom'

import Header from '../Header'

import './index.css'

const GenerateTrip = () => {
  const [destination, setDestination] = useState('')
  const [days, setDays] = useState('')
  const [budgetType, setBudgetType] = useState('')
  const [interests, setInterests] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const navigate = useNavigate()

  const onSubmitForm = async event => {
    event.preventDefault()

    const jwtToken = Cookies.get('jwt_token')

    const tripDetails = {
      destination,
      days: parseInt(days),
      budgetType,
      interests: interests.split(','),
    }

    const options = {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tripDetails),
    }

    const response = await fetch(
      'http://localhost:3000/generate-trip/',
      options,
    )

    if (response.ok) {
      const data = await response.json()

      navigate(`/trips/${data.tripId}`)
    } else {
      const error = await response.text()

      setErrorMsg(error)
    }
  }

  return (
    <div className="generate-trip-bg">
      <Header />

      <div className="generate-trip-card">
        <h1 className="generate-trip-heading">
          Plan Your Next Adventure
        </h1>

        <p className="generate-trip-description">
          Let AI create your perfect itinerary.
        </p>

        <form className="generate-trip-form" onSubmit={onSubmitForm}>
          <label className="label">
            Destination
          </label>

          <input
            className="input"
            type="text"
            placeholder="Tokyo"
            value={destination}
            onChange={event => setDestination(event.target.value)}
          />

          <label className="label">
            Number of Days
          </label>

          <input
            className="input"
            type="number"
            placeholder="3"
            value={days}
            onChange={event => setDays(event.target.value)}
          />

          <label className="label">
            Budget Type
          </label>

          <input
            className="input"
            type="text"
            placeholder="Low / Medium / High"
            value={budgetType}
            onChange={event => setBudgetType(event.target.value)}
          />

          <label className="label">
            Interests
          </label>

          <input
            className="input"
            type="text"
            placeholder="Food,Culture,Adventure"
            value={interests}
            onChange={event => setInterests(event.target.value)}
          />

          <button className="generate-button" type="submit">
            Generate Trip
          </button>

          {errorMsg !== '' && (
            <p className="error-message">
              {errorMsg}
            </p>
          )}
        </form>
      </div>
    </div>
  )
}

export default GenerateTrip
