# Level 8 - Elevator Visualization

This is the DOM representation of the elevator system. You can see the elevator moving between floors and picking up/dropping off people in real-time.

## How to Run

You need a local server because the project uses ES6 modules. Browsers don't allow modules with the file:// protocol.

### Option 1: Python (Easiest)
```bash
python -m http.server 8080
```
Then open: http://localhost:8080/index.html

### Option 2: Node.js
```bash
npx http-server -p 8080
```

### Option 3: VS Code Live Server
Install the Live Server extension and right-click index.html → "Open with Live Server"

## Features

- Visual building with 11 floors (0-10)
- Add people with their current floor and destination
- FCFS (First-Come First-Served) algorithm - processes requests in order
- Real-time statistics showing:
  - Current floor
  - Total floors traveled
  - Number of stops
  - Pending requests
  - Current riders
- Animated elevator movement
- People appear on floors and move into the elevator

## How to Use

1. Fill in person details (name, current floor, drop-off floor)
2. Click "Add Request" to add people
3. Add multiple people if you want
4. Click "Start Elevator" to run the elevator
5. Watch it go!
6. Click "Reset" to start over

## Files

- `index.html` - Main page structure
- `visualization.js` - All the animation and UI logic
- `styles.css` - Makes it look nice
- `elevator.js` - Elevator class (same as previous levels)
- `person.js` - Person class

## Notes

The elevator speed is set to 500ms per floor. You can change this in visualization.js if you want it faster or slower (look for `this.animationSpeed = 500`).
