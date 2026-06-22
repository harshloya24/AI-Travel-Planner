# AI Trip Planner

AI Trip Planner is a full-stack web application that generates personalized travel itineraries using Google's Gemini AI. Users can create trips, view trip details, add activities, regenerate plans for specific days, and manage their trips through a simple interface.

## Features

* User Registration and Login
* JWT Authentication
* Generate AI-based travel itineraries
* View complete trip details
* Budget estimation
* Hotel recommendations
* Add custom activities
* Regenerate a specific day's plan
* Delete trips
* Responsive UI

## Tech Stack

### Frontend

* React.js
* React Router
* JS Cookies
* CSS

### Backend

* Node.js
* Express.js
* SQLite
* JWT
* Bcrypt
* LangChain
* Google Gemini AI

## Folder Structure

```
AI-Trip-Planner
│
├── backend
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend
│   ├── src
│   ├── public
│   └── package.json
│
└── README.md
```

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd AI-Trip-Planner
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
GEMINI_API_KEY=YOUR_API_KEY
```

Start backend:

```bash
node server.js
```

Server runs at:

```
http://localhost:3000
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Application runs at:

```
http://localhost:3001
```

## API Endpoints

### Authentication

* POST `/register/`
* POST `/login/`

### Trips

* POST `/generate-trip/`
* GET `/trips/`
* GET `/trips/:tripId/`
* DELETE `/trips/:tripId/`
* POST `/trips/:tripId/add-activity/`
* PUT `/trips/:tripId/regenerate-day/`

## Future Improvements

* Deployment
* Images for hotels and places
* Trip sharing
* PDF export
* Dark mode

## Author

Harsh Loya
