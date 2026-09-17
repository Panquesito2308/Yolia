const { Resend } = require("resend");

require("dotenv").config();

if (!process.env.RESEND_API_KEY) {
  console.warn("RESEND_API_KEY no está configurada");
}

const resend = new Resend(process.env.RESEND_API_KEY);

module.exports = resend;