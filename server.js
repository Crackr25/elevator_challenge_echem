import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let elevatorState = {
    currentFloor: 0,
    stops: 0,
    floorsTraversed: 0,
    requests: [],
    riders: []
};

let requestIdCounter = 1;
let riderIdCounter = 1;

app.get('/api/elevator', (req, res) => {
    res.json(elevatorState);
});

app.get('/api/requests', (req, res) => {
    res.json(elevatorState.requests);
});

app.post('/api/requests', (req, res) => {
    const { name, currentFloor, dropOffFloor } = req.body;
    
    if (name === undefined || currentFloor === undefined || dropOffFloor === undefined) {
        return res.status(400).json({ error: 'Missing required fields: name, currentFloor, dropOffFloor' });
    }
    
    const newRequest = {
        id: requestIdCounter++,
        name,
        currentFloor,
        dropOffFloor
    };
    
    elevatorState.requests.push(newRequest);
    res.status(201).json(newRequest);
});

app.delete('/api/requests/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = elevatorState.requests.findIndex(r => r.id === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'Request not found' });
    }
    
    const deleted = elevatorState.requests.splice(index, 1)[0];
    res.json(deleted);
});

app.delete('/api/requests/floor/:floor', (req, res) => {
    const floor = parseInt(req.params.floor);
    const removed = elevatorState.requests.filter(r => r.currentFloor === floor);
    elevatorState.requests = elevatorState.requests.filter(r => r.currentFloor !== floor);
    res.json(removed);
});

app.get('/api/riders', (req, res) => {
    res.json(elevatorState.riders);
});

app.post('/api/riders', (req, res) => {
    const { name, currentFloor, dropOffFloor } = req.body;
    
    if (name === undefined || currentFloor === undefined || dropOffFloor === undefined) {
        return res.status(400).json({ error: 'Missing required fields: name, currentFloor, dropOffFloor' });
    }
    
    const newRider = {
        id: riderIdCounter++,
        name,
        currentFloor,
        dropOffFloor
    };
    
    elevatorState.riders.push(newRider);
    res.status(201).json(newRider);
});

app.delete('/api/riders/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = elevatorState.riders.findIndex(r => r.id === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'Rider not found' });
    }
    
    const deleted = elevatorState.riders.splice(index, 1)[0];
    res.json(deleted);
});

app.delete('/api/riders/floor/:floor', (req, res) => {
    const floor = parseInt(req.params.floor);
    const removed = elevatorState.riders.filter(r => r.dropOffFloor === floor);
    elevatorState.riders = elevatorState.riders.filter(r => r.dropOffFloor !== floor);
    res.json(removed);
});

app.put('/api/elevator/floor', (req, res) => {
    const { currentFloor } = req.body;
    
    if (currentFloor === undefined) {
        return res.status(400).json({ error: 'Missing currentFloor' });
    }
    
    elevatorState.currentFloor = currentFloor;
    res.json({ currentFloor: elevatorState.currentFloor });
});

app.put('/api/elevator/stats', (req, res) => {
    const { stops, floorsTraversed } = req.body;
    
    if (stops !== undefined) elevatorState.stops = stops;
    if (floorsTraversed !== undefined) elevatorState.floorsTraversed = floorsTraversed;
    
    res.json({
        stops: elevatorState.stops,
        floorsTraversed: elevatorState.floorsTraversed
    });
});

app.post('/api/elevator/reset', (req, res) => {
    elevatorState = {
        currentFloor: 0,
        stops: 0,
        floorsTraversed: 0,
        requests: [],
        riders: []
    };
    requestIdCounter = 1;
    riderIdCounter = 1;
    res.json(elevatorState);
});

app.listen(PORT, () => {
    console.log(`Elevator API server running on http://localhost:${PORT}`);
});
