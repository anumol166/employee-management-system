const path = require('path');

// Load test database credentials from the project root
require('dotenv').config({
    path: path.resolve(__dirname, '../.env.test')
});

// Configure the application to connect to the test database
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '3307';
process.env.DB_USER = 'test_user';
process.env.DB_PASSWORD = process.env.TEST_DB_PASSWORD;
process.env.DB_NAME = 'employee_test_db';

const request = require('supertest');
const { pool } = require('./db');
const app = require('./app');

let employeeId;

beforeAll(async () => {
    // Confirm that the application can connect to the real MySQL database
    await pool.query('SELECT 1');

    // Clean up previous test records in the dedicated test database
    await pool.query('DELETE FROM employees');
});

afterAll(async () => {
    // Close the MySQL connection pool after testing
    await pool.end();
});

describe('Employee API - MySQL Integration Tests', () => {

    test('should connect to the real MySQL database', async () => {
        const response = await request(app).get('/health');

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe('UP');
        expect(response.body.database).toBe('Connected');
    });

    test('should perform complete employee CRUD operations', async () => {

        // 1. CREATE an employee
        const createResponse = await request(app)
            .post('/employees')
            .send({
                name: 'Integration Test Employee',
                department: 'DevOps'
            });

        expect(createResponse.statusCode).toBe(201);
        expect(createResponse.body.employeeId).toBeDefined();

        employeeId = createResponse.body.employeeId;

        // Verify that the record was actually inserted into MySQL
        const [createdRows] = await pool.execute(
            'SELECT * FROM employees WHERE id = ?',
            [employeeId]
        );

        expect(createdRows).toHaveLength(1);
        expect(createdRows[0].name).toBe('Integration Test Employee');

        // 2. READ the employee through the API
        const readResponse = await request(app)
            .get(`/employees/${employeeId}`);

        expect(readResponse.statusCode).toBe(200);
        expect(readResponse.body.name).toBe('Integration Test Employee');

        // 3. UPDATE the employee
        const updateResponse = await request(app)
            .put(`/employees/${employeeId}`)
            .send({
                name: 'Updated Test Employee',
                department: 'Cloud'
            });

        expect(updateResponse.statusCode).toBe(200);

        // Verify the update in the actual MySQL database
        const [updatedRows] = await pool.execute(
            'SELECT * FROM employees WHERE id = ?',
            [employeeId]
        );

        expect(updatedRows[0].name).toBe('Updated Test Employee');
        expect(updatedRows[0].department).toBe('Cloud');

        // 4. DELETE the employee
        const deleteResponse = await request(app)
            .delete(`/employees/${employeeId}`);

        expect(deleteResponse.statusCode).toBe(200);

        // Verify that the record no longer exists in MySQL
        const [deletedRows] = await pool.execute(
            'SELECT * FROM employees WHERE id = ?',
            [employeeId]
        );

        expect(deletedRows).toHaveLength(0);
    });

    test('should reject an employee without required fields', async () => {
        const response = await request(app)
            .post('/employees')
            .send({
                name: '',
                department: 'DevOps'
            });

        expect(response.statusCode).toBe(400);
    });
});
