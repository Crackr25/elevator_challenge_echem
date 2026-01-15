import { ElevatorAPI } from './api-client.js';

class ElevatorVisualizationAPI {
    constructor() {
        this.numFloors = 11;
        this.isRunning = false;
        this.animationSpeed = 500;
        this.currentFloor = 0;
        this.stops = 0;
        this.floorsTraversed = 0;
        
        this.init();
    }
    
    async init() {
        this.createFloors();
        this.setupEventListeners();
        await this.syncWithBackend();
    }
    
    async syncWithBackend() {
        try {
            const state = await ElevatorAPI.getElevatorState();
            this.currentFloor = state.currentFloor;
            this.stops = state.stops;
            this.floorsTraversed = state.floorsTraversed;
            await this.updateStats();
            await this.updateRequestsList();
            await this.updateRidersDisplay();
        } catch (error) {
            console.error('Failed to sync with backend:', error);
            alert('Backend server not running! Please start the server with: npm run backend');
        }
    }
    
    createFloors() {
        const floorsContainer = document.getElementById('floors');
        floorsContainer.innerHTML = '';
        
        for (let i = 0; i < this.numFloors; i++) {
            const floor = document.createElement('div');
            floor.className = 'floor';
            floor.id = `floor-${i}`;
            
            const floorNumber = document.createElement('div');
            floorNumber.className = 'floor-number';
            floorNumber.textContent = `Floor ${i}`;
            
            const peopleWaiting = document.createElement('div');
            peopleWaiting.className = 'people-waiting';
            peopleWaiting.id = `people-floor-${i}`;
            
            floor.appendChild(floorNumber);
            floor.appendChild(peopleWaiting);
            floorsContainer.appendChild(floor);
        }
    }
    
    setupEventListeners() {
        document.getElementById('addPerson').addEventListener('click', () => this.addPerson());
        document.getElementById('startFCFS').addEventListener('click', () => this.startElevator(false));
        document.getElementById('startOptimized').addEventListener('click', () => this.startElevator(true));
        document.getElementById('reset').addEventListener('click', () => this.reset());
    }
    
    async addPerson() {
        const name = document.getElementById('personName').value || 'Person';
        const currentFloor = parseInt(document.getElementById('currentFloor').value);
        const dropOffFloor = parseInt(document.getElementById('dropOffFloor').value);
        
        if (currentFloor < 0 || currentFloor >= this.numFloors || 
            dropOffFloor < 0 || dropOffFloor >= this.numFloors) {
            alert(`Please enter valid floor numbers (0-${this.numFloors - 1})`);
            return;
        }
        
        if (currentFloor === dropOffFloor) {
            alert('Current floor and drop-off floor cannot be the same!');
            return;
        }
        
        try {
            const person = await ElevatorAPI.addRequest(name, currentFloor, dropOffFloor);
            this.renderPersonOnFloor(person);
            await this.updateStats();
            await this.updateRequestsList();
            
            const requests = await ElevatorAPI.getRequests();
            document.getElementById('personName').value = `Person ${requests.length + 1}`;
        } catch (error) {
            console.error('Failed to add person:', error);
            alert('Failed to add person. Is the backend running?');
        }
    }
    
    renderPersonOnFloor(person) {
        const floorElement = document.getElementById(`people-floor-${person.currentFloor}`);
        const personElement = document.createElement('div');
        personElement.className = 'person';
        personElement.id = `person-${person.id}`;
        personElement.innerHTML = `
            <div class="person-icon">👤</div>
            <span>${person.name} → ${person.dropOffFloor}</span>
        `;
        floorElement.appendChild(personElement);
    }
    
    async startElevator(optimized = false) {
        if (this.isRunning) {
            alert('Elevator is already running!');
            return;
        }
        
        const requests = await ElevatorAPI.getRequests();
        if (requests.length === 0) {
            alert('No requests to process!');
            return;
        }
        
        this.isRunning = true;
        this.disableControls(true);
        
        if (optimized) {
            await this.runOptimizedElevator();
        } else {
            await this.runFCFSElevator();
        }
        
        this.isRunning = false;
        this.disableControls(false);
    }
    
    async runFCFSElevator() {
        let requests = await ElevatorAPI.getRequests();
        
        for (const request of requests) {
            await this.goToFloor(request);
        }
    }
    
    async runOptimizedElevator() {
        let requests = await ElevatorAPI.getRequests();
        if (requests.length === 0) return;
        
        requests.sort((a, b) => a.currentFloor - b.currentFloor);
        
        const lowestRequest = requests[0].currentFloor;
        const highestRequest = requests[requests.length - 1].currentFloor;
        
        const distanceToLowest = Math.abs(this.currentFloor - lowestRequest);
        const distanceToHighest = Math.abs(this.currentFloor - highestRequest);
        
        if (distanceToLowest <= distanceToHighest) {
            await this.sweepOptimizedVisual(lowestRequest, highestRequest, 'up');
        } else {
            await this.sweepOptimizedVisual(highestRequest, lowestRequest, 'down');
        }
    }
    
    async sweepOptimizedVisual(targetFloor, finalFloor, direction) {
        while (this.currentFloor !== targetFloor) {
            if (targetFloor > this.currentFloor) {
                await this.moveUpVisual();
            } else {
                await this.moveDownVisual();
            }
        }
        
        const riders = await ElevatorAPI.getRiders();
        const requests = await ElevatorAPI.getRequests();
        
        while (this.currentFloor !== finalFloor || riders.length > 0) {
            if (direction === 'up') {
                const maxNeeded = await this.getMaxFloorNeeded();
                if (this.currentFloor < maxNeeded) {
                    await this.moveUpVisual();
                } else {
                    const currentRiders = await ElevatorAPI.getRiders();
                    if (currentRiders.length > 0) {
                        const maxRider = Math.max(...currentRiders.map(r => r.dropOffFloor));
                        if (this.currentFloor < maxRider) {
                            await this.moveUpVisual();
                        } else {
                            break;
                        }
                    } else {
                        break;
                    }
                }
            } else {
                const minNeeded = await this.getMinFloorNeeded();
                if (this.currentFloor > minNeeded) {
                    await this.moveDownVisual();
                } else {
                    const currentRiders = await ElevatorAPI.getRiders();
                    if (currentRiders.length > 0) {
                        const minRider = Math.min(...currentRiders.map(r => r.dropOffFloor));
                        if (this.currentFloor > minRider) {
                            await this.moveDownVisual();
                        } else {
                            break;
                        }
                    } else {
                        break;
                    }
                }
            }
        }
        
        if (this.checkReturnToLoby()) {
            await this.returnToLobbyVisual();
        }
    }
    
    async goToFloor(person) {
        while (this.currentFloor !== person.currentFloor) {
            if (person.currentFloor > this.currentFloor) {
                await this.moveUpVisual();
            } else {
                await this.moveDownVisual();
            }
        }
        
        let riders = await ElevatorAPI.getRiders();
        while (this.currentFloor !== person.dropOffFloor || riders.length > 0) {
            riders = await ElevatorAPI.getRiders();
            if (riders.length > 0) {
                const rider = riders[0];
                if (rider.dropOffFloor > this.currentFloor) {
                    await this.moveUpVisual();
                } else if (rider.dropOffFloor < this.currentFloor) {
                    await this.moveDownVisual();
                } else {
                    break;
                }
            } else {
                break;
            }
        }
        
        if (this.checkReturnToLoby()) {
            await this.returnToLobbyVisual();
        }
    }
    
    async moveUpVisual() {
        this.currentFloor++;
        this.floorsTraversed++;
        await ElevatorAPI.updateFloor(this.currentFloor);
        await this.animateElevator();
        
        if (await this.hasStop()) {
            this.stops++;
        }
        
        await ElevatorAPI.updateStats(this.stops, this.floorsTraversed);
        await this.updateStats();
    }
    
    async moveDownVisual() {
        if (this.currentFloor > 0) {
            this.currentFloor--;
            this.floorsTraversed++;
            await ElevatorAPI.updateFloor(this.currentFloor);
            await this.animateElevator();
            
            if (await this.hasStop()) {
                this.stops++;
            }
            
            await ElevatorAPI.updateStats(this.stops, this.floorsTraversed);
            await this.updateStats();
        }
    }
    
    async hasStop() {
        return (await this.hasPickup() || await this.hasDropoff()) && (this.floorsTraversed > 0);
    }
    
    async hasPickup() {
        const requests = await ElevatorAPI.getRequests();
        const pickups = requests.filter(request => request.currentFloor === this.currentFloor);
        const hasPickup = pickups.length > 0;
        
        for (const pickup of pickups) {
            await ElevatorAPI.addRider(pickup.name, pickup.currentFloor, pickup.dropOffFloor);
            await ElevatorAPI.deleteRequest(pickup.id);
            this.removePersonFromFloor(pickup);
        }
        
        await this.updateRequestsList();
        await this.updateRidersDisplay();
        
        return hasPickup;
    }
    
    async hasDropoff() {
        const riders = await ElevatorAPI.getRiders();
        const dropOffs = riders.filter(rider => rider.dropOffFloor === this.currentFloor);
        const hasDropoff = dropOffs.length > 0;
        
        for (const rider of dropOffs) {
            await ElevatorAPI.deleteRider(rider.id);
        }
        
        await this.updateRidersDisplay();
        
        return hasDropoff;
    }
    
    removePersonFromFloor(person) {
        const personElement = document.getElementById(`person-${person.id}`);
        if (personElement) {
            personElement.remove();
        }
    }
    
    checkReturnToLoby() {
        return new Date().getHours() < 12;
    }
    
    async returnToLobbyVisual() {
        const riders = await ElevatorAPI.getRiders();
        while (this.currentFloor > 0 && riders.length === 0) {
            await this.moveDownVisual();
        }
    }
    
    async animateElevator() {
        const elevatorElement = document.getElementById('elevator');
        const floorHeight = 65;
        const bottomPosition = this.currentFloor * floorHeight;
        
        elevatorElement.style.bottom = `${bottomPosition}px`;
        document.getElementById('floorIndicator').textContent = this.currentFloor;
        
        await this.sleep(this.animationSpeed);
    }
    
    async updateRidersDisplay() {
        const ridersContainer = document.getElementById('ridersInElevator');
        ridersContainer.innerHTML = '';
        
        const riders = await ElevatorAPI.getRiders();
        riders.forEach(rider => {
            const riderElement = document.createElement('div');
            riderElement.className = 'rider';
            riderElement.textContent = `${rider.name}→${rider.dropOffFloor}`;
            ridersContainer.appendChild(riderElement);
        });
    }
    
    async updateStats() {
        const state = await ElevatorAPI.getElevatorState();
        document.getElementById('statCurrentFloor').textContent = state.currentFloor;
        document.getElementById('statFloorsTraversed').textContent = state.floorsTraversed;
        document.getElementById('statStops').textContent = state.stops;
        document.getElementById('statRequests').textContent = state.requests.length;
        document.getElementById('statRiders').textContent = state.riders.length;
    }
    
    async updateRequestsList() {
        const requestsList = document.getElementById('requestsList');
        requestsList.innerHTML = '';
        
        const requests = await ElevatorAPI.getRequests();
        
        if (requests.length === 0) {
            requestsList.innerHTML = '<p style="color: #999;">No pending requests</p>';
            return;
        }
        
        requests.forEach((request) => {
            const requestItem = document.createElement('div');
            requestItem.className = 'request-item';
            requestItem.innerHTML = `
                <strong>${request.name}</strong>
                <div>From: Floor ${request.currentFloor}</div>
                <div>To: Floor ${request.dropOffFloor}</div>
            `;
            requestsList.appendChild(requestItem);
        });
    }
    
    disableControls(disabled) {
        document.getElementById('addPerson').disabled = disabled;
        document.getElementById('startFCFS').disabled = disabled;
        document.getElementById('startOptimized').disabled = disabled;
    }
    
    async reset() {
        await ElevatorAPI.resetElevator();
        
        this.currentFloor = 0;
        this.stops = 0;
        this.floorsTraversed = 0;
        
        for (let i = 0; i < this.numFloors; i++) {
            document.getElementById(`people-floor-${i}`).innerHTML = '';
        }
        
        const elevatorElement = document.getElementById('elevator');
        elevatorElement.style.bottom = '0px';
        document.getElementById('floorIndicator').textContent = '0';
        
        await this.updateStats();
        await this.updateRequestsList();
        await this.updateRidersDisplay();
    }
    
    async getMaxFloorNeeded() {
        let maxFloor = this.currentFloor;
        
        const requests = await ElevatorAPI.getRequests();
        const riders = await ElevatorAPI.getRiders();
        
        requests.forEach(request => {
            if (request.currentFloor > maxFloor) maxFloor = request.currentFloor;
            if (request.dropOffFloor > maxFloor) maxFloor = request.dropOffFloor;
        });
        
        riders.forEach(rider => {
            if (rider.dropOffFloor > maxFloor) maxFloor = rider.dropOffFloor;
        });
        
        return maxFloor;
    }
    
    async getMinFloorNeeded() {
        let minFloor = this.currentFloor;
        
        const requests = await ElevatorAPI.getRequests();
        const riders = await ElevatorAPI.getRiders();
        
        requests.forEach(request => {
            if (request.currentFloor < minFloor) minFloor = request.currentFloor;
            if (request.dropOffFloor < minFloor) minFloor = request.dropOffFloor;
        });
        
        riders.forEach(rider => {
            if (rider.dropOffFloor < minFloor) minFloor = rider.dropOffFloor;
        });
        
        return minFloor;
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

new ElevatorVisualizationAPI();
