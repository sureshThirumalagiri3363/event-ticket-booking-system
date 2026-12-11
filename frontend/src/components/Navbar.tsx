import React from 'react';
import { Ticket, Calendar, BookOpen, ShieldCheck, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import type { User } from '../api/client';

export type ActiveTab = 'events' | 'my-bookings' | 'admin';

interface NavbarProps {
    user: User | null;
    activeTab: ActiveTab;
    onTabChange: (tab: ActiveTab) => void;
    onOpenAuth: () => void;
    onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
    user,
    activeTab,
    onTabChange,
    onOpenAuth,
    onLogout,
}) => {
    return (
        <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                {/* Brand */}
                <button
                    onClick={() => onTabChange('events')}
                    className="flex items-center gap-2.5 text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                    <div className="bg-indigo-600 text-white p-2 rounded-lg">
                        <Ticket className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-slate-900">
                        Event<span className="text-indigo-600">Pass</span>
                    </span>
                </button>

                {/* Navigation Links */}
                <nav className="flex items-center gap-1 sm:gap-2">
                    <button
                        onClick={() => onTabChange('events')}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'events'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                    >
                        <Calendar className="w-4 h-4" />
                        <span>Browse Events</span>
                    </button>

                    {user && (
                        <button
                            onClick={() => onTabChange('my-bookings')}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'my-bookings'
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                        >
                            <BookOpen className="w-4 h-4" />
                            <span>My Bookings</span>
                        </button>
                    )}

                    {user?.role === 'ADMIN' && (
                        <button
                            onClick={() => onTabChange('admin')}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'admin'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                        >
                            <ShieldCheck className="w-4 h-4 text-amber-600" />
                            <span>Admin Panel</span>
                        </button>
                    )}
                </nav>

                {/* User Controls */}
                <div className="flex items-center gap-3">
                    {user ? (
                        <>
                            <div className="hidden md:flex items-center gap-2 text-sm text-slate-700 bg-slate-100 px-3 py-1.5 rounded-full">
                                <UserIcon className="w-4 h-4 text-slate-500" />
                                <span className="font-medium">{user.name}</span>
                                <span
                                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${user.role === 'ADMIN'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-indigo-100 text-indigo-700'
                                        }`}
                                >
                                    {user.role}
                                </span>
                            </div>
                            <button
                                onClick={onLogout}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={onOpenAuth}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors"
                        >
                            <LogIn className="w-4 h-4" />
                            <span>Sign In</span>
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
};