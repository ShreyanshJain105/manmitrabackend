require('dotenv').config();
const twilio = require('twilio');
const axios = require('axios');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = new twilio(accountSid, authToken);

const BASE_URL = process.env.BASE_URL || 'https://manmitrabackend.onrender.com';
const fromNumber = process.env.TWILIO_FROM_NUMBER || '+18326622172';
const toNumberEnv = process.env.TO_NUMBER; // optional override
const sessionIdEnv = process.env.SESSION_ID; // optional: pick number from a session

async function resolveToNumber() {
  if (toNumberEnv) return toNumberEnv;
  if (!sessionIdEnv) throw new Error('Provide TO_NUMBER or SESSION_ID env var');
  const resp = await axios.get(`${BASE_URL}/api/session/${encodeURIComponent(sessionIdEnv)}`);
  if (!resp.data?.success || !resp.data?.phoneNumber) {
    throw new Error('No phoneNumber found for provided SESSION_ID');
  }
  return resp.data.phoneNumber;
}

(async () => {
  try {
    const toNumber = await resolveToNumber();
    console.log('Dialing:', toNumber);
    const call = await client.calls.create({
      url: `${process.env.BASE_URL || 'https://manmitrabackend.onrender.com'}/voice`,
      to: toNumber,
      from: fromNumber,
    });
    console.log('Call initiated, SID:', call.sid);
  } catch (err) {
    console.error('Call failed:', err.message);
  }
})();
