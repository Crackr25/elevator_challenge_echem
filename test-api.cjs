// Quick API Test Script for Level 9
// Run this with: node test-api.cjs

const http = require('http');

const BASE_URL = 'http://localhost:3000';
let testsPassed = 0;
let testsFailed = 0;

function makeRequest(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE_URL);
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(url, options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    const parsed = body ? JSON.parse(body) : {};
                    resolve({ status: res.statusCode, data: parsed });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', reject);
        
        if (data) {
            req.write(JSON.stringify(data));
        }
        
        req.end();
    });
}

function assert(condition, testName) {
    if (condition) {
        console.log(`✅ PASS: ${testName}`);
        testsPassed++;
    } else {
        console.log(`❌ FAIL: ${testName}`);
        testsFailed++;
    }
}

async function runTests() {
    console.log('\n🚀 Testing Level 9 API Endpoints...\n');

    try {
        // Test 1: Get initial elevator state
        console.log('Test 1: GET /api/elevator');
        const state1 = await makeRequest('GET', '/api/elevator');
        assert(state1.status === 200, 'Should return 200 OK');
        assert(state1.data.currentFloor === 0, 'Current floor should be 0');
        assert(Array.isArray(state1.data.requests), 'Should have requests array');
        assert(Array.isArray(state1.data.riders), 'Should have riders array');

        // Test 2: Reset elevator
        console.log('\nTest 2: POST /api/elevator/reset');
        const reset = await makeRequest('POST', '/api/elevator/reset');
        assert(reset.status === 200, 'Should return 200 OK');
        assert(reset.data.currentFloor === 0, 'Should reset to floor 0');

        // Test 3: Add a request
        console.log('\nTest 3: POST /api/requests');
        const addReq = await makeRequest('POST', '/api/requests', {
            name: 'Alice',
            currentFloor: 2,
            dropOffFloor: 5
        });
        assert(addReq.status === 201, 'Should return 201 Created');
        assert(addReq.data.name === 'Alice', 'Should have correct name');
        assert(addReq.data.currentFloor === 2, 'Should have correct current floor');
        assert(addReq.data.dropOffFloor === 5, 'Should have correct drop-off floor');
        assert(addReq.data.id !== undefined, 'Should assign an ID');
        const requestId = addReq.data.id;

        // Test 4: Get all requests
        console.log('\nTest 4: GET /api/requests');
        const getReqs = await makeRequest('GET', '/api/requests');
        assert(getReqs.status === 200, 'Should return 200 OK');
        assert(getReqs.data.length === 1, 'Should have 1 request');
        assert(getReqs.data[0].name === 'Alice', 'Request should be Alice');

        // Test 5: Add a rider
        console.log('\nTest 5: POST /api/riders');
        const addRider = await makeRequest('POST', '/api/riders', {
            name: 'Bob',
            currentFloor: 3,
            dropOffFloor: 7
        });
        assert(addRider.status === 201, 'Should return 201 Created');
        assert(addRider.data.name === 'Bob', 'Should have correct name');
        const riderId = addRider.data.id;

        // Test 6: Get all riders
        console.log('\nTest 6: GET /api/riders');
        const getRiders = await makeRequest('GET', '/api/riders');
        assert(getRiders.status === 200, 'Should return 200 OK');
        assert(getRiders.data.length === 1, 'Should have 1 rider');
        assert(getRiders.data[0].name === 'Bob', 'Rider should be Bob');

        // Test 7: Update elevator floor
        console.log('\nTest 7: PUT /api/elevator/floor');
        const updateFloor = await makeRequest('PUT', '/api/elevator/floor', {
            currentFloor: 3
        });
        assert(updateFloor.status === 200, 'Should return 200 OK');
        assert(updateFloor.data.currentFloor === 3, 'Floor should be updated to 3');

        // Test 8: Update elevator stats
        console.log('\nTest 8: PUT /api/elevator/stats');
        const updateStats = await makeRequest('PUT', '/api/elevator/stats', {
            stops: 2,
            floorsTraversed: 5
        });
        assert(updateStats.status === 200, 'Should return 200 OK');
        assert(updateStats.data.stops === 2, 'Stops should be 2');
        assert(updateStats.data.floorsTraversed === 5, 'Floors traversed should be 5');

        // Test 9: Verify state persists
        console.log('\nTest 9: Verify state updated');
        const state2 = await makeRequest('GET', '/api/elevator');
        assert(state2.data.currentFloor === 3, 'Floor should still be 3');
        assert(state2.data.stops === 2, 'Stops should still be 2');
        assert(state2.data.floorsTraversed === 5, 'Floors traversed should still be 5');
        assert(state2.data.requests.length === 1, 'Should still have 1 request');
        assert(state2.data.riders.length === 1, 'Should still have 1 rider');

        // Test 10: Delete request by ID
        console.log('\nTest 10: DELETE /api/requests/:id');
        const delReq = await makeRequest('DELETE', `/api/requests/${requestId}`);
        assert(delReq.status === 200, 'Should return 200 OK');
        assert(delReq.data.id === requestId, 'Should return deleted request');

        // Test 11: Delete rider by ID
        console.log('\nTest 11: DELETE /api/riders/:id');
        const delRider = await makeRequest('DELETE', `/api/riders/${riderId}`);
        assert(delRider.status === 200, 'Should return 200 OK');
        assert(delRider.data.id === riderId, 'Should return deleted rider');

        // Test 12: Add multiple requests
        console.log('\nTest 12: Add multiple requests');
        await makeRequest('POST', '/api/requests', { name: 'Charlie', currentFloor: 1, dropOffFloor: 4 });
        await makeRequest('POST', '/api/requests', { name: 'Diana', currentFloor: 3, dropOffFloor: 6 });
        const multiReqs = await makeRequest('GET', '/api/requests');
        assert(multiReqs.data.length === 2, 'Should have 2 requests');

        // Test 13: Delete requests by floor
        console.log('\nTest 13: DELETE /api/requests/floor/:floor');
        const delByFloor = await makeRequest('DELETE', '/api/requests/floor/1');
        assert(delByFloor.status === 200, 'Should return 200 OK');
        const afterDel = await makeRequest('GET', '/api/requests');
        assert(afterDel.data.length === 1, 'Should have 1 request left');

        // Test 14: Final reset
        console.log('\nTest 14: Final reset');
        const finalReset = await makeRequest('POST', '/api/elevator/reset');
        assert(finalReset.data.requests.length === 0, 'Requests should be empty');
        assert(finalReset.data.riders.length === 0, 'Riders should be empty');
        assert(finalReset.data.currentFloor === 0, 'Should be at floor 0');

        // Summary
        console.log('\n' + '='.repeat(50));
        console.log(`✅ Tests Passed: ${testsPassed}`);
        console.log(`❌ Tests Failed: ${testsFailed}`);
        console.log('='.repeat(50));

        if (testsFailed === 0) {
            console.log('\n🎉 All tests passed! Level 9 API is working correctly!\n');
        } else {
            console.log('\n⚠️  Some tests failed. Check your API implementation.\n');
            process.exit(1);
        }

    } catch (error) {
        console.error('\n❌ Error running tests:', error.message);
        console.error('\n⚠️  Make sure the backend server is running on port 3000!');
        console.error('   Run: npm run backend\n');
        process.exit(1);
    }
}

runTests();
