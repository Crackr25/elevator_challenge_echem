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
    // SCAN algorithm: Pick up everyone in one direction, then service all drop-offs
    if (this.requests.length === 0) return;

    // Sort requests by pickup floor
    this.requests.sort((a, b) => a.currentFloor - b.currentFloor);

    const lowestPickup = this.requests[0].currentFloor;
    const highestPickup = this.requests[this.requests.length - 1].currentFloor;

    // Determine best direction to start
    const distanceToLowest = Math.abs(this.currentFloor - lowestPickup);
    const distanceToHighest = Math.abs(this.currentFloor - highestPickup);

    if (distanceToLowest <= distanceToHighest) {
      // Start by going up - pick up everyone from lowest to highest
      this.sweepOptimizedPickupAll(lowestPickup, highestPickup, "up");
    } else {
      // Start by going down - pick up everyone from highest to lowest
      this.sweepOptimizedPickupAll(highestPickup, lowestPickup, "down");
    }

    this.checkReturnToLoby() && this.returnToLoby();
  }  sweepOptimizedPickupAll(startFloor, endFloor, direction) {
    // Phase 1: Pick up everyone by sweeping from startFloor to endFloor
    while (this.requests.length > 0) {
      if (direction === "up") {
        const maxPickup = Math.max(...this.requests.map(r => r.currentFloor));
        if (this.currentFloor < maxPickup) {
          this.moveUp();
        } else {
          break; // All pickups done
        }
      } else {
        const minPickup = Math.min(...this.requests.map(r => r.currentFloor));
        if (this.currentFloor > minPickup) {
          this.moveDown();
        } else {
          break; // All pickups done
        }
      }
    }

    // Phase 2: Drop off everyone efficiently
    while (this.riders.length > 0) {
      const maxDropOff = Math.max(...this.riders.map(r => r.dropOffFloor));
      const minDropOff = Math.min(...this.riders.map(r => r.dropOffFloor));

      // Determine which direction to go based on current position
      if (this.currentFloor < minDropOff) {
        this.moveUp();
      } else if (this.currentFloor > maxDropOff) {
        this.moveDown();
      } else {
        // We're in the middle - continue in the current direction first
        if (direction === "up" && this.currentFloor < maxDropOff) {
          this.moveUp();
        } else if (direction === "down" && this.currentFloor > minDropOff) {
          this.moveDown();
        } else if (this.currentFloor < maxDropOff) {
          // Switch direction
          direction = "up";
          this.moveUp();
        } else if (this.currentFloor > minDropOff) {
          // Switch direction
          direction = "down";
          this.moveDown();
        } else {
          break;        }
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
