const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoute = require('./src/routes/auth.route.js');
const bakerRoute = require('./src/routes/baker.route.js');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());

// Routes
app.use('/api/auth', authRoute);
app.use('/api/bakers', bakerRoute);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
