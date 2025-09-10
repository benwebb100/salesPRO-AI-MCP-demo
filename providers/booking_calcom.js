import fetch from 'node-fetch';

const CALCOM_API_URL = 'https://api.cal.com/v2/bookings';
const TIMEOUT_MS = 7000;

export const bookWithCalCom = async (args) => {
  const {
    customer_name,
    customer_phone,
    service,
    start_time_iso,
    duration_min,
    notes
  } = args;

  const payload = {
    eventTypeId: process.env.CALCOM_EVENT_TYPE_ID,
    start: start_time_iso,
    attendees: [{
      name: customer_name,
      email: process.env.FALLBACK_EMAIL
    }],
    metadata: {
      customer_phone,
      service
    },
    notes: notes || '',
    duration: duration_min
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(CALCOM_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.CALCOM_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Cal.com API error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();
    return {
      booking_id: result.id,
      status: result.status,
      start_time: result.startTime,
      end_time: result.endTime,
      attendees: result.attendees
    };
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      throw new Error('Cal.com booking request timed out');
    }
    
    throw new Error(`Failed to create Cal.com booking: ${error.message}`);
  }
};
