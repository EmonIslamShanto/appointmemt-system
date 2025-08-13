import { useState } from 'react';
import axios from 'axios';

const AppointmentForm = () => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [date, setDate] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        const newAppointment = { name, phone, date };

        try {
            const response = await axios.post('http://localhost:5000/appointments', newAppointment);
            alert('Appointment booked successfully!');
        } catch (error) {
            alert('Error booking appointment');
            console.error(error);
        }
    };

    return (
        <div>
            <h1>Book an Appointment</h1>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Enter your phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                />
                <input
                    type="datetime-local"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                />
                <button type="submit">Book Appointment</button>
            </form>
        </div>
    );
};

export default AppointmentForm;
