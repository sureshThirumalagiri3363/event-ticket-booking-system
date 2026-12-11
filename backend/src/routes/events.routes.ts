import { Router, Request, Response } from 'express';
import prisma from '../prisma';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

// GET /api/events - List all events with optional search & category filter
router.get('/', async (req: Request, res: Response) => {
    try {
        const { search, category } = req.query;

        const whereClause: any = {};

        if (category && typeof category === 'string') {
            whereClause.category = category;
        }

        if (search && typeof search === 'string') {
            whereClause.OR = [
                { name: { contains: search } },
                { venue: { contains: search } },
                { eventCode: { contains: search } },
            ];
        }

        const events = await prisma.event.findMany({
            where: whereClause,
            orderBy: { dateTime: 'asc' },
        });

        return res.status(200).json({ events });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch events' });
    }
});

// GET /api/events/:id - Get single event details
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);
        const event = await prisma.event.findUnique({ where: { id } });

        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }

        return res.status(200).json({ event });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch event' });
    }
});

// POST /api/events - Admin: Create new event
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response) => {
    try {
        const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = req.body;

        if (!eventCode || !name || !venue || !category || !dateTime || ticketPrice === undefined || seatsAvailable === undefined) {
            return res.status(400).json({ error: 'All event fields are required' });
        }

        const existing = await prisma.event.findUnique({ where: { eventCode } });
        if (existing) {
            return res.status(400).json({ error: 'Event code already exists' });
        }

        const event = await prisma.event.create({
            data: {
                eventCode,
                name,
                venue,
                category,
                dateTime: new Date(dateTime),
                ticketPrice: Number(ticketPrice),
                seatsAvailable: Number(seatsAvailable),
            },
        });

        return res.status(201).json({ event });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to create event' });
    }
});

// PUT /api/events/:id - Admin: Update event
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);
        const { name, venue, category, dateTime, ticketPrice, seatsAvailable } = req.body;

        const event = await prisma.event.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(venue && { venue }),
                ...(category && { category }),
                ...(dateTime && { dateTime: new Date(dateTime) }),
                ...(ticketPrice !== undefined && { ticketPrice: Number(ticketPrice) }),
                ...(seatsAvailable !== undefined && { seatsAvailable: Number(seatsAvailable) }),
            },
        });

        return res.status(200).json({ event });
    } catch (error) {
        return res.status(404).json({ error: 'Event not found or update failed' });
    }
});

// DELETE /api/events/:id - Admin: Delete event
router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);
        await prisma.event.delete({ where: { id } });
        return res.status(200).json({ message: 'Event deleted successfully' });
    } catch (error) {
        return res.status(404).json({ error: 'Event not found' });
    }
});

export default router;