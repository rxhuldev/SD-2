
require('dotenv').config();

const express = require('express');
const path = require('path');
const db = require('./config/database');
const housemateRoutes = require('./routes/housemateRoutes');

const app = express();

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Homepage
app.get('/', (req, res) => {
    res.render('index', {
        title: 'HouseMate',
        message: 'Find Your Ideal Student Housemate'
    });
});

// Test MySQL connection
app.get('/test-db', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT DATABASE() AS database_name'
        );

        res.send(`Successfully connected to ${rows[0].database_name}`);

    } catch (error) {
        console.error(error);
        res.status(500).send('Database connection failed.');
    }
});

// Housemate MVC routes
app.use('/housemates', housemateRoutes);

// Start server
const PORT = process.env.PORT || 3000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`HouseMate running at http://localhost:${PORT}`);
    });
}

module.exports = app;
