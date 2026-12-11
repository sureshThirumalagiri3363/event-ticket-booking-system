import request from 'supertest';
import app from '../src/app';
import prisma from '../src/prisma';

let adminToken = '';
let userToken = '';

beforeAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    // Register and login an ADMIN
    await request(app).post('/api/auth/register').send({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'Password123!',
        role: 'ADMIN',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
        email: 'admin@example.com',
        password: 'Password123!',
    });
    adminToken = adminLogin.body.token;

    // Register and login a regular USER
    await request(app).post('/api/auth/register').send({
        name: 'Regular User',
        email: 'user@example.com',
        password: 'Password123!',
        role: 'USER',
    });
    const userLogin = await request(app).post('/api/auth/login').send({
        email: 'user@example.com',
        password: 'Password123!',
    });
    userToken = userLogin.body.token;
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe('Events Endpoints', () => {
    it('allows an ADMIN to create an event and returns 201', async () => {
        const res = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                eventCode: 'EVT-101',
                name: 'Tech Innovation Summit',
                venue: 'Hyderabad Convention Center',
                category: 'Conference',
                dateTime: '2026-12-25T10:00:00.000Z',
                ticketPrice: 499,
                seatsAvailable: 100,
            });

        expect(res.status).toBe(201);
        expect(res.body.event.eventCode).toBe('EVT-101');
        expect(res.body.event.seatsAvailable).toBe(100);
    });

    it('forbids a regular USER from creating an event with 403', async () => {
        const res = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
                eventCode: 'EVT-102',
                name: 'Unauthorized Concert',
                venue: 'City Arena',
                category: 'Music',
                dateTime: '2026-12-26T18:00:00.000Z',
                ticketPrice: 250,
                seatsAvailable: 50,
            });

        expect(res.status).toBe(403);
    });

    it('lists all events and supports search/category filtering', async () => {
        const allRes = await request(app).get('/api/events');
        expect(allRes.status).toBe(200);
        expect(allRes.body.events.length).toBe(1);

        const searchRes = await request(app).get('/api/events?search=Summit');
        expect(searchRes.status).toBe(200);
        expect(searchRes.body.events.length).toBe(1);

        const emptyRes = await request(app).get('/api/events?category=Sports');
        expect(emptyRes.status).toBe(200);
        expect(emptyRes.body.events.length).toBe(0);
    });
});