import { sendSms } from './providers/sms_twilio.js';

try {
  const result = await sendSms({ to: '+1234567890', body: 'Test message' });
  console.log('Success:', result);
} catch (error) {
  console.error('Error:', error.message);
}
