const express = require('express');
const cors = require('cors');

require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());

// ✅ FIX PATH
const authRoutes = require('./routes/authRoutes');

app.use('/', authRoutes);

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});