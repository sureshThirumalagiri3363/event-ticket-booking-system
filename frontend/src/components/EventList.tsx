import React from 'react';
import { Search, MapPin, Calendar, Users, Tag, Ticket } from 'lucide-react';
import type { EventItem } from '../api/client';

interface EventListProps {
    events: EventItem[];
    loading: boolean;
    search: string;
    category: string;
    onSearchChange: (val: string) => void;
    onCategoryChange: (val: string) => void;
    onSelectEvent: (event: EventItem) => void;
}

const CATEGORIES = ['ALL', 'Conference', 'Music', 'Workshop', 'Sports'];

export const EventList: React.FC<EventListProps> = ({
    events,
    loading,
    search,
    category,
    onSearchChange,
    onCategoryChange,
    onSelectEvent,
}) => {
    return (
        <div className="space-y-6">
            {/* Search & Category Filter Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative w-full md:w-96">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search events by name, venue, or code..."
                        className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => onCategoryChange(cat)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${category === cat
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            {cat === 'ALL' ? 'All Categories' : cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Events Grid */}
            {loading ? (
                <div className="text-center py-16 text-slate-500 text-sm">Loading upcoming events...</div>
            ) : events.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                    <p className="text-slate-700 font-semibold">No matching events found</p>
                    <p className="text-slate-500 text-sm mt-1">
                        Try clearing your search filter or choosing another category.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map((event) => {
                        const soldOut = event.seatsAvailable <= 0;
                        const formattedDate = new Date(event.dateTime).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                        });

                        return (
                            <div
                                key={event.id}
                                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden"
                            >
                                <div className="p-6 space-y-4">
                                    {/* Top Badges */}
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                                            <Tag className="w-3 h-3" />
                                            {event.category}
                                        </span>
                                        <span className="text-xs font-mono text-slate-400">{event.eventCode}</span>
                                    </div>

                                    {/* Title */}
                                    <h3 className="text-lg font-bold text-slate-900 leading-snug">{event.name}</h3>

                                    {/* Metadata */}
                                    <div className="space-y-2 text-sm text-slate-600">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                                            <span>{formattedDate}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                                            <span className="truncate">{event.venue}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Users className="w-4 h-4 text-slate-400 shrink-0" />
                                            <span
                                                className={
                                                    soldOut
                                                        ? 'text-rose-600 font-semibold'
                                                        : event.seatsAvailable <= 15
                                                            ? 'text-amber-600 font-medium'
                                                            : 'text-emerald-700 font-medium'
                                                }
                                            >
                                                {soldOut ? 'Sold Out' : `${event.seatsAvailable} seats left`}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer Price & CTA */}
                                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                                    <div>
                                        <span className="text-xs text-slate-500 block">Ticket Price</span>
                                        <span className="text-lg font-bold text-slate-900">
                                            ₹{event.ticketPrice.toLocaleString('en-IN')}
                                        </span>
                                    </div>

                                    <button
                                        disabled={soldOut}
                                        onClick={() => onSelectEvent(event)}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed shadow-sm transition-colors"
                                    >
                                        <Ticket className="w-4 h-4" />
                                        <span>{soldOut ? 'Sold Out' : 'Book Tickets'}</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};