export const bookAppointment = {
  type: "object",
  properties: {
    customer_name: { type: "string" },
    customer_phone: { type: "string" },
    service: { type: "string" },
    start_time_iso: { type: "string", format: "date-time" },
    duration_min: { type: "integer", minimum: 5 },
    notes: { type: "string" }
  },
  required: ["customer_name", "service", "start_time_iso", "duration_min"],
  additionalProperties: false
};

export const sendSms = {
  type: "object",
  properties: {
    to: { type: "string" },
    body: { type: "string", maxLength: 900 }
  },
  required: ["to", "body"],
  additionalProperties: false
};

export const sendEmail = {
  type: "object",
  properties: {
    to: { type: "string", format: "email" },
    subject: { type: "string" },
    html: { type: "string" }
  },
  required: ["to", "subject", "html"],
  additionalProperties: false
};
