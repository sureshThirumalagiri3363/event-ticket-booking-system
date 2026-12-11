import request from 'supertest';
import app from '../src/app';
import prisma from '../src/prisma';

let userToken = '';
let eventId = 0;

beforeAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    // Register and login an ADMIN to create an event
    await request(app).post('/api/auth/register').send({
        name: 'Admin User',
        email: 'admin-book@example.com',
        password: 'Password123!',
        role: 'ADMIN',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
        email: 'admin-book@example.com',
        password: 'Password123!',
    });

    const eventRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminLogin.body.token}`)
        .send({
            eventCode: 'EVT-201',
            name: 'Indie Music Night',
            venue: 'Open Air Amphitheater',
            category: 'Music',
            dateTime: '2026-12-30T19:00:00.000Z',
            ticketPrice: 300,
            seatsAvailable: 10,
        });
    eventId = eventRes.body.event.id;

    // Register and login a regular USER
    await request(app).post('/api/auth/register').send({
        name: 'Ticket Buyer',
        email: 'buyer@example.com',
        password: 'Password123!',
        role: 'USER',
    });
    const userLogin = await request(app).post('/api/auth/login').send({
        email: 'buyer@example.com',
        password: 'Password123!',
    });
    userToken = userLogin.body.token;
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe('Bookings Endpoints', () => {
    let bookingId = 0;

    it('books tickets for an event, calculates totalPrice, and decrements seatsAvailable', async () => {
        const res = await request(app)
            .post('/api/bookings')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
                eventId,
                ticketsCount: 4,
            });

        expect(res.status).toBe(201);
        expect(res.body.booking.ticketsCount).toBe(4);
        expect(res.body.booking.totalPrice).toBe(1200);
        expect(res.body.booking.status).toBe('CONFIRMED');
        bookingId = res.body.booking.id;

        // Verify remaining seats dropped from 10 to 6
        const eventCheck = await request(app).get(`/api/events/${eventId}`);
        expect(eventCheck.body.event.seatsAvailable).toBe(6);
    });

    it('rejects booking when requested tickets exceed seatsAvailable with 400', async () => {
        const res = await request(app)
            .post('/api/bookings')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
                eventId,
                ticketsCount: 7,
            });

        expect(res.status).toBe(400);
        expect(res.body.error).toBeDefined();
    });

    it('retrieves the authenticated user booking history', async () => {
        const res = await request(app)
            .get('/api/bookings/my')
            .set('Authorization', `Bearer ${userToken}`);

        expect(res.status).toBe(200);
        expect(res.body.bookings.length).toBe(1);
        expect(res.body.bookings[0].event.eventCode).toBe('EVT-201');
    });

    it('cancels a booking and restores seatsAvailable back to 10', async () => {
        const res = await request(app)
            .patch(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${userToken}`);

        expect(res.status).toBe(200);
        expect(res.body.booking.status).toBe('CANCELLED');

        const eventCheck = await request(app).get(`/api/events/${eventId}`);
        expect(eventCheck.body.event.seatsAvailable).toBe(10);
    });
});