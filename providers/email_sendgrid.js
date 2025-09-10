import sgMail from '@sendgrid/mail';

const TIMEOUT_MS = 7000;

export const sendEmail = async (args) => {
  const { to, subject, html } = args;

  // Initialize SendGrid only when needed
  if (!process.env.SENDGRID_API_KEY) {
    throw new Error('SendGrid API key not configured');
  }

  sgMail.setApiKey(process.env.SENDGRID_API_KEY);

  const msg = {
    to,
    from: process.env.SENDGRID_FROM,
    subject,
    html
  };

  try {
    const response = await Promise.race([
      sgMail.send(msg),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('SendGrid email request timed out')), TIMEOUT_MS)
      )
    ]);

    return {
      status: response[0].statusCode,
      requestId: response[0].headers['x-message-id'],
      to: response[0].to,
      subject: response[0].subject
    };
  } catch (error) {
    throw new Error(`Failed to send email: ${error.message}`);
  }
};
