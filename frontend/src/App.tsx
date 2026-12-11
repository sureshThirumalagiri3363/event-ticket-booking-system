import { useState, useEffect, useCallback } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api, type BookingItem, type EventItem, type User } from './api/client';
import { Navbar, type ActiveTab } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { EventList } from './components/EventList';
import { BookingModal } from './components/BookingModal';
import { MyBookings } from './components/MyBookings';
import { AdminDashboard } from './components/AdminDashboard';

export function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('ep_token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('ep_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('events');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [myBookings, setMyBookings] = useState<BookingItem[]>([]);
  const [allBookings, setAllBookings] = useState<BookingItem[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchEvents = useCallback(async () => {
    setLoadingEvents(true);
    try {
      const data = await api.getEvents(search, category);
      setEvents(data.events);
    } catch (err) {
      console.error('Failed to load events:', err);
    } finally {
      setLoadingEvents(false);
    }
  }, [search, category]);

  const fetchUserBookings = useCallback(async () => {
    if (!token) {
      setMyBookings([]);
      setAllBookings([]);
      return;
    }
    setLoadingBookings(true);
    try {
      const myRes = await api.getMyBookings(token);
      setMyBookings(myRes.bookings);

      if (user?.role === 'ADMIN') {
        const allRes = await api.getAllBookings(token);
        setAllBookings(allRes.bookings);
      }
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setLoadingBookings(false);
    }
  }, [token, user?.role]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    fetchUserBookings();
  }, [fetchUserBookings]);

  const handleAuthSuccess = (newToken: string, newUser: User) => {
    localStorage.setItem('ep_token', newToken);
    localStorage.setItem('ep_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    showToast(`Welcome back, ${newUser.name}!`);
  };

  const handleLogout = () => {
    localStorage.removeItem('ep_token');
    localStorage.removeItem('ep_user');
    setToken(null);
    setUser(null);
    setActiveTab('events');
    showToast('Signed out successfully');
  };

  const handleBookingCompleted = () => {
    fetchEvents();
    fetchUserBookings();
    showToast('Tickets booked! View them in My Bookings.');
  };

  const handleRefreshAll = () => {
    fetchEvents();
    fetchUserBookings();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar
        user={user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'events' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Upcoming Events
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Discover conferences, concerts, workshops, and live sports — book your seats instantly.
              </p>
            </div>

            <EventList
              events={events}
              loading={loadingEvents}
              search={search}
              category={category}
              onSearchChange={setSearch}
              onCategoryChange={setCategory}
              onSelectEvent={(ev) => setSelectedEvent(ev)}
            />
          </div>
        )}

        {activeTab === 'my-bookings' && token && (
          <MyBookings
            bookings={myBookings}
            loading={loadingBookings}
            token={token}
            onRefresh={() => {
              handleRefreshAll();
              showToast('Booking cancelled and seats restored.');
            }}
          />
        )}

        {activeTab === 'admin' && token && user?.role === 'ADMIN' && (
          <AdminDashboard
            token={token}
            events={events}
            allBookings={allBookings}
            onRefreshAll={() => {
              handleRefreshAll();
              showToast('Admin changes saved.');
            }}
          />
        )}
      </main>

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <BookingModal
        event={selectedEvent}
        token={token}
        onClose={() => setSelectedEvent(null)}
        onBooked={handleBookingCompleted}
        onRequireAuth={() => setAuthModalOpen(true)}
      />
    </div>
  );
}

export default App;