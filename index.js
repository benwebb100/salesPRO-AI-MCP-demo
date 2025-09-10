import express from 'express';
import dotenv from 'dotenv';
import Ajv from 'ajv';
import { authMiddleware } from './lib/auth.js';
import { requestLogger } from './lib/logger.js';
import { badRequest, internalError, gatewayTimeout } from './lib/errors.js';
import { bookAppointment, sendSms, sendEmail } from './lib/schemas.js';
import { bookWithCalCom } from './providers/booking_calcom.js';
import { sendSms as twilioSendSms } from './providers/sms_twilio.js';
import { sendEmail as sendgridSendEmail } from './providers/email_sendgrid.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(express.json());
app.use(requestLogger);
app.use(authMiddleware);

// Initialize AJV with required options
const ajv = new Ajv({ allErrors: true, strict: false });

// Tool definitions
const tools = [
  {
    name: 'book_appointment',
    description: 'Create a booking with Cal.com',
    json_schema: bookAppointment
  },
  {
    name: 'send_sms',
    description: 'Send an SMS via Twilio',
    json_schema: sendSms
  },
  {
    name: 'send_email',
    description: 'Send an email via SendGrid',
    json_schema: sendEmail
  }
];

// MCP Manifest endpoint
app.get('/mcp/manifest', (req, res) => {
  res.json({
    name: 'SalesPro Demo MCP',
    version: '0.1.0',
    tools
  });
});

// MCP Invoke endpoint
app.post('/mcp/invoke', async (req, res) => {
  try {
    const { tool, arguments: args } = req.body;

    if (!tool) {
      return res.status(400).json(badRequest('Missing required field: tool'));
    }

    if (!args) {
      return res.status(400).json(badRequest('Missing required field: arguments'));
    }

    // Find the tool schema
    const toolDef = tools.find(t => t.name === tool);
    if (!toolDef) {
      return res.status(400).json(badRequest(`Unknown tool: ${tool}`));
    }

    // Validate arguments
    const validate = ajv.compile(toolDef.json_schema);
    const valid = validate(args);
    
    if (!valid) {
      return res.status(400).json(badRequest('Invalid arguments', validate.errors));
    }

    // Route to appropriate provider
    let result;
    try {
      switch (tool) {
        case 'book_appointment':
          result = await bookWithCalCom(args);
          break;
        case 'send_sms':
          result = await twilioSendSms(args);
          break;
        case 'send_email':
          result = await sendgridSendEmail(args);
          break;
        default:
          return res.status(400).json(badRequest(`Unknown tool: ${tool}`));
      }
    } catch (error) {
      if (error.message.includes('timed out')) {
        return res.status(504).json(gatewayTimeout(error.message));
      }
      throw error;
    }

    res.json({
      ok: true,
      tool,
      result
    });

  } catch (error) {
    console.error('Error in /mcp/invoke:', error);
    res.status(500).json(internalError('Internal server error'));
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ ok: true });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json(internalError('Internal server error'));
});

// Start server
app.listen(PORT, () => {
  console.log(`SalesPro MCP Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`MCP Manifest: http://localhost:${PORT}/mcp/manifest`);
});
