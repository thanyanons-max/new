import React, { useState, useMemo } from 'react';
import { Booking, Vehicle } from '../types';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Filter,
  Car,
  Users,
  MapPin,
  Clock,
  Eye,
  CheckCircle2,
} from 'lucide-react';

interface CalendarViewProps {
  bookings: Booking[];
  vehicles: Vehicle[];
  onSelectBooking: (booking: Booking) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  bookings,
  vehicles,
  onSelectBooking,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 7, 12)); // August 2026
  const [selectedVehicleFilter, setSelectedVehicleFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');

  // Month Math
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  const yearBE = year + 543;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sun

  const daysGrid = useMemo(() => {
    const grid: Array<{ day: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      grid.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = String(month + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      grid.push({
        day: d,
        dateStr: `${year}-${mStr}-${dStr}`,
      });
    }
    return grid;
  }, [year, month, daysInMonth, firstDayOfWeek]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Filter bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (b.status === 'rejected' || b.status === 'cancelled') return false;
      if (selectedVehicleFilter !== 'all' && b.vehicleId !== selectedVehicleFilter) return false;
      return true;
    });
  }, [bookings, selectedVehicleFilter]);

  // Map bookings to dates
  const getBookingsForDate = (dateStr: string) => {
    if (!dateStr) return [];
    return filteredBookings.filter(
      (b) => b.departureDate <= dateStr && b.returnDate >= dateStr
    );
  };

  return (
    <div className="space-y-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      {/* Calendar Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              📅 ปฏิทินการใช้รถราชการโรงเรียน
            </h1>
            <p className="text-xs text-slate-500">
              แสดงตารางปฏิบัติงานและคิวรถราชการแบบ Real-time
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Vehicle Filter */}
          <div className="flex items-center space-x-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedVehicleFilter}
              onChange={(e) => setSelectedVehicleFilter(e.target.value)}
              className="bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="all">🚗 กรองรถทั้งหมด ({vehicles.length} คัน)</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.licensePlate})
                </option>
              ))}
            </select>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-white text-slate-700 rounded-lg transition-colors cursor-pointer"
              title="เดือนก่อนหน้า"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-800 px-3 min-w-[120px] text-center">
              {thaiMonths[month]} {yearBE}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 hover:bg-white text-slate-700 rounded-lg transition-colors cursor-pointer"
              title="เดือนถัดไป"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleToday}
            className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold rounded-xl border border-blue-200 transition-colors cursor-pointer"
          >
            วันนี้
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        {/* Day Header */}
        <div className="grid grid-cols-7 bg-slate-100 text-center text-xs font-bold text-slate-700 py-2.5 border-b border-slate-200">
          <div className="text-rose-600">อาทิตย์</div>
          <div>จันทร์</div>
          <div>อังคาร</div>
          <div>พุธ</div>
          <div>พฤหัสบดี</div>
          <div>ศุกร์</div>
          <div className="text-blue-600">เสาร์</div>
        </div>

        {/* Days Matrix */}
        <div className="grid grid-cols-7 auto-rows-fr bg-slate-50 gap-px">
          {daysGrid.map((item, idx) => {
            if (!item.day || !item.dateStr) {
              return <div key={`empty-${idx}`} className="bg-slate-50 min-h-[110px]" />;
            }

            const dayBookings = getBookingsForDate(item.dateStr);
            const isToday =
              new Date().toISOString().split('T')[0] === item.dateStr;

            return (
              <div
                key={item.dateStr}
                className={`bg-white min-h-[120px] p-1.5 flex flex-col justify-between hover:bg-slate-50/80 transition-colors ${
                  isToday ? 'ring-2 ring-blue-500 ring-inset bg-blue-50/20' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                      isToday
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-700'
                    }`}
                  >
                    {item.day}
                  </span>

                  {dayBookings.length > 0 && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-semibold">
                      {dayBookings.length} คิว
                    </span>
                  )}
                </div>

                {/* Day Bookings List */}
                <div className="space-y-1 overflow-y-auto max-h-[85px]">
                  {dayBookings.map((b) => {
                    const vehicle = vehicles.find((v) => v.id === b.vehicleId);
                    const isPending = b.status === 'pending';

                    return (
                      <div
                        key={b.id}
                        onClick={() => onSelectBooking(b)}
                        className={`p-1.5 rounded-lg text-[11px] border cursor-pointer transition-all transform hover:scale-[1.02] ${
                          isPending
                            ? 'bg-amber-50 text-amber-900 border-amber-300'
                            : 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100'
                        }`}
                        title={`${b.destination} - ${b.purpose}`}
                      >
                        <div className="font-bold truncate flex items-center gap-1">
                          {isPending ? '🟠' : '🟢'} {b.destination}
                        </div>
                        <div className="text-[10px] text-slate-600 truncate">
                          🚐 {vehicle ? vehicle.licensePlate : 'ยังไม่จัดรถ'} ({b.departureTime})
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div className="flex items-center space-x-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            <span>อนุมัติแล้ว</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            <span>รออนุมัติ</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
            <span>กำลังเดินทาง</span>
          </span>
        </div>

        <p className="text-[11px] text-slate-400">
          💡 คลิกที่รายการในปฏิทินเพื่อดูรายละเอียดเพิ่มเติมและพิมพ์ใบขอใช้รถ
        </p>
      </div>
    </div>
  );
};
