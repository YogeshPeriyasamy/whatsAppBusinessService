import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = 'https://graph.facebook.com/v18.0';//basic url 
const PHONE_NUMBER_ID:string = process.env.WA_PHONE_NUMBER_ID!;
const ACCESS_TOKEN:string = process.env.WA_ACCESS_TOKEN!;

interface MessagePayload {
  to: string;
  type: string;
  text: { body: string };
}

//to send a message to single account
export function sendSingleMessage(to: string, message: string) {
  const payload: MessagePayload = {
    to,
    type: 'text',
    text: { body: message },
  };
  return axios.post(
    `${API_URL}/${PHONE_NUMBER_ID}/messages`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    }
  );
}

// to send message to group of people
export function sendBulkMessages(recipients: string[], message: string) {
  return Promise.all(recipients.map(to => sendSingleMessage(to, message)));
}

//to schedule  a message delivery with delay
export function sendScheduleMessages(
  recipients: string[],
  message: string,
  sendAt: Date
) {
  const delay = sendAt.getTime() - new Date().getTime(); // to calculate the delay time for settimeout
  if (delay < 0) throw new Error('Scheduled time is not correct');
  return new Promise(resolve => {
    setTimeout(() => resolve(sendBulkMessages(recipients, message)), delay);
  });
}
