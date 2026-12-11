import request from 'supertest';
import app from '../src/app';
import prisma from '../src/prisma';

beforeAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe('Auth Endpoints', () => {
    it('registers a new user and returns 201 with user details (no password)', async () => {
        const res = await request(app).post('/api/auth/register').send({
            name: 'Alice',
            email: 'alice@example.com',
            password: 'Password123!',
        });

        expect(res.status).toBe(201);
        expect(res.body.user.email).toBe('alice@example.com');
        expect(res.body.user.role).toBe('USER');
        expect(res.body.user.passwordHash).toBeUndefined();
    });

    it('rejects duplicate email registration with 400', async () => {
        const res = await request(app).post('/api/auth/register').send({
            name: 'Alice Duplicate',
            email: 'alice@example.com',
            password: 'Password123!',
        });

        expect(res.status).toBe(400);
        expect(res.body.error).toBeDefined();
    });

    it('logs in a valid user and returns a JWT token', async () => {
        const res = await request(app).post('/api/auth/login').send({
            email: 'alice@example.com',
            password: 'Password123!',
        });

        expect(res.status).toBe(200);
        expect(res.body.token).toBeDefined();
        expect(res.body.user.email).toBe('alice@example.com');
    });

    it('rejects invalid login credentials with 401', async () => {
        const res = await request(app).post('/api/auth/login').send({
            email: 'alice@example.com',
            password: 'WrongPassword',
        });

        expect(res.status).toBe(401);
    });
});