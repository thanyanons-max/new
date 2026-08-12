import {
  Vehicle,
  Driver,
  Booking,
  MaintenanceRecord,
  FuelLog,
  SchoolSettings,
  TelegramLog,
  UserProfile,
} from '../types';
import {
  INITIAL_VEHICLES,
  INITIAL_DRIVERS,
  INITIAL_BOOKINGS,
  INITIAL_MAINTENANCE,
  INITIAL_FUEL_LOGS,
  DEFAULT_SCHOOL_SETTINGS,
  INITIAL_USERS,
} from '../mockData';

const KEYS = {
  VEHICLES: 'sch_vehicles_v1',
  DRIVERS: 'sch_drivers_v1',
  BOOKINGS: 'sch_bookings_v1',
  MAINTENANCE: 'sch_maintenance_v1',
  FUEL_LOGS: 'sch_fuel_logs_v1',
  SETTINGS: 'sch_settings_v1',
  TELEGRAM_LOGS: 'sch_telegram_logs_v1',
  USERS: 'sch_users_v1',
};

export const loadVehicles = (): Vehicle[] => {
  try {
    const data = localStorage.getItem(KEYS.VEHICLES);
    return data ? JSON.parse(data) : INITIAL_VEHICLES;
  } catch (e) {
    console.error('Failed loading vehicles:', e);
    return INITIAL_VEHICLES;
  }
};

export const saveVehicles = (vehicles: Vehicle[]): void => {
  localStorage.setItem(KEYS.VEHICLES, JSON.stringify(vehicles));
};

export const loadDrivers = (): Driver[] => {
  try {
    const data = localStorage.getItem(KEYS.DRIVERS);
    return data ? JSON.parse(data) : INITIAL_DRIVERS;
  } catch (e) {
    console.error('Failed loading drivers:', e);
    return INITIAL_DRIVERS;
  }
};

export const saveDrivers = (drivers: Driver[]): void => {
  localStorage.setItem(KEYS.DRIVERS, JSON.stringify(drivers));
};

export const loadBookings = (): Booking[] => {
  try {
    const data = localStorage.getItem(KEYS.BOOKINGS);
    return data ? JSON.parse(data) : INITIAL_BOOKINGS;
  } catch (e) {
    console.error('Failed loading bookings:', e);
    return INITIAL_BOOKINGS;
  }
};

export const saveBookings = (bookings: Booking[]): void => {
  localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(bookings));
};

export const loadMaintenance = (): MaintenanceRecord[] => {
  try {
    const data = localStorage.getItem(KEYS.MAINTENANCE);
    return data ? JSON.parse(data) : INITIAL_MAINTENANCE;
  } catch (e) {
    console.error('Failed loading maintenance:', e);
    return INITIAL_MAINTENANCE;
  }
};

export const saveMaintenance = (records: MaintenanceRecord[]): void => {
  localStorage.setItem(KEYS.MAINTENANCE, JSON.stringify(records));
};

export const loadFuelLogs = (): FuelLog[] => {
  try {
    const data = localStorage.getItem(KEYS.FUEL_LOGS);
    return data ? JSON.parse(data) : INITIAL_FUEL_LOGS;
  } catch (e) {
    console.error('Failed loading fuel logs:', e);
    return INITIAL_FUEL_LOGS;
  }
};

export const saveFuelLogs = (logs: FuelLog[]): void => {
  localStorage.setItem(KEYS.FUEL_LOGS, JSON.stringify(logs));
};

export const loadSettings = (): SchoolSettings => {
  try {
    const data = localStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : DEFAULT_SCHOOL_SETTINGS;
  } catch (e) {
    console.error('Failed loading settings:', e);
    return DEFAULT_SCHOOL_SETTINGS;
  }
};

export const saveSettings = (settings: SchoolSettings): void => {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
};

export const loadTelegramLogs = (): TelegramLog[] => {
  try {
    const data = localStorage.getItem(KEYS.TELEGRAM_LOGS);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed loading telegram logs:', e);
    return [];
  }
};

export const saveTelegramLogs = (logs: TelegramLog[]): void => {
  localStorage.setItem(KEYS.TELEGRAM_LOGS, JSON.stringify(logs.slice(0, 100)));
};

export const loadUsers = (): UserProfile[] => {
  try {
    const data = localStorage.getItem(KEYS.USERS);
    return data ? JSON.parse(data) : INITIAL_USERS;
  } catch (e) {
    console.error('Failed loading users:', e);
    return INITIAL_USERS;
  }
};

export const saveUsers = (users: UserProfile[]): void => {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
};

export const resetAllData = (): void => {
  localStorage.removeItem(KEYS.VEHICLES);
  localStorage.removeItem(KEYS.DRIVERS);
  localStorage.removeItem(KEYS.BOOKINGS);
  localStorage.removeItem(KEYS.MAINTENANCE);
  localStorage.removeItem(KEYS.FUEL_LOGS);
  localStorage.removeItem(KEYS.SETTINGS);
  localStorage.removeItem(KEYS.TELEGRAM_LOGS);
  localStorage.removeItem(KEYS.USERS);
};
