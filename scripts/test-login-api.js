/**
 * Test Login API
 * 
 * This tests the login API endpoint directly.
 * Run: node scripts/test-login-api.js
 */

const http = require('http');

const testData = {
  email: 'student@gdsc.com',
  password: 'password123'
};

const postData = JSON.stringify(testData);

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('🧪 Testing login API endpoint...\n');
console.log('Make sure your server is running (npm run dev)\n');

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log(`Headers:`, res.headers);

  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('\nResponse:');
    try {
      const json = JSON.parse(data);
      console.log(JSON.stringify(json, null, 2));
      
      if (res.statusCode === 200) {
        console.log('\n✅ Login API is working!');
      } else {
        console.log('\n❌ Login API returned an error');
      }
    } catch (e) {
      console.log(data);
    }
  });
});

req.on('error', (error) => {
  console.error('\n❌ Error connecting to server:');
  console.error(error.message);
  console.error('\n💡 Make sure:');
  console.error('   1. Server is running: npm run dev');
  console.error('   2. Server is on port 3000');
});

req.write(postData);
req.end();





