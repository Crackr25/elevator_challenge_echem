export default class Elevator {
  constructor() {
    this.currentFloor = 0;
    this.stops = 0;
    this.floorsTraversed = 0;
    this.requests = [];
    this.riders = [];
  }

  dispatch() {
    this.requests.forEach((request) => {
      if (this.riders.length || this.requests.length) {
        this.goToFloor(request);
      }
    });
  }

  dispatchOptimized() {
    // SCAN algorithm: process requests in one sweep to minimize backtracking
    if (this.requests.length === 0) return;

    this.requests.sort((a, b) => a.currentFloor - b.currentFloor);

    const lowestRequest = this.requests[0].currentFloor;
    const highestRequest = this.requests[this.requests.length - 1].currentFloor;

    const distanceToLowest = Math.abs(this.currentFloor - lowestRequest);
    const distanceToHighest = Math.abs(this.currentFloor - highestRequest);

    if (distanceToLowest <= distanceToHighest) {
      this.sweepOptimized(lowestRequest, highestRequest, "up");
    } else {
      this.sweepOptimized(highestRequest, lowestRequest, "down");
    }

    this.checkReturnToLoby() && this.returnToLoby();
  }

  sweepOptimized(targetFloor, finalFloor, direction) {
    while (this.currentFloor !== targetFloor) {
      if (targetFloor > this.currentFloor) {
        this.moveUp();
      } else {
        this.moveDown();
      }
    }

    while (this.currentFloor !== finalFloor || this.riders.length > 0) {
      if (direction === "up") {
        const maxNeeded = this.getMaxFloorNeeded();
        if (this.currentFloor < maxNeeded) {
          this.moveUp();
        } else if (this.riders.length > 0) {
          const maxRider = Math.max(...this.riders.map((r) => r.dropOffFloor));
          if (this.currentFloor < maxRider) {
            this.moveUp();
          } else {
            break;
          }
        } else {
          break;
        }
      } else {
        const minNeeded = this.getMinFloorNeeded();
        if (this.currentFloor > minNeeded) {
          this.moveDown();
        } else if (this.riders.length > 0) {
          const minRider = Math.min(...this.riders.map((r) => r.dropOffFloor));
          if (this.currentFloor > minRider) {
            this.moveDown();
          } else {
            break;
          }
        } else {
          break;
        }
      }
    }
  }

  getMaxFloorNeeded() {
    let maxFloor = this.currentFloor;

    this.requests.forEach((request) => {
      if (request.currentFloor > maxFloor) {
        maxFloor = request.currentFloor;
      }
      if (request.dropOffFloor > maxFloor) {
        maxFloor = request.dropOffFloor;
      }
    });

    this.riders.forEach((rider) => {
      if (rider.dropOffFloor > maxFloor) {
        maxFloor = rider.dropOffFloor;
      }
    });

    return maxFloor;
  }

  getMinFloorNeeded() {
    let minFloor = this.currentFloor;

    this.requests.forEach((request) => {
      if (request.currentFloor < minFloor) {
        minFloor = request.currentFloor;
      }
      if (request.dropOffFloor < minFloor) {
        minFloor = request.dropOffFloor;
      }
    });

    this.riders.forEach((rider) => {
      if (rider.dropOffFloor < minFloor) {
        minFloor = rider.dropOffFloor;
      }
    });

    return minFloor;
  }

  goToFloor(person) {
    //pickup person
    while (this.currentFloor !== person.currentFloor) {
      if (person.currentFloor > this.currentFloor) {
        this.moveUp();
      } else {
        this.moveDown();
      }
    }

    //drop off people
    this.riders.forEach((rider) => {
      while (
        this.currentFloor !== rider.dropOffFloor &&
        this.riders.length > 0
      ) {
        if (rider.dropOffFloor > this.currentFloor) {
          this.moveUp();
        } else {
          this.moveDown();
        }
      }
    });

    //check if the elevator should return to the loby
    this.checkReturnToLoby() && this.returnToLoby();
  }

  moveUp() {
    this.currentFloor++;
    this.floorsTraversed++;
    if (this.hasStop()) {
      this.stops++;
    }
  }

  moveDown() {
    if (this.currentFloor > 0) {
      this.currentFloor--;
      this.floorsTraversed++;
      if (this.hasStop()) {
        this.stops++;
      }
    }
  }

  hasStop() {
    return (this.hasPickup() || this.hasDropoff()) && this.floorsTraversed > 0;
  }

  hasPickup() {
    const pickups = this.requests.filter(
      (request) => request.currentFloor === this.currentFloor
    );
    const hasPickup = pickups.length ? true : false;

    this.requests = this.requests.filter(
      (request) => request.currentFloor !== this.currentFloor
    );
    pickups.forEach((pickup) => this.riders.push(pickup));

    return hasPickup;
  }

  hasDropoff() {
    const dropOffs = this.riders.filter(
      (rider) => rider.dropOffFloor === this.currentFloor
    );
    const hasDropoff = dropOffs.length ? true : false;

    this.riders = this.riders.filter(
      (rider) => rider.dropOffFloor !== this.currentFloor
    );

    return hasDropoff;
  }

  checkReturnToLoby() {
    if (new Date().getHours() < 12 && !this.riders.length) {
      return true;
    }

    return false;
  }

  returnToLoby() {
    while (this.currentFloor > 0) {
      this.moveDown();
    }
  }

  reset() {
    this.currentFloor = 0;
    this.stops = 0;
    this.floorsTraversed = 0;
    this.riders = [];
  }
}
