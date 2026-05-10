const express = require('express');

const cors = require('cors');

const bcrypt = require('bcrypt');

const session = require('express-session');

const dotenv = require('dotenv');

dotenv.config();

const db = require('./db');

const app = express();

app.use(cors());

app.use(express.json());

app.use(
    session({

        secret: 'expense_secret_key',

        resave: false,

        saveUninitialized: false
    })
);

const PORT = 3000;


// ========================================
// HOME ROUTE
// ========================================

app.get('/', (req, res) => {

    res.send(
        'Expense Splitter Backend Running 🚀'
    );
});


// ========================================
// SIGNUP API
// ========================================

app.post('/auth/signup', async (req, res) => {

    try {

        const {
            name,
            email,
            password
        } = req.body;

        if (
            !name ||
            !email ||
            !password
        ) {

            return res.status(400).json({
                error: 'All fields required'
            });
        }

        const checkQuery =
            'SELECT * FROM users WHERE email=?';

        db.query(
            checkQuery,
            [email],
            async (err, result) => {

                if (result.length > 0) {

                    return res.status(400).json({
                        error: 'Email already exists'
                    });
                }

                const hashedPassword =
                    await bcrypt.hash(password, 10);

                const insertQuery = `
                    INSERT INTO users
                    (name, email, password)
                    VALUES (?, ?, ?)
                `;

                db.query(
                    insertQuery,
                    [
                        name,
                        email,
                        hashedPassword
                    ],
                    (err2) => {

                        if (err2) {

                            console.log(err2);

                            return res.status(500).json({
                                error: 'Signup failed'
                            });
                        }

                        res.json({
                            message:
                                'Signup successful ✅'
                        });
                    }
                );
            }
        );

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: 'Server error'
        });
    }
});


// ========================================
// LOGIN API
// ========================================

app.post('/auth/login', (req, res) => {

    const {
        email,
        password
    } = req.body;

    const query =
        'SELECT * FROM users WHERE email=?';

    db.query(
        query,
        [email],
        async (err, result) => {

            if (err) {

                return res.status(500).json({
                    error: 'Server error'
                });
            }

            if (result.length === 0) {

                return res.status(400).json({
                    error: 'User not found'
                });
            }

            const user = result[0];

            const match =
                await bcrypt.compare(
                    password,
                    user.password
                );

            if (!match) {

                return res.status(400).json({
                    error: 'Invalid password'
                });
            }

            req.session.user = user;

            res.json({

                message:
                    'Login successful ✅',

                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });
        }
    );
});


// ========================================
// SAVE EXPENSE API
// ========================================

app.post('/api/expenses', (req, res) => {

    const {
        description,
        payer,
        amount,
        splitType,
        splitDetails
    } = req.body;

    const expenseQuery = `
        INSERT INTO expenses
        (description, payer, amount, split_type)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        expenseQuery,
        [
            description,
            payer,
            amount,
            splitType
        ],
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    error: 'Expense insert failed'
                });
            }

            const expenseId =
                result.insertId;

            const splitValues = [];

            for (let person in splitDetails) {

                splitValues.push([
                    expenseId,
                    person,
                    splitDetails[person]
                ]);
            }

            const splitQuery = `
                INSERT INTO expense_splits
                (expense_id,
                 participant_name,
                 share_amount)
                VALUES ?
            `;

            db.query(
                splitQuery,
                [splitValues],
                (err2) => {

                    if (err2) {

                        console.log(err2);

                        return res.status(500).json({
                            error:
                                'Split insert failed'
                        });
                    }

                    res.json({
                        message:
                            'Expense saved successfully ✅'
                    });
                }
            );
        }
    );
});


// ========================================
// GET ALL EXPENSES
// ========================================

app.get('/api/expenses', (req, res) => {

    const query = `
        SELECT *
        FROM expenses
        ORDER BY created_at DESC
    `;

    db.query(query, (err, results) => {

        if (err) {

            return res.status(500).json({
                error:
                    'Failed to fetch expenses'
            });
        }

        res.json(results);
    });
});


// ========================================
// START SERVER
// ========================================

app.listen(PORT, () => {

    console.log(
        `Server running on port ${PORT} 🚀`
    );
});