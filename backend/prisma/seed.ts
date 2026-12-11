import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const adminPassword = await bcrypt.hash('Admin123!', 10);
    const userPassword = await bcrypt.hash('User123!', 10);

    await prisma.user.create({
        data: {
            name: 'System Admin',
            email: 'admin@events.com',
            passwordHash: adminPassword,
            role: 'ADMIN',
        },
    });

    await prisma.user.create({
        data: {
            name: 'Demo Attendee',
            email: 'user@events.com',
            passwordHash: userPassword,
            role: 'USER',
        },
    });

    await prisma.event.createMany({
        data: [
            {
                eventCode: 'EVT-101',
                name: 'Global Cloud & AI Summit 2026',
                venue: 'HICC Convention Center, Hyderabad',
                category: 'Conference',
                dateTime: new Date('2026-12-22T09:30:00.000Z'),
                ticketPrice: 1499,
                seatsAvailable: 120,
            },
            {
                eventCode: 'EVT-102',
                name: 'Symphony & Strings Live Concert',
                venue: 'Shilpakala Vedika, Madhapur',
                category: 'Music',
                dateTime: new Date('2026-12-27T18:30:00.000Z'),
                ticketPrice: 799,
                seatsAvailable: 85,
            },
            {
                eventCode: 'EVT-103',
                name: 'Full-Stack & DevOps Hackathon',
                venue: 'T-Hub Phase 2, Raidurg',
                category: 'Workshop',
                dateTime: new Date('2027-01-05T10:00:00.000Z'),
                ticketPrice: 299,
                seatsAvailable: 60,
            },
            {
                eventCode: 'EVT-104',
                name: 'Premier T20 Night Exhibition',
                venue: 'Rajiv Gandhi International Stadium',
                category: 'Sports',
                dateTime: new Date('2027-01-12T19:00:00.000Z'),
                ticketPrice: 1250,
                seatsAvailable: 200,
            },
        ],
    });

    console.log('Seed completed: Admin (admin@events.com / Admin123!), User (user@events.com / User123!), and 4 events created.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });