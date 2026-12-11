import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Users, IndianRupee, CalendarDays, Check } from 'lucide-react';
import { api, type BookingItem, type EventItem } from '../api/client';

interface AdminDashboardProps {
    token: string;
    events: EventItem[];
    allBookings: BookingItem[];
    onRefreshAll: () => void;
}

const emptyForm = {
    eventCode: '',
    name: '',
    venue: '',
    category: 'Conference',
    dateTime: '',
    ticketPrice: 500,
    seatsAvailable: 50,
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
    token,
    events,
    allBookings,
    onRefreshAll,
}) => {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const totalRevenue = allBookings
        .filter((b) => b.status === 'CONFIRMED')
        .reduce((sum, b) => sum + b.totalPrice, 0);

    const totalTicketsSold = allBookings
        .filter((b) => b.status === 'CONFIRMED')
        .reduce((sum, b) => sum + b.tickets, 0);

    const startEdit = (ev: EventItem) => {
        setEditingId(ev.id);
        const isoLocal = new Date(ev.dateTime).toISOString().slice(0, 16);
        setForm({
            eventCode: ev.eventCode,
            name: ev.name,
            venue: ev.venue,
            category: ev.category,
            dateTime: isoLocal,
            ticketPrice: ev.ticketPrice,
            seatsAvailable: ev.seatsAvailable,
        });
        setError('');
    };

    const resetForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const payload = {
                ...form,
                dateTime: new Date(form.dateTime).toISOString(),
                ticketPrice: Number(form.ticketPrice),
                seatsAvailable: Number(form.seatsAvailable),
            };

            if (editingId) {
                await api.updateEvent(token, editingId, payload);
            } else {
                await api.createEvent(token, payload);
            }

            resetForm();
            onRefreshAll();
        } catch (err: any) {
            setError(err.message || 'Failed to save event');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Delete this event permanently?')) return;
        try {
            await api.deleteEvent(token, id);
            onRefreshAll();
        } catch (err: any) {
            alert(err.message || 'Failed to delete event');
        }
    };

    return (
        <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
                        <CalendarDays className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs font-medium text-slate-500">Active Events</span>
                        <p className="text-2xl font-extrabold text-slate-900">{events.length}</p>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs font-medium text-slate-500">Confirmed Tickets</span>
                        <p className="text-2xl font-extrabold text-slate-900">{totalTicketsSold}</p>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
                        <IndianRupee className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-xs font-medium text-slate-500">Confirmed Revenue</span>
                        <p className="text-2xl font-extrabold text-slate-900">
                            ₹{totalRevenue.toLocaleString('en-IN')}
                        </p>
                    </div>
                </div>
            </div>

            {/* Create / Edit Event Form */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-900">
                        {editingId ? `Edit Event #${editingId}` : 'Create New Event'}
                    </h2>
                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Event Code</label>
                        <input
                            type="text"
                            required
                            placeholder="EVT-105"
                            value={form.eventCode}
                            onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Event Title</label>
                        <input
                            type="text"
                            required
                            placeholder="Cloud Native Architecture Day"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                        <select
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                            <option value="Conference">Conference</option>
                            <option value="Music">Music</option>
                            <option value="Workshop">Workshop</option>
                            <option value="Sports">Sports</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Venue</label>
                        <input
                            type="text"
                            required
                            placeholder="HICC, Hyderabad"
                            value={form.venue}
                            onChange={(e) => setForm({ ...form, venue: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Date & Time</label>
                        <input
                            type="datetime-local"
                            required
                            value={form.dateTime}
                            onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Ticket Price (₹)
                        </label>
                        <input
                            type="number"
                            min={0}
                            required
                            value={form.ticketPrice}
                            onChange={(e) => setForm({ ...form, ticketPrice: Number(e.target.value) })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Seats Available
                        </label>
                        <input
                            type="number"
                            min={0}
                            required
                            value={form.seatsAvailable}
                            onChange={(e) => setForm({ ...form, seatsAvailable: Number(e.target.value) })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div className="flex items-end">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-lg text-sm inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                        >
                            {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                            <span>{submitting ? 'Saving...' : editingId ? 'Update Event' : 'Add Event'}</span>
                        </button>
                    </div>
                </form>
            </div>

            {/* Manage Events Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900">Manage Events</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                            <tr>
                                <th className="px-6 py-3">Code</th>
                                <th className="px-6 py-3">Event</th>
                                <th className="px-6 py-3">Category</th>
                                <th className="px-6 py-3">Price</th>
                                <th className="px-6 py-3">Seats</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {events.map((ev) => (
                                <tr key={ev.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-3 font-mono text-xs text-indigo-600">{ev.eventCode}</td>
                                    <td className="px-6 py-3 font-medium text-slate-900">{ev.name}</td>
                                    <td className="px-6 py-3 text-slate-600">{ev.category}</td>
                                    <td className="px-6 py-3 font-semibold">₹{ev.ticketPrice}</td>
                                    <td className="px-6 py-3">{ev.seatsAvailable}</td>
                                    <td className="px-6 py-3 text-right space-x-2">
                                        <button
                                            onClick={() => startEdit(ev)}
                                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                            title="Edit Event"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(ev.id)}
                                            className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                            title="Delete Event"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* System-Wide Bookings Log */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900">All User Bookings ({allBookings.length})</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                            <tr>
                                <th className="px-6 py-3">Booking ID</th>
                                <th className="px-6 py-3">Attendee</th>
                                <th className="px-6 py-3">Event</th>
                                <th className="px-6 py-3">Tickets</th>
                                <th className="px-6 py-3">Total</th>
                                <th className="px-6 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {allBookings.map((b) => (
                                <tr key={b.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-3 font-mono text-xs">#{b.id}</td>
                                    <td className="px-6 py-3">
                                        <div className="font-medium text-slate-900">{b.user?.name || 'User'}</div>
                                        <div className="text-xs text-slate-500">{b.user?.email}</div>
                                    </td>
                                    <td className="px-6 py-3 text-slate-800">{b.event.name}</td>
                                    <td className="px-6 py-3">{b.tickets}</td>
                                    <td className="px-6 py-3 font-semibold">₹{b.totalPrice}</td>
                                    <td className="px-6 py-3">
                                        <span
                                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${b.status === 'CONFIRMED'
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'bg-rose-50 text-rose-700'
                                                }`}
                                        >
                                            {b.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};