import React, { useState, useCallback, useMemo } from 'react';
import { initialBookings, initialDrivers, initialUserCredentials } from './data/mockData';
import type { Booking, Driver, UserRole, AppNotification } from './types';
import { Tab } from './types';
import BottomNav from './components/BottomNav';
import AvailableBookingsScreen from './screens/AvailableBookingsScreen';
import MyRidesScreen from './screens/MyRidesScreen';
import ProfileScreen from './screens/ProfileScreen';
import BookingDetailScreen from './screens/BookingDetailScreen';
import AdminScreen from './screens/AdminScreen';
import LoginScreen from './screens/LoginScreen';
import RegistrationScreen from './screens/RegistrationScreen';
import AdminMonitorScreen from './screens/AdminMonitorScreen';
import AdminNotificationsScreen from './screens/AdminNotificationsScreen';
import ToastNotification from './components/ToastNotification';
import { BriefcaseIcon, ClipboardListIcon, UserIcon, PlusCircleIcon, LogOutIcon, BellIcon } from './components/icons/Icons';

type AuthScreen = 'login' | 'register';
type Toast = { message: string; type: 'success' | 'info' };

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Bookings);
  
  const [availableBookings, setAvailableBookings] = useState<Booking[]>(initialBookings);
  const [acceptedRides, setAcceptedRides] = useState<Booking[]>([]);
  
  const [drivers, setDrivers] = useState<Driver[]>(initialDrivers);
  const [userCredentials, setUserCredentials] = useState(initialUserCredentials);
  const [currentDriver, setCurrentDriver] = useState<Driver | null>(null);

  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = (message: string, type: Toast['type'] = 'info') => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 4000);
  };

  const addNotification = (message: string, type: AppNotification['type'] = 'info') => {
      const newNotification: AppNotification = {
          id: `notif-${Date.now()}`,
          message,
          timestamp: Date.now(),
          type,
      };
      setNotifications(prev => [newNotification, ...prev]);
  };

  const handleLogin = useCallback((mobile: string, password: string, intendedRole: UserRole): boolean => {
    const user = userCredentials[mobile];
    if (user && user.password === password && user.role === intendedRole) {
      setUserRole(user.role);
      if (user.role === 'ADMIN') {
        setActiveTab(Tab.Admin);
      } else {
        const driverProfile = drivers.find(d => d.mobile === mobile);
        setCurrentDriver(driverProfile || null);
        setActiveTab(Tab.Bookings);
      }
      return true; // Login successful
    }
    return false; // Login failed
  }, [userCredentials, drivers]);

  const handleLogout = useCallback(() => {
    setUserRole(null);
    setCurrentDriver(null);
    setAuthScreen('login');
    setActiveTab(Tab.Bookings); // Reset to default tab
  }, []);

  const handleRegister = useCallback((newDriverData: Omit<Driver, 'id' | 'rating' | 'profileImageUrl'>, password: string): boolean => {
      if (userCredentials[newDriverData.mobile]) {
          alert('A user with this mobile number already exists.');
          return false;
      }

      const newDriver: Driver = {
          ...newDriverData,
          id: `driver-${Date.now()}`,
          rating: 5.0, // Default rating for new drivers
          profileImageUrl: `https://picsum.photos/seed/driver${Date.now()}/200/200`,
      };
      
      setDrivers(prev => [...prev, newDriver]);
      setUserCredentials(prev => ({
          ...prev,
          [newDriver.mobile]: { password, role: 'DRIVER' }
      }));
      
      // Automatically log in the new driver
      setUserRole('DRIVER');
      setCurrentDriver(newDriver);
      setActiveTab(Tab.Bookings);
      return true;
  }, [userCredentials]);
  
  const handleSetActiveTab = useCallback((tab: Tab) => {
    if (tab === Tab.Logout) {
        handleLogout();
    } else {
        setActiveTab(tab);
    }
  }, [handleLogout]);

  const handleAcceptBooking = useCallback((bookingId: string) => {
    const bookingToAccept = availableBookings.find(b => b.id === bookingId);
    if (bookingToAccept && currentDriver) {
      setAvailableBookings(prev => prev.filter(b => b.id !== bookingId));
      setAcceptedRides(prev => [
        { ...bookingToAccept, status: 'ACCEPTED', driverId: currentDriver.id },
        ...prev
      ]);
      setSelectedBookingId(null); // Return to list view after accepting
      
      // Add notification for admin and simulate email
      addNotification(
        `Booking for ${bookingToAccept.city} accepted by ${currentDriver.name}. Email notification sent to 1mushaid51@gmail.com.`,
        'success'
      );
      // Show toast to driver
      showToast('Duty Accepted! The guest has been notified.', 'success');
    }
  }, [availableBookings, currentDriver]);
  
  const handleAddBooking = useCallback((newBookingData: Omit<Booking, 'id' | 'status' | 'driverId'>) => {
    const newBooking: Booking = {
      ...newBookingData,
      id: `booking-${Date.now()}`,
      status: 'AVAILABLE',
    };
    setAvailableBookings(prev => [newBooking, ...prev]);

    // Add notification for admin and simulate email
    addNotification(
        `New booking for ${newBooking.city} created. Email notification sent to 1mushaid51@gmail.com.`,
        'info'
    );
    showToast('Booking created successfully!', 'success');
  }, []);
  
  const handleCancelBooking = useCallback((bookingId: string) => {
      setAvailableBookings(prev => prev.filter(b => b.id !== bookingId));
      setAcceptedRides(prev => prev.filter(b => b.id !== bookingId));
  }, []);


  const handleSelectBooking = useCallback((bookingId: string) => {
    setSelectedBookingId(bookingId);
  }, []);

  const handleBackToList = useCallback(() => {
    setSelectedBookingId(null);
  }, []);

  const renderContent = () => {
    if (!currentDriver && userRole === 'DRIVER') {
        return <div className="text-center p-8">Loading driver profile...</div>;
    }

    switch (activeTab) {
      case Tab.Bookings:
        const selectedBooking = availableBookings.find(b => b.id === selectedBookingId);
        if (selectedBooking) {
            return <BookingDetailScreen booking={selectedBooking} onAccept={handleAcceptBooking} onBack={handleBackToList} />;
        }
        return <AvailableBookingsScreen bookings={availableBookings} onSelect={handleSelectBooking} />;
      case Tab.MyRides:
        return <MyRidesScreen rides={acceptedRides} />;
      case Tab.Profile:
        return currentDriver ? <ProfileScreen driver={currentDriver} /> : null;
      case Tab.Admin:
        return <AdminScreen onAddBooking={handleAddBooking} />;
      case Tab.AdminMonitor:
        return <AdminMonitorScreen 
                    acceptedRides={acceptedRides} 
                    availableBookings={availableBookings}
                    drivers={drivers}
                    onCancelBooking={handleCancelBooking}
                />;
      case Tab.AdminNotifications:
          return <AdminNotificationsScreen notifications={notifications} />;
      default:
        return <AvailableBookingsScreen bookings={availableBookings} onSelect={handleSelectBooking} />;
    }
  };

  const navItems = useMemo(() => {
    if (userRole === 'DRIVER') {
      return [
        { id: Tab.Bookings, label: 'Bookings', icon: BriefcaseIcon },
        { id: Tab.MyRides, label: 'My Rides', icon: ClipboardListIcon },
        { id: Tab.Profile, label: 'Profile', icon: UserIcon },
        { id: Tab.Logout, label: 'Logout', icon: LogOutIcon },
      ];
    }
    if (userRole === 'ADMIN') {
        return [
            { id: Tab.Admin, label: 'Create', icon: PlusCircleIcon },
            { id: Tab.AdminMonitor, label: 'Monitor', icon: ClipboardListIcon },
            { id: Tab.AdminNotifications, label: 'Notifications', icon: BellIcon },
            { id: Tab.Logout, label: 'Logout', icon: LogOutIcon },
        ];
    }
    return [];
  }, [userRole]);

  const renderAuthScreen = () => {
    switch(authScreen) {
        case 'login':
            return <LoginScreen onLogin={handleLogin} onNavigateToRegister={() => setAuthScreen('register')} />;
        case 'register':
            return <RegistrationScreen onRegister={handleRegister} onNavigateToLogin={() => setAuthScreen('login')} />;
        default:
             return <LoginScreen onLogin={handleLogin} onNavigateToRegister={() => setAuthScreen('register')} />;
    }
  }

  return (
    <div className="w-[375px] h-[812px] bg-gray-900 text-white font-sans rounded-3xl shadow-2xl overflow-hidden flex flex-col relative border-4 border-gray-700">
      {/* Phone Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-8 bg-gray-900 rounded-b-2xl border-x-4 border-b-4 border-gray-700 z-20"></div>

      {toast && <ToastNotification message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {!userRole ? (
        renderAuthScreen()
      ) : (
        <>
            <main className="flex-grow overflow-y-auto pt-10 pb-20">
                {renderContent()}
            </main>
            <footer className="absolute bottom-0 left-0 right-0 z-10">
                <BottomNav items={navItems} activeTab={activeTab} setActiveTab={handleSetActiveTab} />
            </footer>
        </>
      )}
    </div>
  );
};

export default App;