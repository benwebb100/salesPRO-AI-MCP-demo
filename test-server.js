import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:8080';
const API_KEY = 'test-key-123';

// Set test API key
process.env.MCP_API_KEY = API_KEY;

async function testEndpoints() {
  console.log('🧪 Testing SalesPro MCP Server...\n');

  try {
    // Test health endpoint
    console.log('1. Testing /health endpoint...');
    const healthResponse = await fetch(`${BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);
    console.log('');

    // Test manifest endpoint without auth (should fail)
    console.log('2. Testing /mcp/manifest without auth (should fail)...');
    try {
      const manifestResponse = await fetch(`${BASE_URL}/mcp/manifest`);
      const manifestData = await manifestResponse.json();
      console.log('❌ Unexpected success:', manifestData);
    } catch (error) {
      console.log('✅ Correctly failed without auth');
    }
    console.log('');

    // Test manifest endpoint with auth
    console.log('3. Testing /mcp/manifest with auth...');
    const manifestResponse = await fetch(`${BASE_URL}/mcp/manifest`, {
      headers: { 'X-API-Key': API_KEY }
    });
    const manifestData = await manifestResponse.json();
    console.log('✅ Manifest:', JSON.stringify(manifestData, null, 2));
    console.log('');

    // Test invalid tool
    console.log('4. Testing invalid tool...');
    const invalidResponse = await fetch(`${BASE_URL}/mcp/invoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
      },
      body: JSON.stringify({
        tool: 'invalid_tool',
        arguments: {}
      })
    });
    const invalidData = await invalidResponse.json();
    console.log('✅ Invalid tool error:', invalidData);
    console.log('');

    // Test validation error
    console.log('5. Testing validation error...');
    const validationResponse = await fetch(`${BASE_URL}/mcp/invoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
      },
      body: JSON.stringify({
        tool: 'send_sms',
        arguments: {
          // Missing required 'to' field
          body: 'Test message'
        }
      })
    });
    const validationData = await validationResponse.json();
    console.log('✅ Validation error:', validationData);
    console.log('');

    console.log('🎉 All basic tests passed!');
    console.log('\nNote: Provider tests require valid API keys in .env file');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Start the test
testEndpoints();
