import Elevator from './elevator.js';
import Person from './person.js';

class ElevatorVisualization {
    constructor() {
        this.elevator = new Elevator();
        this.numFloors = 11;
        this.isRunning = false;
        this.animationSpeed = 500;
        
        this.init();
    }
    
    init() {
        this.createFloors();
        this.setupEventListeners();
        this.updateStats();
        this.updateRequestsList();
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
    
    addPerson() {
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
        
        const person = new Person(name, currentFloor, dropOffFloor);
        this.elevator.requests.push(person);
        
        this.renderPersonOnFloor(person);
        this.updateStats();
        this.updateRequestsList();
        
        document.getElementById('personName').value = `Person ${this.elevator.requests.length + 1}`;
    }
    
    renderPersonOnFloor(person) {
        const floorElement = document.getElementById(`people-floor-${person.currentFloor}`);
        const personElement = document.createElement('div');
        personElement.className = 'person';
        personElement.id = `person-${person.name}-${Date.now()}`;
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
        
        if (this.elevator.requests.length === 0) {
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
        const requests = [...this.elevator.requests];
        
        for (const request of requests) {
            await this.goToFloor(request);
        }
    }
    
    async runOptimizedElevator() {
        if (this.elevator.requests.length === 0) return;
        
        this.elevator.requests.sort((a, b) => a.currentFloor - b.currentFloor);
        
        const lowestRequest = this.elevator.requests[0].currentFloor;
        const highestRequest = this.elevator.requests[this.elevator.requests.length - 1].currentFloor;
        
        const distanceToLowest = Math.abs(this.elevator.currentFloor - lowestRequest);
        const distanceToHighest = Math.abs(this.elevator.currentFloor - highestRequest);
        
        if (distanceToLowest <= distanceToHighest) {
            await this.sweepOptimizedVisual(lowestRequest, highestRequest, 'up');
        } else {
            await this.sweepOptimizedVisual(highestRequest, lowestRequest, 'down');
        }
    }
    
    async sweepOptimizedVisual(targetFloor, finalFloor, direction) {
        while (this.elevator.currentFloor !== targetFloor) {
            if (targetFloor > this.elevator.currentFloor) {
                await this.moveUpVisual();
            } else {
                await this.moveDownVisual();
            }
        }
        
        while (this.elevator.currentFloor !== finalFloor || this.elevator.riders.length > 0) {
            if (direction === 'up') {
                const maxNeeded = this.getMaxFloorNeeded();
                if (this.elevator.currentFloor < maxNeeded) {
                    await this.moveUpVisual();
                } else if (this.elevator.riders.length > 0) {
                    const maxRider = Math.max(...this.elevator.riders.map(r => r.dropOffFloor));
                    if (this.elevator.currentFloor < maxRider) {
                        await this.moveUpVisual();
                    } else {
                        break;
                    }
                } else {
                    break;
                }
            } else {
                const minNeeded = this.getMinFloorNeeded();
                if (this.elevator.currentFloor > minNeeded) {
                    await this.moveDownVisual();
                } else if (this.elevator.riders.length > 0) {
                    const minRider = Math.min(...this.elevator.riders.map(r => r.dropOffFloor));
                    if (this.elevator.currentFloor > minRider) {
                        await this.moveDownVisual();
                    } else {
                        break;
                    }
                } else {
                    break;
                }
            }
        }
        
        if (this.elevator.checkReturnToLoby()) {
            await this.returnToLobbyVisual();
        }
    }
    
    async goToFloor(person) {
        while (this.elevator.currentFloor !== person.currentFloor) {
            if (person.currentFloor > this.elevator.currentFloor) {
                await this.moveUpVisual();
            } else {
                await this.moveDownVisual();
            }
        }
        
        while (this.elevator.currentFloor !== person.dropOffFloor || this.elevator.riders.length > 0) {
            if (this.elevator.riders.length > 0) {
                const rider = this.elevator.riders[0];
                if (rider.dropOffFloor > this.elevator.currentFloor) {
                    await this.moveUpVisual();
                } else if (rider.dropOffFloor < this.elevator.currentFloor) {
                    await this.moveDownVisual();
                } else {
                    break;
                }
            } else {
                break;
            }
        }
        
        if (this.elevator.checkReturnToLoby()) {
            await this.returnToLobbyVisual();
        }
    }
    
    async moveUpVisual() {
        this.elevator.currentFloor++;
        this.elevator.floorsTraversed++;
        await this.animateElevator();
        
        if (this.hasStop()) {
            this.elevator.stops++;
        }
        
        this.updateStats();
    }
    
    async moveDownVisual() {
        if (this.elevator.currentFloor > 0) {
            this.elevator.currentFloor--;
            this.elevator.floorsTraversed++;
            await this.animateElevator();
            
            if (this.hasStop()) {
                this.elevator.stops++;
            }
            
            this.updateStats();
        }
    }
    
    hasStop() {
        return (this.hasPickup() || this.hasDropoff()) && (this.elevator.floorsTraversed > 0);
    }
    
    hasPickup() {
        const pickups = this.elevator.requests.filter(request => 
            request.currentFloor === this.elevator.currentFloor
        );
        const hasPickup = pickups.length > 0;
        
        this.elevator.requests = this.elevator.requests.filter(request => 
            request.currentFloor !== this.elevator.currentFloor
        );
        
        pickups.forEach(pickup => {
            this.elevator.riders.push(pickup);
            this.removePersonFromFloor(pickup);
        });
        
        this.updateRequestsList();
        this.updateRidersDisplay();
        
        return hasPickup;
    }
    
    hasDropoff() {
        const dropOffs = this.elevator.riders.filter(rider => 
            rider.dropOffFloor === this.elevator.currentFloor
        );
        const hasDropoff = dropOffs.length > 0;
        
        this.elevator.riders = this.elevator.riders.filter(rider => 
            rider.dropOffFloor !== this.elevator.currentFloor
        );
        
        this.updateRidersDisplay();
        
        return hasDropoff;
    }
    
    removePersonFromFloor(person) {
        const floorElement = document.getElementById(`people-floor-${person.currentFloor}`);
        const personElements = floorElement.querySelectorAll('.person');
        personElements.forEach(el => {
            if (el.textContent.includes(person.name)) {
                el.remove();
            }
        });
    }
    
    async returnToLobbyVisual() {
        while (this.elevator.currentFloor > 0) {
            await this.moveDownVisual();
        }
    }
    
    async animateElevator() {
        const elevatorElement = document.getElementById('elevator');
        const floorHeight = 65;
        const bottomPosition = this.elevator.currentFloor * floorHeight;
        
        elevatorElement.style.bottom = `${bottomPosition}px`;
        document.getElementById('floorIndicator').textContent = this.elevator.currentFloor;
        
        await this.sleep(this.animationSpeed);
    }
    
    updateRidersDisplay() {
        const ridersContainer = document.getElementById('ridersInElevator');
        ridersContainer.innerHTML = '';
        
        this.elevator.riders.forEach(rider => {
            const riderElement = document.createElement('div');
            riderElement.className = 'rider';
            riderElement.textContent = `${rider.name}→${rider.dropOffFloor}`;
            ridersContainer.appendChild(riderElement);
        });
    }
    
    updateStats() {
        document.getElementById('statCurrentFloor').textContent = this.elevator.currentFloor;
        document.getElementById('statFloorsTraversed').textContent = this.elevator.floorsTraversed;
        document.getElementById('statStops').textContent = this.elevator.stops;
        document.getElementById('statRequests').textContent = this.elevator.requests.length;
        document.getElementById('statRiders').textContent = this.elevator.riders.length;
    }
    
    updateRequestsList() {
        const requestsList = document.getElementById('requestsList');
        requestsList.innerHTML = '';
        
        if (this.elevator.requests.length === 0) {
            requestsList.innerHTML = '<p style="color: #999;">No pending requests</p>';
            return;
        }
        
        this.elevator.requests.forEach((request, index) => {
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
    
    reset() {
        this.elevator.reset();
        this.elevator.requests = [];
        
        for (let i = 0; i < this.numFloors; i++) {
            document.getElementById(`people-floor-${i}`).innerHTML = '';
        }
        
        const elevatorElement = document.getElementById('elevator');
        elevatorElement.style.bottom = '0px';
        document.getElementById('floorIndicator').textContent = '0';
        
        this.updateStats();
        this.updateRequestsList();
        this.updateRidersDisplay();
    }
    
    getMaxFloorNeeded() {
        let maxFloor = this.elevator.currentFloor;
        
        this.elevator.requests.forEach(request => {
            if (request.currentFloor > maxFloor) maxFloor = request.currentFloor;
            if (request.dropOffFloor > maxFloor) maxFloor = request.dropOffFloor;
        });
        
        this.elevator.riders.forEach(rider => {
            if (rider.dropOffFloor > maxFloor) maxFloor = rider.dropOffFloor;
        });
        
        return maxFloor;
    }
    
    getMinFloorNeeded() {
        let minFloor = this.elevator.currentFloor;
        
        this.elevator.requests.forEach(request => {
            if (request.currentFloor < minFloor) minFloor = request.currentFloor;
            if (request.dropOffFloor < minFloor) minFloor = request.dropOffFloor;
        });
        
        this.elevator.riders.forEach(rider => {
            if (rider.dropOffFloor < minFloor) minFloor = rider.dropOffFloor;
        });
        
        return minFloor;
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

new ElevatorVisualization();
