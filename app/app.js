
const express = require('express');
require('dotenv').config();

const { pool, testConnection } = require('./db');

const app = express();

app.use(express.json());

// Home route
app.get('/', (req, res) => {
    res.send('Welcome to Employee Management System!');
});

// Health check
app.get('/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        res.status(200).json({
            status: 'UP',
            database: 'Connected'
        });

    } catch (error) {
        res.status(503).json({
            status: 'DOWN',
            database: 'Disconnected'
        });
    }
});

// GET all employees
app.get('/employees', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM employees'
        );

        res.json(rows);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// GET employee by ID
app.get('/employees/:id', async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM employees WHERE id = ?',
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        res.json(rows[0]);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// POST - Add employee
app.post('/employees', async (req, res) => {
    try {
        const { name, department } = req.body;

        if (!name || !department) {
            return res.status(400).json({
                message: 'Name and department are required'
            });
        }

        const [result] = await pool.execute(
            'INSERT INTO employees (name, department) VALUES (?, ?)',
            [name, department]
        );

        res.status(201).json({
            message: 'Employee created successfully',
            employeeId: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// PUT - Update employee
app.put('/employees/:id', async (req, res) => {
    try {
        const { name, department } = req.body;

        if (!name || !department) {
            return res.status(400).json({
                message: 'Name and department are required'
            });
        }

        const [result] = await pool.execute(
            'UPDATE employees SET name = ?, department = ? WHERE id = ?',
            [name, department, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        res.json({
            message: 'Employee updated successfully'
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// DELETE - Remove employee
app.delete('/employees/:id', async (req, res) => {
    try {
        const [result] = await pool.execute(
            'DELETE FROM employees WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        res.json({
            message: 'Employee deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// Start server after checking database
async function startServer() {
    await testConnection();

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

// Export Express application for automated testing
module.exports = app;

// Start server only when this file is executed directly
if (require.main === module) {
    startServer();
}
