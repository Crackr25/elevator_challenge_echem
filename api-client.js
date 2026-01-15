const API_BASE_URL = 'http://localhost:3000/api';

export class ElevatorAPI {
    static async getElevatorState() {
        const response = await fetch(`${API_BASE_URL}/elevator`);
        return response.json();
    }

    static async getRequests() {
        const response = await fetch(`${API_BASE_URL}/requests`);
        return response.json();
    }

    static async addRequest(name, currentFloor, dropOffFloor) {
        const response = await fetch(`${API_BASE_URL}/requests`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, currentFloor, dropOffFloor })
        });
        return response.json();
    }

    static async deleteRequest(id) {
        const response = await fetch(`${API_BASE_URL}/requests/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    }

    static async deleteRequestsByFloor(floor) {
        const response = await fetch(`${API_BASE_URL}/requests/floor/${floor}`, {
            method: 'DELETE'
        });
        return response.json();
    }

    static async getRiders() {
        const response = await fetch(`${API_BASE_URL}/riders`);
        return response.json();
    }

    static async addRider(name, currentFloor, dropOffFloor) {
        const response = await fetch(`${API_BASE_URL}/riders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, currentFloor, dropOffFloor })
        });
        return response.json();
    }

    static async deleteRider(id) {
        const response = await fetch(`${API_BASE_URL}/riders/${id}`, {
            method: 'DELETE'
        });
        return response.json();
    }

    static async deleteRidersByFloor(floor) {
        const response = await fetch(`${API_BASE_URL}/riders/floor/${floor}`, {
            method: 'DELETE'
        });
        return response.json();
    }

    static async updateFloor(currentFloor) {
        const response = await fetch(`${API_BASE_URL}/elevator/floor`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ currentFloor })
        });
        return response.json();
    }

    static async updateStats(stops, floorsTraversed) {
        const response = await fetch(`${API_BASE_URL}/elevator/stats`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ stops, floorsTraversed })
        });
        return response.json();
    }

    static async resetElevator() {
        const response = await fetch(`${API_BASE_URL}/elevator/reset`, {
            method: 'POST'
        });
        return response.json();
    }
}
