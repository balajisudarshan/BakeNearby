const express = require('express')
const cors = require('cors')
require('dotenv').config()
const authRoute = require('./src/routes/auth.route.js')
const app = express()
const PORT = process.env.PORT
app.use(express.json())
app.use(cors())
app.use('/api/auth', authRoute)
app.listen(PORT, () => {
    console.log(`Server running on port${PORT} `)
})