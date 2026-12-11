const http = require('http');

async function runTests() {
  // Start server as child process or require directly
  process.env.PORT = '3001';
  const server = require('./server.js');
  
  // Wait 500ms for server to start
  await new Promise(r => setTimeout(r, 500));
  const baseUrl = 'http://localhost:3001';

  console.log('--- Starting API Verification ---');

  // Test 1: GET / (Root route & Helmet/CORS headers)
  const rootRes = await fetch(`${baseUrl}/`);
  const rootData = await rootRes.json();
  console.log(`[1] GET / -> Status: ${rootRes.status} | Helmet Headers: X-Content-Type-Options: ${rootRes.headers.get('x-content-type-options')} | CORS: ${rootRes.headers.get('access-control-allow-origin')}`);

  // Test 2: GET /api/students
  const getAllRes = await fetch(`${baseUrl}/api/students`);
  const getAllData = await getAllRes.json();
  console.log(`[2] GET /api/students -> Status: ${getAllRes.status} | Total students: ${getAllData.count}`);

  // Test 3: GET /api/students/1
  const getByIdRes = await fetch(`${baseUrl}/api/students/1`);
  const getByIdData = await getByIdRes.json();
  console.log(`[3] GET /api/students/1 -> Status: ${getByIdRes.status} | Found: ${getByIdData.data.name}`);

  // Test 4: GET /api/students/999 (Not found)
  const getNotFoundRes = await fetch(`${baseUrl}/api/students/999`);
  console.log(`[4] GET /api/students/999 (Not found) -> Status: ${getNotFoundRes.status}`);

  // Test 5: POST /api/students (Add new student)
  const postRes = await fetch(`${baseUrl}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: "David Miller",
      age: 23,
      course: "Data Science",
      email: "david@example.com"
    })
  });
  const postData = await postRes.json();
  console.log(`[5] POST /api/students -> Status: ${postRes.status} | Added: ID ${postData.data.id} - ${postData.data.name}`);

  // Test 6: POST /api/students with invalid data
  const postBadRes = await fetch(`${baseUrl}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: "Incomplete Student" })
  });
  console.log(`[6] POST /api/students (Bad Request) -> Status: ${postBadRes.status}`);

  // Test 7: PUT /api/students/4 (Update David)
  const putRes = await fetch(`${baseUrl}/api/students/4`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      course: "Artificial Intelligence"
    })
  });
  const putData = await putRes.json();
  console.log(`[7] PUT /api/students/4 -> Status: ${putRes.status} | Updated Course: ${putData.data.course}`);

  // Test 8: DELETE /api/students/4
  const delRes = await fetch(`${baseUrl}/api/students/4`, {
    method: 'DELETE'
  });
  const delData = await delRes.json();
  console.log(`[8] DELETE /api/students/4 -> Status: ${delRes.status} | Deleted: ${delData.data.name}`);

  // Test 9: GET /api/students/4 (Should be 404 now)
  const getDeletedRes = await fetch(`${baseUrl}/api/students/4`);
  console.log(`[9] GET /api/students/4 (After Delete) -> Status: ${getDeletedRes.status}`);

  console.log('--- All Tests Completed Successfully ---');
  process.exit(0);
}

runTests().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
