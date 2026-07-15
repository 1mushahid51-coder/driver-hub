export enum DutyType {
  Local = 'Local',
  Outstation = 'Outstation',
  AirportTransfer = 'Airport Transfer',
}

export enum VehicleType {
  Sedan = 'Sedan',
  SUV = 'SUV',
  Hatchback = 'Hatchback',
  Luxury = 'Luxury',
}

export interface Booking {
  id: string;
  city: string;
  dutyType: DutyType;
  vehicleType: VehicleType;
  days: number;
  startDate: string;
  status: 'AVAILABLE' | 'ACCEPTED';
  guestDetails?: {
    name: string;
    contact: string;
  };
  driverId?: string;
}

export interface Vehicle {
  make: string;
  model: string;
  licensePlate: string;
  type: VehicleType;
  imageUrl: string;
}

export interface Driver {
  id: string;
  name: string;
  mobile: string;
  rating: number;
  yearsOfExperience: number;
  profileImageUrl: string;
  vehicle: Vehicle;
}

export type UserRole = 'DRIVER' | 'ADMIN';

export enum Tab {
    Bookings = 'BOOKINGS',
    MyRides = 'MY_RIDES',
    Profile = 'PROFILE',
    Admin = 'ADMIN',
    AdminMonitor = 'ADMIN_MONITOR',
    AdminNotifications = 'ADMIN_NOTIFICATIONS',
    Logout = 'LOGOUT',
}

export interface AppNotification {
    id: string;
    message: string;
    timestamp: number;
    type: 'success' | 'info';
}