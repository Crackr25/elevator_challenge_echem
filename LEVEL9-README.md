# Level 9 - Backend API

This level adds a backend server so the elevator state lives on the server instead of just in the browser.

## What's different

Instead of storing requests and riders in arrays, everything goes through API calls to a Node/Express backend.

## Files

**Backend:**

- `server.js` - Express server on port 3000
- `api-client.js` - Helper functions for API calls

**Frontend:**

- `index-api.html` - UI with connection status
- `visualization-api.js` - Updated to use API calls
- `styles.css` - Styling

## API Routes

**Elevator:**

- GET `/api/elevator` - current state
- PUT `/api/elevator/floor` - update floor
- PUT `/api/elevator/stats` - update stats
- POST `/api/elevator/reset` - reset

**Requests:**

- GET `/api/requests` - all requests
- POST `/api/requests` - add request `{name, currentFloor, dropOffFloor}`
- DELETE `/api/requests/:id` - remove by id
- DELETE `/api/requests/floor/:floor` - remove by floor

**Riders:**

- GET `/api/riders` - all riders
- POST `/api/riders` - add rider `{name, currentFloor, dropOffFloor}`
- DELETE `/api/riders/:id` - remove by id
- DELETE `/api/riders/floor/:floor` - remove by floor

## How to run

Start backend:

```bash
npm run backend
```

Start frontend (separate terminal):

```bash
python -m http.server 8080
```

Open: `http://localhost:8080/index-api.html`

## Why this is better

- State persists when you refresh the page
- Multiple tabs can connect to the same elevator
- More like real web apps

## Quick test

```bash
# check status
curl http://localhost:3000/api/elevator

# add someone
curl -X POST http://localhost:3000/api/requests \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob","currentFloor":2,"dropOffFloor":5}'

# see all requests
curl http://localhost:3000/api/requests
```

## If something breaks

- Make sure port 3000 isn't already being used
- Check both servers are running
- Look at browser console for errors
