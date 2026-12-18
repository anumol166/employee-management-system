const request = require('supertest');

// Mock the database module
jest.mock('./db', () => ({
    pool: {
        query: jest.fn(),
        execute: jest.fn()
    },
    testConnection: jest.fn()
}));
const { pool } = require('./db');
const app = require('./app');

describe('Employee Management API Tests', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // Test 1: Home route
    test('GET / should return welcome message', async () => {

        const response = await request(app).get('/');

        expect(response.statusCode).toBe(200);

        expect(response.text).toBe(
            'Welcome to Employee Management System!'
        );
    });

    // Test 2: Health check when database is connected
    test('GET /health should return UP when database is connected', async () => {

        pool.query.mockResolvedValue([[{ result: 1 }]]);

        const response = await request(app).get('/health');

        expect(response.statusCode).toBe(200);

        expect(response.body).toEqual({
            status: 'UP',
            database: 'Connected'
        });
    });

    // Test 3: Health check when database is unavailable
    test('GET /health should return 503 when database is disconnected', async () => {

        pool.query.mockRejectedValue(
            new Error('Database connection failed')
        );

        const response = await request(app).get('/health');

        expect(response.statusCode).toBe(503);

        expect(response.body).toEqual({
            status: 'DOWN',
            database: 'Disconnected'
        });
    });
  // Test 4: GET all employees
test('GET /employees should return all employees', async () => {

    const employees = [
        { id: 1, name: 'Arun', department: 'IT' },
        { id: 2, name: 'Meera', department: 'HR' }
    ];

    pool.query.mockResolvedValue([employees]);

    const response = await request(app).get('/employees');

    expect(response.statusCode).toBe(200);

    expect(response.body).toEqual(employees);

    expect(pool.query).toHaveBeenCalledWith(
        'SELECT * FROM employees'
    );
});

// Test 5: GET employee by ID - Employee exists
test('GET /employees/:id should return employee when found', async () => {

    const employee = {
        id: 3,
        name: 'Anumol',
        department: 'DevOps'
    };

    pool.execute.mockResolvedValue([[employee]]);

    const response = await request(app).get('/employees/3');

    expect(response.statusCode).toBe(200);

    expect(response.body).toEqual(employee);

    expect(pool.execute).toHaveBeenCalledWith(
        'SELECT * FROM employees WHERE id = ?',
        ['3']
    );
});


// Test 6: GET employee by ID - Employee does not exist
test('GET /employees/:id should return 404 when employee is not found', async () => {

    pool.execute.mockResolvedValue([[]]);

    const response = await request(app).get('/employees/999');

    expect(response.statusCode).toBe(404);

    expect(response.body).toEqual({
        message: 'Employee not found'
    });

});

});
