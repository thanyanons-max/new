export type UserRole = 'admin' | 'officer' | 'executive' | 'staff' | 'guest';
export type UserStatus = 'active' | 'suspended';

export interface UserProfile {
  id: string;
  username: string;
  password?: string;
  name: string;
  position: string;
  department: string;
  phone: string;
  email?: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string;
  createdAt?: string;
}

export type VehicleType = 'van' | 'pickup' | 'bus' | 'sedan' | 'suv';
export type VehicleStatus = 'available' | 'in_use' | 'maintenance' | 'disabled';

export interface Vehicle {
  id: string;
  code: string;
  name: string;
  type: VehicleType;
  brand: string;
  model: string;
  licensePlate: string;
  seatCount: number;
  status: VehicleStatus;
  imageUrl: string;
  regularDriverId?: string;
  currentMileage: number;
  fuelType: string;
  year: number;
  notes?: string;
}

export type DriverStatus = 'available' | 'on_duty' | 'leave';

export interface Driver {
  id: string;
  name: string;
  phone: string;
  licenseNo: string;
  licenseExpiry: string; // YYYY-MM-DD
  assignedVehicleId?: string;
  status: DriverStatus;
  avatarUrl: string;
  position: string;
}

export type BookingStatus =
  | 'draft'
  | 'pending'
  | 'approved'
  | 'assigned'
  | 'in_transit'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export interface ApprovalHistoryItem {
  step: string; // e.g. "ผู้ขอ", "หัวหน้างาน", "เจ้าหน้าที่พัสดุ", "ผู้อำนวยการ"
  approverName: string;
  approverRole: string;
  status: 'approved' | 'rejected' | 'pending';
  comment?: string;
  timestamp: string;
}

export interface PostTripLog {
  actualDepartureTime: string;
  actualReturnTime: string;
  startMileage: number;
  endMileage: number;
  distanceKm: number;
  fuelAddedLiters: number;
  fuelCostBaht: number;
  receiptNo?: string;
  receiptPhotoUrl?: string;
  issuesNotes?: string;
  driverNotes?: string;
  completedAt: string;
}

export interface BookingAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  uploadedAt: string;
}

export interface Booking {
  id: string;
  bookingNo: string; // e.g. BK-2569-0801
  requesterId: string;
  requesterName: string;
  requesterPosition: string;
  department: string;
  requesterPhone: string;
  
  departureDate: string; // YYYY-MM-DD
  returnDate: string; // YYYY-MM-DD
  departureTime: string; // HH:mm
  returnTime: string; // HH:mm
  
  origin: string;
  destination: string;
  pickupDropoff: string;
  purpose: string;
  
  passengerCount: number;
  passengerNames: string; // text list or line separated
  hasLuggage: boolean;
  luggageDetails?: string;
  
  officialDocNo?: string;
  officialOrderNo?: string;
  attachments?: BookingAttachment[];
  
  vehicleId?: string; // vehicle selected by user or assigned
  driverId?: string; // driver assigned by officer
  
  status: BookingStatus;
  rejectionReason?: string;
  approvalHistory: ApprovalHistoryItem[];
  
  postTripLog?: PostTripLog;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  reporterName: string;
  reporterPhone?: string;
  reportDate: string;
  issueTitle: string;
  issueDescription: string;
  photos?: string[];
  mileageAtReport: number;
  estimatedCost?: number;
  actualCost?: number;
  repairShop?: string;
  completionDate?: string;
  status: 'pending' | 'in_repair' | 'completed';
  createdAt: string;
}

export interface FuelLog {
  id: string;
  vehicleId: string;
  bookingId?: string;
  driverName: string;
  date: string;
  startMileage: number;
  endMileage: number;
  distanceKm: number;
  liters: number;
  costBaht: number;
  pricePerLiter: number;
  gasStation: string;
  receiptNo?: string;
  receiptPhotoUrl?: string;
  createdAt: string;
}

export interface TelegramConfig {
  botToken: string;
  chatId: string;
  enabled: boolean;
  notifyOnNew: boolean;
  notifyOnApprove: boolean;
  notifyOnReject: boolean;
  notifyOnAssign: boolean;
  notifyOnMaintenance: boolean;
}

export interface TelegramLog {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  sentToTelegram: boolean;
  chatId?: string;
}

export interface SchoolSettings {
  schoolName: string;
  schoolAddress: string;
  schoolPhone: string;
  schoolLogoUrl: string;
  principalName: string;
  principalPosition: string;
  vehicleOfficerName: string;
  vehicleOfficerPosition: string;
  enableDemoModeSwitching?: boolean;
  telegramConfig: TelegramConfig;
}
