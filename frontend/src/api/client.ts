const API_BASE_URL = 'http://localhost:5000/api';

export interface User {
    id: number;
    name: string;
    email: string;
    role: 'USER' | 'ADMIN';
}

export interface EventItem {
    id: number;
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    ticketPrice: number;
    seatsAvailable: number;
}

export interface BookingItem {
    id: number;
    userId: number;
    eventId: number;
    tickets: number;
    totalPrice: number;
    bookedAt: string;
    status: 'CONFIRMED' | 'CANCELLED';
    event: EventItem;
    user?: {
        id: number;
        name: string;
        email: string;
    };
}

function getHeaders(token?: string | null): HeadersInit {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error || 'Request failed');
    }
    return data;
}

export const api = {
    // Auth
    login: async (email: string, password: string): Promise<{ token: string; user: User }> => {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ email, password }),
        });
        return handleResponse(res);
    },

    register: async (name: string, email: string, password: string): Promise<{ token: string; user: User }> => {
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ name, email, password, role: 'USER' }),
        });
        return handleResponse(res);
    },

    // Events
    getEvents: async (search = '', category = ''): Promise<{ events: EventItem[] }> => {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (category.trim() && category !== 'ALL') params.set('category', category.trim());
        const query = params.toString() ? `?${params.toString()}` : '';
        const res = await fetch(`${API_BASE_URL}/events${query}`);
        return handleResponse(res);
    },

    createEvent: async (
        token: string,
        payload: Omit<EventItem, 'id'>
    ): Promise<{ event: EventItem }> => {
        const res = await fetch(`${API_BASE_URL}/events`, {
            method: 'POST',
            headers: getHeaders(token),
            body: JSON.stringify(payload),
        });
        return handleResponse(res);
    },

    updateEvent: async (
        token: string,
        id: number,
        payload: Partial<Omit<EventItem, 'id'>>
    ): Promise<{ event: EventItem }> => {
        const res = await fetch(`${API_BASE_URL}/events/${id}`, {
            method: 'PUT',
            headers: getHeaders(token),
            body: JSON.stringify(payload),
        });
        return handleResponse(res);
    },

    deleteEvent: async (token: string, id: number): Promise<{ message: string }> => {
        const res = await fetch(`${API_BASE_URL}/events/${id}`, {
            method: 'DELETE',
            headers: getHeaders(token),
        });
        return handleResponse(res);
    },

    // Bookings
    bookTickets: async (
        token: string,
        eventId: number,
        tickets: number
    ): Promise<{ booking: BookingItem }> => {
        const res = await fetch(`${API_BASE_URL}/bookings`, {
            method: 'POST',
            headers: getHeaders(token),
            body: JSON.stringify({ eventId, tickets }),
        });
        return handleResponse(res);
    },

    getMyBookings: async (token: string): Promise<{ bookings: BookingItem[] }> => {
        const res = await fetch(`${API_BASE_URL}/bookings/my`, {
            headers: getHeaders(token),
        });
        return handleResponse(res);
    },

    getAllBookings: async (token: string): Promise<{ bookings: BookingItem[] }> => {
        const res = await fetch(`${API_BASE_URL}/bookings`, {
            headers: getHeaders(token),
        });
        return handleResponse(res);
    },

    cancelBooking: async (token: string, bookingId: number): Promise<{ booking: BookingItem }> => {
        const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, {
            method: 'PATCH',
            headers: getHeaders(token),
        });
        return handleResponse(res);
    },
};