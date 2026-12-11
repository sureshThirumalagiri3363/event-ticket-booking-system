import React, { useState } from 'react';
import { Calendar, MapPin, Ticket, XCircle, CheckCircle2, Ban } from 'lucide-react';
import { api, type BookingItem } from '../api/client';

interface MyBookingsProps {
    bookings: BookingItem[];
    loading: boolean;
    token: string;
    onRefresh: () => void;
}

export const MyBookings: React.FC<MyBookingsProps> = ({
    bookings,
    loading,
    token,
    onRefresh,
}) => {
    const [cancellingId, setCancellingId] = useState<number | null>(null);

    const handleCancel = async (bookingId: number) => {
        setCancellingId(bookingId);
        try {
            await api.cancelBooking(token, bookingId);
            onRefresh();
        } catch (err: any) {
            alert(err.message || 'Failed to cancel booking');
        } finally {
            setCancellingId(null);
        }
    };

    if (loading) {
        return <div className="text-center py-16 text-slate-500 text-sm">Loading your bookings...</div>;
    }

    if (bookings.length === 0) {
        return (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
                <Ticket className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">No bookings yet</h3>
                <p className="text-sm text-slate-500">
                    Browse upcoming events and reserve your first tickets!
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">My Ticket Bookings</h2>
                <span className="text-xs font-medium text-slate-500">
                    {bookings.length} {bookings.length === 1 ? 'record' : 'records'}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {bookings.map((booking) => {
                    const isConfirmed = booking.status === 'CONFIRMED';

                    return (
                        <div
                            key={booking.id}
                            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                            <div className="space-y-2">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <span className="text-xs font-mono font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                                        #{booking.id} · {booking.event.eventCode}
                                    </span>

                                    {isConfirmed ? (
                                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            CONFIRMED
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                                            <Ban className="w-3.5 h-3.5" />
                                            CANCELLED
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-lg font-bold text-slate-900">{booking.event.name}</h3>

                                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                        {new Date(booking.event.dateTime).toLocaleString('en-IN', {
                                            dateStyle: 'medium',
                                            timeStyle: 'short',
                                        })}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                        {booking.event.venue}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between md:justify-end gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                                <div className="text-left md:text-right">
                                    <span className="text-xs text-slate-500 block">
                                        {booking.tickets} {booking.tickets === 1 ? 'Ticket' : 'Tickets'}
                                    </span>
                                    <span className="text-lg font-extrabold text-slate-900">
                                        ₹{booking.totalPrice.toLocaleString('en-IN')}
                                    </span>
                                </div>

                                {isConfirmed && (
                                    <button
                                        disabled={cancellingId === booking.id}
                                        onClick={() => handleCancel(booking.id)}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 disabled:opacity-50 transition-colors"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        <span>{cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};