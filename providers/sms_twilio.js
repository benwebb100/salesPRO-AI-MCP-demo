import twilio from 'twilio';

const TIMEOUT_MS = 7000;

export const sendSms = async (args) => {
  const { to, body } = args;

  // Initialize client only when needed
  if (!process.env.TWILIO_SID || !process.env.TWILIO_TOKEN) {
    throw new Error('Twilio credentials not configured');
  }

  const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);

  try {
    const message = await Promise.race([
      client.messages.create({
        to,
        from: process.env.TWILIO_FROM,
        body
      }),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Twilio SMS request timed out')), TIMEOUT_MS)
      )
    ]);

    return {
      sid: message.sid,
      status: message.status,
      to: message.to,
      from: message.from
    };
  } catch (error) {
    throw new Error(`Failed to send SMS: ${error.message}`);
  }
};
