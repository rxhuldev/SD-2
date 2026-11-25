
const express = require('express');
const path = require('path');
const db = require('./config/database');

const app = express();

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));

// Homepage
app.get('/', (req, res) => {
    res.render('index', {
        title: 'HouseMate',
        message: 'Find Your Ideal Student Housemate'
    });
});

app.get('/test-db', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT DATABASE() AS database_name');
        res.send(`Successfully connected to ${rows[0].database_name}`);
    } catch (error) {
        console.error(error);
        res.status(500).send('Database connection failed.');
    }
});


// Browse Housemates - READ data from MySQL
app.get('/housemates', async (req, res) => {
    try {
        const [housemates] = await db.query(`
            SELECT
                u.user_id,
                u.full_name,
                u.email,
                sp.university,
                sp.course,
                sp.age,
                sp.gender,
                sp.location,
                sp.monthly_budget,
                sp.bio,
                lp.cleanliness,
                lp.noise_level,
                lp.smoking,
                lp.pets,
                lp.social_habits
            FROM users u
            INNER JOIN student_profiles sp
                ON u.user_id = sp.user_id
            LEFT JOIN lifestyle_preferences lp
                ON sp.profile_id = lp.profile_id
            ORDER BY u.user_id
        `);

        res.render('housemates', {
            title: 'Browse Housemates',
            housemates: housemates
        });

    } catch (error) {
        console.error('Error retrieving housemates:', error);
        res.status(500).send('Unable to retrieve housemates.');
    }
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`HouseMate running at http://localhost:${PORT}`);
});
