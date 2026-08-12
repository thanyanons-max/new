import React from 'react';
import { Vehicle, Booking } from '../types';
import { Users, Fuel, Calendar, CheckCircle2, AlertTriangle, Wrench, ShieldCheck } from 'lucide-react';

interface VehicleSelectorCardProps {
  vehicle: Vehicle;
  bookings: Booking[];
  selectedVehicleId?: string;
  startDate?: string;
  endDate?: string;
  onSelect: (vehicle: Vehicle) => void;
}

export const VehicleSelectorCard: React.FC<VehicleSelectorCardProps> = ({
  vehicle,
  bookings,
  selectedVehicleId,
  startDate,
  endDate,
  onSelect,
}) => {
  // Check conflict for selected date range
  const hasConflict = React.useMemo(() => {
    if (!startDate || !endDate) return false;

    return bookings.some((b) => {
      if (b.vehicleId !== vehicle.id) return false;
      if (b.status === 'rejected' || b.status === 'cancelled') return false;

      // Date overlap check
      const bStart = new Date(b.departureDate);
      const bEnd = new Date(b.returnDate);
      const reqStart = new Date(startDate);
      const reqEnd = new Date(endDate);

      return reqStart <= bEnd && reqEnd >= bStart;
    });
  }, [bookings, vehicle.id, startDate, endDate]);

  const isMaintenance = vehicle.status === 'maintenance';
  const isDisabled = vehicle.status === 'disabled';
  const isSelected = selectedVehicleId === vehicle.id;
  const isAvailable = vehicle.status === 'available' && !hasConflict && !isMaintenance && !isDisabled;

  const statusBadges = {
    available: { label: '🟢 พร้อมใช้งาน', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    in_use: { label: '🔵 กำลังใช้งาน', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    maintenance: { label: '🟠 อยู่ระหว่างซ่อมบำรุง', color: 'bg-amber-100 text-amber-800 border-amber-200' },
    disabled: { label: '🔴 งดใช้งาน', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  };

  return (
    <div
      className={`relative bg-white rounded-2xl border transition-all overflow-hidden flex flex-col ${
        isSelected
          ? 'border-blue-600 ring-2 ring-blue-500/30 shadow-lg'
          : isAvailable
          ? 'border-slate-200 hover:border-blue-300 hover:shadow-md'
          : 'border-slate-200 opacity-80 bg-slate-50'
      }`}
    >
      {/* Image Header with License Badge */}
      <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
        <img
          src={vehicle.imageUrl}
          alt={vehicle.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            // Fallback image if unsplash link fails
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800';
          }}
        />

        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-xs px-2.5 py-1 rounded-lg font-mono font-bold tracking-wider shadow-md">
          {vehicle.licensePlate}
        </div>

        <div className="absolute top-3 right-3">
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium border shadow-sm ${statusBadges[vehicle.status]?.color}`}>
            {statusBadges[vehicle.status]?.label}
          </span>
        </div>

        {hasConflict && (
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-[2px] flex items-center justify-center p-4 text-center">
            <div className="bg-rose-600 text-white text-xs px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 shadow-lg">
              <AlertTriangle className="w-4 h-4" />
              <span>ถูกจองแล้วในช่วงเวลานี้</span>
            </div>
          </div>
        )}
      </div>

      {/* Body Details */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
              {vehicle.brand} {vehicle.model}
            </span>
            <span className="text-xs text-slate-400">ปี {vehicle.year}</span>
          </div>
          <h3 className="font-bold text-slate-800 text-sm mt-0.5 line-clamp-1">
            {vehicle.name}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          <div className="flex items-center space-x-1.5">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            <span>{vehicle.seatCount} ที่นั่ง</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Fuel className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate">{vehicle.fuelType}</span>
          </div>
          <div className="flex items-center space-x-1.5 col-span-2">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            <span>ไมล์ล่าสุด: {vehicle.currentMileage.toLocaleString()} กม.</span>
          </div>
        </div>

        {vehicle.notes && (
          <p className="text-xs text-slate-500 italic line-clamp-1">
            "{vehicle.notes}"
          </p>
        )}

        {/* Action Selection Button */}
        <button
          type="button"
          disabled={!isAvailable}
          onClick={() => isAvailable && onSelect(vehicle)}
          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            isSelected
              ? 'bg-blue-600 text-white shadow-md'
              : isAvailable
              ? 'bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
          }`}
        >
          {isSelected ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>เลือกรถคันนี้แล้ว</span>
            </>
          ) : isMaintenance ? (
            <>
              <Wrench className="w-4 h-4" />
              <span>กำลังส่งซ่อม</span>
            </>
          ) : hasConflict ? (
            <>
              <Calendar className="w-4 h-4" />
              <span>มีคิวใช้งานแล้ว</span>
            </>
          ) : (
            <span>[ เลือกรถคันนี้ ]</span>
          )}
        </button>
      </div>
    </div>
  );
};
