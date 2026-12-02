
const db = require('../config/database');
const bcrypt = require('bcrypt');

class Housemate {

    // READ all housemates
    static async getAll() {
        const [rows] = await db.query(`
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

        return rows;
    }

    // READ one housemate
    static async findById(id) {
        const [rows] = await db.query(`
            SELECT
                u.user_id,
                u.full_name,
                u.email,
                sp.profile_id,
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
            WHERE u.user_id = ?
        `, [id]);

        return rows[0];
    }

    // CREATE a new housemate
    static async create(data) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            const hashedPassword = await bcrypt.hash(data.password, 12);

            const [user] = await connection.query(`
                INSERT INTO users (full_name, email, password)
                VALUES (?, ?, ?)
            `, [
                data.full_name,
                data.email,
                hashedPassword
            ]);

            const [profile] = await connection.query(`
                INSERT INTO student_profiles
                (user_id, university, course, age, gender,
                 location, monthly_budget, bio)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                user.insertId,
                data.university,
                data.course || null,
                data.age || null,
                data.gender || null,
                data.location,
                data.monthly_budget,
                data.bio || null
            ]);

            await connection.query(`
                INSERT INTO lifestyle_preferences
                (profile_id, cleanliness, noise_level,
                 smoking, pets, social_habits)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [
                profile.insertId,
                data.cleanliness || null,
                data.noise_level || null,
                data.smoking || null,
                data.pets || null,
                data.social_habits || null
            ]);

            await connection.commit();

            return user.insertId;

        } catch (error) {
            await connection.rollback();
            throw error;

        } finally {
            connection.release();
        }
    }

    // UPDATE an existing housemate
    static async update(id, data) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            const [existing] = await connection.query(`
                SELECT u.user_id, sp.profile_id
                FROM users u
                INNER JOIN student_profiles sp
                    ON u.user_id = sp.user_id
                WHERE u.user_id = ?
            `, [id]);

            if (existing.length === 0) {
                throw new Error('Housemate not found');
            }

            const profileId = existing[0].profile_id;

            await connection.query(`
                UPDATE users
                SET full_name = ?, email = ?
                WHERE user_id = ?
            `, [
                data.full_name,
                data.email,
                id
            ]);

            await connection.query(`
                UPDATE student_profiles
                SET university = ?,
                    course = ?,
                    age = ?,
                    gender = ?,
                    location = ?,
                    monthly_budget = ?,
                    bio = ?
                WHERE profile_id = ?
            `, [
                data.university,
                data.course || null,
                data.age || null,
                data.gender || null,
                data.location,
                data.monthly_budget,
                data.bio || null,
                profileId
            ]);

            const [preferences] = await connection.query(`
                SELECT preference_id
                FROM lifestyle_preferences
                WHERE profile_id = ?
            `, [profileId]);

            const preferenceData = [
                data.cleanliness || null,
                data.noise_level || null,
                data.smoking || null,
                data.pets || null,
                data.social_habits || null
            ];

            if (preferences.length > 0) {
                await connection.query(`
                    UPDATE lifestyle_preferences
                    SET cleanliness = ?,
                        noise_level = ?,
                        smoking = ?,
                        pets = ?,
                        social_habits = ?
                    WHERE profile_id = ?
                `, [...preferenceData, profileId]);

            } else {
                await connection.query(`
                    INSERT INTO lifestyle_preferences
                    (profile_id, cleanliness, noise_level,
                     smoking, pets, social_habits)
                    VALUES (?, ?, ?, ?, ?, ?)
                `, [profileId, ...preferenceData]);
            }

            await connection.commit();

            return true;

        } catch (error) {
            await connection.rollback();
            throw error;

        } finally {
            connection.release();
        }
    }

    // DELETE a housemate
    static async delete(id) {
        const [result] = await db.query(`
            DELETE FROM users
            WHERE user_id = ?
        `, [id]);

        return result.affectedRows > 0;
    }
}

module.exports = Housemate;
