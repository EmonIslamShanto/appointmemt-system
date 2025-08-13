const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const Twilio = require('twilio');
const dotenv = require('dotenv');
const cron = require('node-cron');
const cors = require('cors');  // <-- Import CORS

dotenv.config();

const app = express();

// Enable CORS for all domains (you can customize it later for specific domains)
app.use(cors({
    origin: 'http://localhost:5173', // <-- Specify allowed origin(s)
}));
 // <-- Use CORS middleware

app.use(bodyParser.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log('MongoDB connection error:', err));

// Twilio client
const client = new Twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Appointment Schema
const appointmentSchema = new mongoose.Schema({
    name: String,
    phone: String,
    date: Date,
    messageSent: { type: Boolean, default: false }
});

const Appointment = mongoose.model('Appointment', appointmentSchema);

// Create Appointment Endpoint
app.post('/appointments', async (req, res) => {
    const { name, phone, date } = req.body;
    const appointment = new Appointment({ name, phone, date });
    await appointment.save();
    res.status(201).json({ message: 'Appointment booked successfully!' });

    // Send confirmation SMS/WhatsApp
    sendMessage(phone, `Hi ${name}, your appointment is confirmed for ${date}`);
});

// Send SMS or WhatsApp message function
// const sendMessage = (to, message) => {
//     client.messages.create({
//         body: message,
//         from: process.env.TWILIO_PHONE_NUMBER,
//         to: to // for WhatsApp: 'whatsapp:' + to
//     })
//     .then((message) => console.log('Message sent:', message.sid))
//     .catch((err) => console.error('Error sending message:', err));
// };

const sendMessage = (to, message) => {
    client.messages.create({
        body: message,
        from: 'whatsapp:+14155238886',  // Your Twilio WhatsApp number
        to: 'whatsapp:' + to  // The recipient's WhatsApp number
    })
    .then((message) => console.log('WhatsApp message sent:', message.sid))
    .catch((err) => console.error('Error sending WhatsApp message:', err));
};

// Appointment Reminder - Cron job (daily reminder at 9:00 AM)
cron.schedule('0 9 * * *', async () => {
    const appointments = await Appointment.find({ date: { $gte: new Date() }, messageSent: false });
    appointments.forEach(async (appointment) => {
        const { name, phone, date } = appointment;
        sendMessage(phone, `Reminder: Your appointment is at ${date}`);
        appointment.messageSent = true;
        await appointment.save();
    });
});

// Start server
const port = 5000;
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
