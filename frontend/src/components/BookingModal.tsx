import React, { useState, useEffect } from 'react';
import { X, Ticket, MapPin, Calendar, AlertCircle } from 'lucide-react';
import { api, type EventItem } from '../api/client';

interface BookingModalProps {
    event: EventItem | null;
    token: string | null;
    onClose: () => void;
    onBooked: () => void;
    onRequireAuth: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
    event,
    token,
    onClose,
    onBooked,
    onRequireAuth,
}) => {
    const [tickets, setTickets] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setTickets(1);
        setError('');
    }, [event]);

    if (!event) return null;

    const maxTickets = Math.min(10, event.seatsAvailable);
    const totalAmount = event.ticketPrice * tickets;

    const handleConfirm = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) {
            onClose();
            onRequireAuth();
            return;
        }

        setError('');
        setLoading(true);
        try {
            await api.bookTickets(token, event.id, tickets);
            onBooked();
            onClose();
        } catch (err: any) {
            setError(err.message || 'Unable to complete booking');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-900">Reserve Event Tickets</h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleConfirm} className="p-6 space-y-5">
                    {/* Event Summary Card */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                        <span className="text-xs font-mono text-indigo-600 font-semibold">{event.eventCode}</span>
                        <h3 className="font-bold text-slate-900">{event.name}</h3>
                        <div className="text-xs text-slate-600 space-y-1">
                            <div className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                <span>
                                    {new Date(event.dateTime).toLocaleString('en-IN', {
                                        dateStyle: 'medium',
                                        timeStyle: 'short',
                                    })}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                <span>{event.venue}</span>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Ticket Selector */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-sm font-medium text-slate-700">Number of Tickets</label>
                            <span className="text-xs text-slate-500">{event.seatsAvailable} seats available</span>
                        </div>
                        <input
                            type="number"
                            min={1}
                            max={maxTickets}
                            required
                            value={tickets}
                            onChange={(e) => setTickets(Math.max(1, Math.min(maxTickets, Number(e.target.value))))}
                            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        />
                    </div>

                    {/* Price Breakdown */}
                    <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                        <div>
                            <span className="text-xs text-slate-500 block">
                                {tickets} × ₹{event.ticketPrice.toLocaleString('en-IN')}
                            </span>
                            <span className="text-sm font-medium text-slate-700">Total Payable</span>
                        </div>
                        <span className="text-2xl font-extrabold text-indigo-600">
                            ₹{totalAmount.toLocaleString('en-IN')}
                        </span>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
                    >
                        <Ticket className="w-4 h-4" />
                        <span>{loading ? 'Confirming...' : token ? 'Confirm Booking' : 'Sign In to Book'}</span>
                    </button>
                </form>
            </div>
        </div>
    );
};