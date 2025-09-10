# SalesPro Demo MCP Server

A minimal, production-ready MCP (Model Context Protocol) server for Retail AI, providing three core tools: appointment booking (Cal.com), SMS sending (Twilio), and email sending (SendGrid).

## Features

- **Book Appointments**: Create bookings via Cal.com API
- **Send SMS**: Send text messages via Twilio
- **Send Email**: Send HTML emails via SendGrid
- **JSON Schema Validation**: Robust input validation with AJV
- **API Key Authentication**: Secure access with X-API-Key header
- **Request Logging**: Comprehensive logging with PII redaction
- **Timeout Handling**: 7-second timeouts for all provider calls
- **Error Handling**: Consistent error responses

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your API keys and configuration
   ```

3. **Start the server**:
   ```bash
   npm start
   # or for development
   npm run dev
   ```

4. **Test the health endpoint**:
   ```bash
   curl http://localhost:8080/health
   ```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MCP_API_KEY` | API key for authentication | Yes |
| `CALCOM_API_KEY` | Cal.com API key | For bookings |
| `CALCOM_EVENT_TYPE_ID` | Cal.com event type ID | For bookings |
| `FALLBACK_EMAIL` | Fallback email for bookings | For bookings |
| `TWILIO_SID` | Twilio Account SID | For SMS |
| `TWILIO_TOKEN` | Twilio Auth Token | For SMS |
| `TWILIO_FROM` | Twilio phone number | For SMS |
| `SENDGRID_API_KEY` | SendGrid API key | For email |
| `SENDGRID_FROM` | From email address | For email |
| `PORT` | Server port (default: 8080) | No |

## API Endpoints

### GET /health
Health check endpoint (no authentication required).

**Response:**
```json
{ "ok": true }
```

### GET /mcp/manifest
Returns the MCP tool manifest (requires authentication).

**Headers:**
- `X-API-Key`: Your MCP API key

**Response:**
```json
{
  "name": "SalesPro Demo MCP",
  "version": "0.1.0",
  "tools": [
    {
      "name": "book_appointment",
      "description": "Create a booking with Cal.com",
      "json_schema": { ... }
    },
    {
      "name": "send_sms", 
      "description": "Send an SMS via Twilio",
      "json_schema": { ... }
    },
    {
      "name": "send_email",
      "description": "Send an email via SendGrid", 
      "json_schema": { ... }
    }
  ]
}
```

### POST /mcp/invoke
Invoke a tool (requires authentication).

**Headers:**
- `X-API-Key`: Your MCP API key
- `Content-Type`: application/json

**Request Body:**
```json
{
  "tool": "tool_name",
  "arguments": { ... }
}
```

**Success Response:**
```json
{
  "ok": true,
  "tool": "tool_name",
  "result": { ... }
}
```

**Error Response:**
```json
{
  "error": "error_code",
  "message": "Human readable message",
  "details": [ ... ]
}
```

## Tool Schemas

### book_appointment
```json
{
  "customer_name": "string",
  "customer_phone": "string", 
  "service": "string",
  "start_time_iso": "string (ISO 8601)",
  "duration_min": "integer (min: 5)",
  "notes": "string"
}
```

### send_sms
```json
{
  "to": "string (phone number)",
  "body": "string (max: 900 chars)"
}
```

### send_email
```json
{
  "to": "string (email)",
  "subject": "string",
  "html": "string"
}
```

## Testing Examples

### Get Manifest
```bash
curl -H "X-API-Key: $MCP_API_KEY" \
  https://your-render-url.com/mcp/manifest
```

### Send SMS
```bash
curl -X POST https://your-render-url.com/mcp/invoke \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $MCP_API_KEY" \
  -d '{
    "tool": "send_sms",
    "arguments": {
      "to": "+614XXXXXXX",
      "body": "Test from SalesPro MCP"
    }
  }'
```

### Send Email
```bash
curl -X POST https://your-render-url.com/mcp/invoke \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $MCP_API_KEY" \
  -d '{
    "tool": "send_email",
    "arguments": {
      "to": "you@example.com",
      "subject": "Hello from SalesPro",
      "html": "<h1>Hello!</h1><p>This is a test email from SalesPro MCP.</p>"
    }
  }'
```

### Book Appointment
```bash
curl -X POST https://your-render-url.com/mcp/invoke \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $MCP_API_KEY" \
  -d '{
    "tool": "book_appointment",
    "arguments": {
      "customer_name": "Ben Webb",
      "customer_phone": "+614XXXXXXX",
      "service": "Consultation",
      "start_time_iso": "2025-09-12T01:00:00.000Z",
      "duration_min": 30,
      "notes": "Demo booking from SalesPro MCP"
    }
  }'
```

## Deployment on Render

1. **Create a new Web Service** from your GitHub repository
2. **Build Command**: (leave empty)
3. **Start Command**: `node index.js`
4. **Environment Variables**: Copy from `.env.example` and set your values
5. **Deploy** and verify endpoints

### Post-Deployment Verification

```bash
# Health check
curl https://your-app.onrender.com/health

# Manifest (replace with your API key)
curl -H "X-API-Key: your-api-key" \
  https://your-app.onrender.com/mcp/manifest
```

## Retail AI Integration

1. In Retail AI, go to **Add MCP**
2. **Name**: `SalesPro Demo MCP`
3. **URL**: `https://your-render-url.com`
4. **Headers**: `X-API-Key: your-mcp-api-key`
5. **Test** calling tools from the agent

## Error Codes

- `unauthorized`: Missing or invalid X-API-Key
- `invalid_args`: Request validation failed
- `internal_error`: Server error
- `gateway_timeout`: Provider request timed out

## Future Extensions

- [ ] Add `list_slots` tool for Cal.com
- [ ] Add `cancel_booking` and `reschedule_booking` tools
- [ ] Implement per-client routing with `X-Client-Id` header
- [ ] Replace API key auth with signed requests or mTLS
- [ ] Add request rate limiting
- [ ] Implement idempotency key storage

## License

MIT
