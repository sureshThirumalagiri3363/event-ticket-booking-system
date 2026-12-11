import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth.middleware';

const router = Router();

// POST /api/bookings - Book tickets for an event
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const { eventId, tickets, ticketsCount } = req.body;

        const count = Number(tickets ?? ticketsCount);
        if (!eventId || !count || count < 1) {
            return res.status(400).json({ error: 'Valid eventId and tickets (>= 1) are required' });
        }

        const result = await prisma.$transaction(async (tx) => {
            const event = await tx.event.findUnique({ where: { id: Number(eventId) } });
            if (!event) {
                throw new Error('EVENT_NOT_FOUND');
            }

            if (event.seatsAvailable < count) {
                throw new Error('INSUFFICIENT_SEATS');
            }

            const totalPrice = event.ticketPrice * count;

            await tx.event.update({
                where: { id: event.id },
                data: { seatsAvailable: event.seatsAvailable - count },
            });

            const booking = await tx.booking.create({
                data: {
                    userId,
                    eventId: event.id,
                    tickets: count,
                    totalPrice,
                    status: 'CONFIRMED',
                },
                include: {
                    event: true,
                },
            });

            return booking;
        });

        return res.status(201).json({
            booking: {
                ...result,
                ticketsCount: result.tickets,
            },
        });
    } catch (error: any) {
        if (error.message === 'EVENT_NOT_FOUND') {
            return res.status(404).json({ error: 'Event not found' });
        }
        if (error.message === 'INSUFFICIENT_SEATS') {
            return res.status(400).json({ error: 'Not enough seats available' });
        }
        return res.status(500).json({ error: 'Failed to create booking' });
    }
});

// GET /api/bookings/my - Get authenticated user's bookings
router.get('/my', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const bookings = await prisma.booking.findMany({
            where: { userId },
            include: { event: true },
            orderBy: { bookedAt: 'desc' },
        });

        return res.status(200).json({ bookings });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch bookings' });
    }
});

// GET /api/bookings - Admin: Get all bookings across all users
router.get('/', authenticate, requireAdmin, async (_req: AuthRequest, res: Response) => {
    try {
        const bookings = await prisma.booking.findMany({
            include: {
                user: { select: { id: true, name: true, email: true } },
                event: true,
            },
            orderBy: { bookedAt: 'desc' },
        });

        return res.status(200).json({ bookings });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch all bookings' });
    }
});

// PATCH /api/bookings/:id/cancel - Cancel booking and restore seats
router.patch('/:id/cancel', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const bookingId = Number(req.params.id);
        const userId = req.user!.userId;
        const isAdmin = req.user!.role === 'ADMIN';

        const result = await prisma.$transaction(async (tx) => {
            const booking = await tx.booking.findUnique({ where: { id: bookingId } });
            if (!booking) {
                throw new Error('BOOKING_NOT_FOUND');
            }

            if (!isAdmin && booking.userId !== userId) {
                throw new Error('FORBIDDEN');
            }

            if (booking.status === 'CANCELLED') {
                throw new Error('ALREADY_CANCELLED');
            }

            await tx.event.update({
                where: { id: booking.eventId },
                data: { seatsAvailable: { increment: booking.tickets } },
            });

            const updatedBooking = await tx.booking.update({
                where: { id: bookingId },
                data: { status: 'CANCELLED' },
                include: { event: true },
            });

            return updatedBooking;
        });

        return res.status(200).json({ booking: result });
    } catch (error: any) {
        if (error.message === 'BOOKING_NOT_FOUND') {
            return res.status(404).json({ error: 'Booking not found' });
        }
        if (error.message === 'FORBIDDEN') {
            return res.status(403).json({ error: 'Not authorized to cancel this booking' });
        }
        if (error.message === 'ALREADY_CANCELLED') {
            return res.status(400).json({ error: 'Booking is already cancelled' });
        }
        return res.status(500).json({ error: 'Failed to cancel booking' });
    }
});

export default router;