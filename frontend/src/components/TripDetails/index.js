import {useEffect, useState} from 'react'
import {useParams, useNavigate} from 'react-router-dom'
import Cookies from 'js-cookie'

import Header from '../Header'

import './index.css'

const TripDetails = () => {
  const [tripData, setTripData] = useState(null)

  const [day, setDay] = useState('')
  const [time, setTime] = useState('')
  const [description, setDescription] = useState('')

  const [regenerateDay, setRegenerateDay] = useState('')
  const [userPrompt, setUserPrompt] = useState('')

  const {tripId} = useParams()

  const navigate = useNavigate()

  useEffect(() => {
    getTripDetails()
  }, [])

  const getTripDetails = async () => {
    const jwtToken = Cookies.get('jwt_token')

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(
      `http://localhost:3000/trips/${tripId}/`,
      options,
    )

    if (response.ok) {
      const data = await response.json()

      data.itinerary = JSON.parse(data.itinerary)
      data.budget = JSON.parse(data.budget)
      data.hotels = JSON.parse(data.hotels)

      setTripData(data)
    }
  }

  const deleteTrip = async () => {
    const jwtToken = Cookies.get('jwt_token')

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'DELETE',
    }

    const response = await fetch(
      `http://localhost:3000/trips/${tripId}/`,
      options,
    )

    if (response.ok) {
      navigate('/')
    }
  }

  const addActivity = async () => {
    const jwtToken = Cookies.get('jwt_token')

    const options = {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        day: parseInt(day),
        time,
        description,
      }),
    }

    const response = await fetch(
      `http://localhost:3000/trips/${tripId}/add-activity/`,
      options,
    )

    if (response.ok) {
      getTripDetails()

      setDay('')
      setTime('')
      setDescription('')
    }
  }

  const regenerateDayPlan = async () => {
    const jwtToken = Cookies.get('jwt_token')

    const options = {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        day: parseInt(regenerateDay),
        userPrompt,
      }),
    }

    const response = await fetch(
      `http://localhost:3000/trips/${tripId}/regenerate-day/`,
      options,
    )

    if (response.ok) {
      getTripDetails()

      setRegenerateDay('')
      setUserPrompt('')
    }
  }

  if (tripData === null) {
    return (
      <>
        <Header />
        <h1>Loading...</h1>
      </>
    )
  }
  return (
    <>
      <Header />

      <div className="trip-details-container">
        <div className="trip-card">
          <h1>{tripData.destination}</h1>

          <p>{tripData.days} Days</p>
        </div>

        <div className="card">
          <h2>Budget</h2>

          <p>Flights: ₹{tripData.budget.flights}</p>

          <p>Accommodation: ₹{tripData.budget.accommodation}</p>

          <p>Food: ₹{tripData.budget.food}</p>

          <p>Activities: ₹{tripData.budget.activities}</p>

          <p>Total: ₹{tripData.budget.total}</p>
        </div>

        <div className="card">
          <h2>Hotels</h2>

          <div className="hotel-container">
            {tripData.hotels.map(eachHotel => (
              <div className="hotel-card" key={eachHotel.name}>
                <h3>{eachHotel.name}</h3>

                <p>{eachHotel.area}</p>

                <p>{eachHotel.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2>Itinerary</h2>

          {tripData.itinerary.map(eachDay => (
            <div className="day-card" key={eachDay.day}>
              <h3>Day {eachDay.day}</h3>

              {eachDay.activities.map(eachActivity => (
                <div
                  className="activity-card"
                  key={eachActivity.description}
                >
                  <strong>{eachActivity.time}</strong>

                  <p>{eachActivity.description}</p>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="card">
          <h2>Add Activity</h2>

          <input
            type="number"
            placeholder="Day"
            value={day}
            onChange={event => setDay(event.target.value)}
          />

          <input
            type="text"
            placeholder="Time"
            value={time}
            onChange={event => setTime(event.target.value)}
          />

          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={event => setDescription(event.target.value)}
          />

          <button
            type="button"
            onClick={addActivity}
          >
            Add Activity
          </button>
        </div>

        <div className="card">
          <h2>Regenerate Day</h2>

          <input
            type="number"
            placeholder="Day"
            value={regenerateDay}
            onChange={event => setRegenerateDay(event.target.value)}
          />

          <input
            type="text"
            placeholder="More outdoor activities"
            value={userPrompt}
            onChange={event => setUserPrompt(event.target.value)}
          />

          <button
            type="button"
            onClick={regenerateDayPlan}
          >
            Regenerate Day
          </button>
        </div>

        <button
          className="delete-button"
          type="button"
          onClick={deleteTrip}
        >
          Delete Trip
        </button>
      </div>
    </>
  )
}

export default TripDetails
