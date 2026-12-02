
const Housemate = require('../models/housemate');

class HousemateController {

    // Display all housemates
    static async index(req, res) {
        try {
            const housemates = await Housemate.getAll();

            res.render('housemates', {
                title: 'Browse Housemates',
                housemates
            });

        } catch (error) {
            console.error(error);
            res.status(500).send('Unable to retrieve housemates.');
        }
    }

    // Display registration form
    static createForm(req, res) {
        res.render('housemate-form', {
            title: 'Register Housemate',
            housemate: {},
            formAction: '/housemates',
            isEdit: false,
            error: null
        });
    }

    // Save new housemate
    static async store(req, res) {
        try {
            const data = req.body;

            const required = [
                'full_name',
                'email',
                'password',
                'university',
                'location',
                'monthly_budget'
            ];

            for (const field of required) {
                if (!data[field] || !String(data[field]).trim()) {
                    return res.status(400).render('housemate-form', {
                        title: 'Register Housemate',
                        housemate: data,
                        formAction: '/housemates',
                        isEdit: false,
                        error: `Please complete ${field.replaceAll('_', ' ')}.`
                    });
                }
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
                throw new Error('Please enter a valid email address.');
            }

            if (data.password.length < 8) {
                throw new Error('Password must contain at least 8 characters.');
            }

            if (!Number.isFinite(Number(data.monthly_budget)) ||
                Number(data.monthly_budget) < 0) {
                throw new Error('Please enter a valid monthly budget.');
            }

            await Housemate.create(data);

            res.redirect('/housemates');

        } catch (error) {
            console.error(error);

            const message = error.code === 'ER_DUP_ENTRY'
                ? 'This email address is already registered.'
                : error.message;

            res.status(400).render('housemate-form', {
                title: 'Register Housemate',
                housemate: req.body,
                formAction: '/housemates',
                isEdit: false,
                error: message
            });
        }
    }

    // Display edit form
    static async editForm(req, res) {
        try {
            const housemate = await Housemate.findById(req.params.id);

            if (!housemate) {
                return res.status(404).send('Housemate not found.');
            }

            res.render('housemate-form', {
                title: 'Edit Housemate',
                housemate,
                formAction: `/housemates/${req.params.id}/update`,
                isEdit: true,
                error: null
            });

        } catch (error) {
            console.error(error);
            res.status(500).send('Unable to load housemate.');
        }
    }

    // Update housemate
    static async update(req, res) {
        try {
            const data = req.body;

            const required = [
                'full_name',
                'email',
                'university',
                'location',
                'monthly_budget'
            ];

            for (const field of required) {
                if (!data[field] || !String(data[field]).trim()) {
                    throw new Error(`Please complete ${field.replaceAll('_', ' ')}.`);
                }
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
                throw new Error('Please enter a valid email address.');
            }

            if (!Number.isFinite(Number(data.monthly_budget)) ||
                Number(data.monthly_budget) < 0) {
                throw new Error('Please enter a valid monthly budget.');
            }

            const updated = await Housemate.update(req.params.id, data);

            if (!updated) {
                return res.status(404).send('Housemate not found.');
            }

            res.redirect('/housemates');

        } catch (error) {
            console.error(error);

            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).send('This email is already registered.');
            }

            if (error.message === 'Housemate not found') {
                return res.status(404).send(error.message);
            }

            res.status(400).send(error.message);
        }
    }

    // Delete housemate
    static async destroy(req, res) {
        try {
            const deleted = await Housemate.delete(req.params.id);

            if (!deleted) {
                return res.status(404).send('Housemate not found.');
            }

            res.redirect('/housemates');

        } catch (error) {
            console.error(error);
            res.status(500).send('Unable to delete housemate.');
        }
    }
}

module.exports = HousemateController;
6