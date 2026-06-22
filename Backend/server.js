const express = require('express')
const cors = require('cors')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
require('dotenv').config()

const {ChatGoogleGenerativeAI} = require('@langchain/google-genai')

const app = express()

app.use(
  cors({
    origin: 'http://localhost:3001',
  }),
)

app.use(express.json())

const dbPath = path.join(__dirname, 'travelPlanner.db')

let db = null

const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: 'gemini-2.5-flash',
})

const initializeDBAndServer = async () => {
  try {
    console.log("Opening database...")

    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })

    await db.exec(`
CREATE TABLE IF NOT EXISTS user (
  user_id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  username TEXT UNIQUE,
  password TEXT
);

CREATE TABLE IF NOT EXISTS trip (
  trip_id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  destination TEXT,
  days INTEGER,
  budget_type TEXT,
  interests TEXT,
  itinerary TEXT,
  budget TEXT,
  hotels TEXT,
  created_at TEXT
);
`)

    console.log("Database opened successfully")

    app.listen(3000, () => {
      console.log("Server Running at http://localhost:3000/")
    })
  } catch (e) {
    console.log("ERROR OCCURRED")
    console.log(e)
  }
}

initializeDBAndServer()

const authenticateToken = (request, response, next) => {
  let jwtToken

  const authHeader = request.headers['authorization']

  if (authHeader !== undefined) {
    jwtToken = authHeader.split(' ')[1]
  }

  if (jwtToken === undefined) {
    response.status(401)
    response.send('Invalid JWT Token')
  } else {
    jwt.verify(jwtToken, 'MY_SECRET_TOKEN', async (error, payload) => {
      if (error) {
        response.status(401)
        response.send('Invalid JWT Token')
      } else {
        request.username = payload.username
        next()
      }
    })
  }
}



const getUserId = async username => {
  const getUserQuery = `
    SELECT user_id
    FROM user
    WHERE username = '${username}';
  `

  const user = await db.get(getUserQuery)

  return user.user_id
}


app.post('/register/', async (request, response) => {
  const {name, username, password} = request.body

  const selectUserQuery = `
    SELECT *
    FROM user
    WHERE username='${username}';
  `

  const dbUser = await db.get(selectUserQuery)

  if (dbUser !== undefined) {
    response.status(400)
    response.send('User already exists')
  } else {
    if (password.length < 6) {
      response.status(400)
      response.send('Password is too short')
    } else {
      const hashedPassword = await bcrypt.hash(password, 10)

      const createUserQuery = `
        INSERT INTO user(name, username, password)
        VALUES(
          '${name}',
          '${username}',
          '${hashedPassword}'
        );
      `

      await db.run(createUserQuery)

      response.send('User created successfully')
    }
  }
})


app.post('/login/', async (request, response) => {
  const {username, password} = request.body

  const selectUserQuery = `
    SELECT *
    FROM user
    WHERE username='${username}';
  `

  const dbUser = await db.get(selectUserQuery)

  if (dbUser === undefined) {
    response.status(400)
    response.send('Invalid user')
  } else {
    const isPasswordMatched = await bcrypt.compare(
      password,
      dbUser.password,
    )

    if (isPasswordMatched === true) {
      const payload = {
        username: username,
      }

      const jwtToken = jwt.sign(payload, 'MY_SECRET_TOKEN')

      response.send({jwtToken})
    } else {
      response.status(400)
      response.send('Invalid password')
    }
  }
})


app.get('/trips/', authenticateToken, async (request, response) => {
  const {username} = request

  const userId = await getUserId(username)

  const getTripsQuery = `
    SELECT
      trip_id AS tripId,
      destination,
      days,
      budget_type AS budgetType,
      created_at AS createdAt
    FROM trip
    WHERE user_id = ${userId}
    ORDER BY trip_id DESC;
  `

  const tripsList = await db.all(getTripsQuery)

  response.send(tripsList)
})


app.get('/trips/:tripId/', authenticateToken, async (request, response) => {
  const {tripId} = request.params
  const {username} = request

  const userId = await getUserId(username)

  const getTripQuery = `
    SELECT
      trip_id AS tripId,
      destination,
      days,
      budget_type AS budgetType,
      interests,
      itinerary,
      budget,
      hotels,
      created_at AS createdAt
    FROM trip
    WHERE trip_id = ${tripId}
    AND user_id = ${userId};
  `

  const trip = await db.get(getTripQuery)

  if (trip === undefined) {
    response.status(404)
    response.send('Trip not found')
  } else {
    response.send(trip)
  }
})

app.delete('/trips/:tripId/', authenticateToken, async (request, response) => {
  const {tripId} = request.params
  const {username} = request

  const userId = await getUserId(username)

  const getTripQuery = `
    SELECT *
    FROM trip
    WHERE trip_id = ${tripId}
    AND user_id = ${userId};
  `

  const trip = await db.get(getTripQuery)

  if (trip === undefined) {
    response.status(404)
    response.send('Trip not found')
  } else {
    const deleteTripQuery = `
      DELETE FROM trip
      WHERE trip_id = ${tripId};
    `

    await db.run(deleteTripQuery)

    response.send('Trip deleted successfully')
  }
})

app.post(
  '/trips/:tripId/add-activity/',
  authenticateToken,
  async (request, response) => {
    const {tripId} = request.params
    const {day, activity} = request.body
    const {username} = request

    const userId = await getUserId(username)

    const getTripQuery = `
      SELECT *
      FROM trip
      WHERE trip_id = ${tripId}
      AND user_id = ${userId};
    `

    const trip = await db.get(getTripQuery)

    if (trip === undefined) {
      response.status(404)
      response.send('Trip not found')
    } else {
      const itinerary = JSON.parse(trip.itinerary)

      const dayObject = itinerary.find(eachDay => eachDay.day === day)

      if (dayObject !== undefined) {
        dayObject.activities.push(activity)

        const updateTripQuery = `
          UPDATE trip
          SET itinerary = '${JSON.stringify(itinerary)}'
          WHERE trip_id = ${tripId};
        `

        await db.run(updateTripQuery)

        response.send('Activity added successfully')
      } else {
        response.status(400)
        response.send('Invalid day')
      }
    }
  },
)


app.get('/test-ai/', async (request, response) => {
  try {
    const result = await model.invoke(
      'Tell me three famous tourist places in Tokyo.'
    )

    response.send(result.content)
  } catch (error) {
    response.status(500)
    response.send(error.message)
  }
})

app.post('/generate-trip/', authenticateToken, async (request, response) => {
  try {
    const {destination, days, budgetType, interests} = request.body
    const {username} = request

    const userId = await getUserId(username)

    const prompt = `
Generate a ${days}-day travel itinerary for ${destination}.

Budget Type: ${budgetType}

Interests: ${interests.join(', ')}

Return ONLY valid JSON in the following format:

{
  "itinerary":[
    {
      "day":1,
      "activities":[
        {
          "time":"",
          "description":""
        }
      ]
    }
  ],
  "budget":{
    "currency":"INR",
    "flights":0,
    "accommodation":0,
    "food":0,
    "activities":0,
    "total":0
  },
  "hotels":[
    {
      "name":"",
      "area":"",
      "description":""
    }
  ]
}

Do not include markdown, code blocks or explanations.
`

    const aiResponse = await model.invoke(prompt)

    let responseText = aiResponse.content

    responseText = responseText
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim()

    const tripData = JSON.parse(responseText)

    const createdAt = new Date().toISOString()

    const insertTripQuery = `
      INSERT INTO trip(
        user_id,
        destination,
        days,
        budget_type,
        interests,
        itinerary,
        budget,
        hotels,
        created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
    `

    const dbResponse = await db.run(
      insertTripQuery,
      [
        userId,
        destination,
        days,
        budgetType,
        JSON.stringify(interests),
        JSON.stringify(tripData.itinerary),
        JSON.stringify(tripData.budget),
        JSON.stringify(tripData.hotels),
        createdAt,
      ]
    )

    response.send({
      tripId: dbResponse.lastID,
      destination,
      days,
      budgetType,
      interests,
      itinerary: tripData.itinerary,
      budget: tripData.budget,
      hotels: tripData.hotels,
    })
  } catch (error) {
    response.status(500)
    response.send(error.message)
  }
})

app.put(
  '/trips/:tripId/regenerate-day/',
  authenticateToken,
  async (request, response) => {
    try {
      const {tripId} = request.params
      const {day, userPrompt} = request.body
      const {username} = request

      const userId = await getUserId(username)

      const getTripQuery = `
        SELECT *
        FROM trip
        WHERE trip_id = ?
        AND user_id = ?;
      `

      const trip = await db.get(getTripQuery, [tripId, userId])

      if (trip === undefined) {
        response.status(404)
        response.send('Trip not found')
      } else {
      
        const itinerary = JSON.parse(trip.itinerary)

        const dayExists = itinerary.find(
          eachDay => eachDay.day === day,
        )

        if (dayExists === undefined) {
          response.status(400)
          response.send('Invalid day')
        } else {
          const prompt = `
Generate activities only for Day ${day} in ${trip.destination}.

User requirement:
${userPrompt}

Return ONLY valid JSON in the following format:

{
  "activities":[
    {
      "time":"",
      "description":""
    }
  ]
}

Do not generate other days.
Do not include markdown or explanation.
`

          const aiResponse = await model.invoke(prompt)

          let responseText = aiResponse.content

          responseText = responseText
            .replace(/```json/g, '')
            .replace(/```/g, '')
            .trim()

          const regeneratedDay = JSON.parse(responseText)

          const updatedItinerary = itinerary.map(eachDay => {
            if (eachDay.day === day) {
              return {
                ...eachDay,
                activities: regeneratedDay.activities,
              }
            }

            return eachDay
          })

          const updateTripQuery = `
            UPDATE trip
            SET itinerary = ?
            WHERE trip_id = ?;
          `

          await db.run(updateTripQuery, [
            JSON.stringify(updatedItinerary),
            tripId,
          ])

          response.send(updatedItinerary)
        }
      }
    } catch (error) {
      response.status(500)
      response.send(error.message)
    }
  },
)

app.delete('/trips/:tripId/', authenticateToken, async (request, response) => {
  const {tripId} = request.params
  const {username} = request

  const userId = await getUserId(username)

  const getTripQuery = `
    SELECT *
    FROM trip
    WHERE trip_id = ?
    AND user_id = ?;
  `

  const trip = await db.get(getTripQuery, [tripId, userId])

  if (trip === undefined) {
    response.status(404)
    response.send('Trip not found')
  } else {
    const deleteTripQuery = `
      DELETE FROM trip
      WHERE trip_id = ?
      AND user_id = ?;
    `

    await db.run(deleteTripQuery, [tripId, userId])

    response.send('Trip deleted successfully')
  }
})


module.exports = app