const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(express.json());


app.get('/', (req, res) => {
  res.json({ message: 'Booking API Server is running!' });
});


app.use('/api/users', require('./routes/users'));
app.use('/api/houses', require('./routes/houses'));
app.use('/api/images', require('./routes/images'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/amenities', require('./routes/amenities'));
app.use('/api/bookings', require('./routes/bookings'));

// Start Server
app.listen(PORT, () => {
  console.log(`Server connected and listening on port ${PORT}`);
});
