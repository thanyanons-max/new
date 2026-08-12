import React from 'react';
import { Vehicle, Booking, Driver, MaintenanceRecord } from '../types';
import { formatThaiFullDate, formatThaiDateRange } from '../utils/dateUtils';
import {
  Car,
  CheckCircle2,
  Clock,
  Wrench,
  Navigation,
  CalendarDays,
  PlusCircle,
  Building,
  Users,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';

interface DashboardProps {
  vehicles: Vehicle[];
  bookings: Booking[];
  drivers: Driver[];
  maintenance: MaintenanceRecord[];
  onNewBookingClick: () => void;
  onGoToApprovals: () => void;
  onGoToCalendar: () => void;
  onSelectBookingForDetail: (booking: Booking) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  vehicles,
  bookings,
  drivers,
  maintenance,
  onNewBookingClick,
  onGoToApprovals,
  onGoToCalendar,
  onSelectBookingForDetail,
}) => {
  // Stats
  const totalVehicles = vehicles.length;
  const availableVehicles = vehicles.filter((v) => v.status === 'available').length;
  const inUseVehicles = vehicles.filter((v) => v.status === 'in_use').length;
  const maintenanceVehicles = vehicles.filter((v) => v.status === 'maintenance' || v.status === 'disabled').length;
  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const approvedBookings = bookings.filter((b) => b.status === 'approved' || b.status === 'assigned');
  
  // Today's Date String YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysBookings = bookings.filter(
    (b) => b.departureDate <= todayStr && b.returnDate >= todayStr && (b.status === 'approved' || b.status === 'assigned' || b.status === 'in_transit')
  );

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Action */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Car className="w-80 h-80 text-white" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-1">
              <span>ศูนย์ควบคุมและบริหารจัดการยานพาหนะ</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              ระบบจองยานพาหนะไปราชการ
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              ติดตามสถานะการใช้รถราชการ ตารางเวลา คำขออนุมัติ และข้อมูลการเดินทางแบบ Real-time
            </p>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <button
              onClick={onNewBookingClick}
              className="px-5 py-3 bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center space-x-2 transform hover:-translate-y-0.5 cursor-pointer"
            >
              <PlusCircle className="w-5 h-5" />
              <span>ขอใช้รถราชการ</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
        {/* Total Vehicles */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-slate-100 text-slate-700 rounded-xl">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">🚗 รถทั้งหมด</div>
            <div className="text-2xl font-bold text-slate-900">{totalVehicles} <span className="text-xs text-slate-400 font-normal">คัน</span></div>
          </div>
        </div>

        {/* Available */}
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-emerald-700 font-medium">🟢 ว่างพร้อมใช้</div>
            <div className="text-2xl font-bold text-emerald-900">{availableVehicles} <span className="text-xs text-slate-400 font-normal">คัน</span></div>
          </div>
        </div>

        {/* In Use */}
        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Navigation className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-blue-700 font-medium">🔵 กำลังใช้งาน</div>
            <div className="text-2xl font-bold text-blue-900">{inUseVehicles} <span className="text-xs text-slate-400 font-normal">คัน</span></div>
          </div>
        </div>

        {/* Pending Approval */}
        <div
          onClick={onGoToApprovals}
          className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm flex items-center space-x-3 cursor-pointer hover:border-amber-400 transition-all"
        >
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl relative">
            <Clock className="w-6 h-6" />
            {pendingBookings.length > 0 && (
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-amber-500 ring-2 ring-white animate-ping" />
            )}
          </div>
          <div>
            <div className="text-xs text-amber-700 font-medium">🟠 รออนุมัติ</div>
            <div className="text-2xl font-bold text-amber-900">{pendingBookings.length} <span className="text-xs text-slate-400 font-normal">รายการ</span></div>
          </div>
        </div>

        {/* Maintenance */}
        <div className="bg-white p-4 rounded-2xl border border-rose-100 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-rose-700 font-medium">🔴 ส่งซ่อม/งดใช้</div>
            <div className="text-2xl font-bold text-rose-900">{maintenanceVehicles} <span className="text-xs text-slate-400 font-normal">คัน</span></div>
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Today's Schedule & In-Transit Trips */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Schedule */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <CalendarDays className="w-5 h-5 text-blue-600" />
                <h2 className="font-bold text-slate-800 text-lg">
                  📅 ตารางการใช้รถวันนี้ ({formatThaiFullDate(new Date())})
                </h2>
              </div>
              <button
                onClick={onGoToCalendar}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <span>ดูปฏิทินทั้งหมด</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {todaysBookings.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-100 rounded-xl bg-slate-50">
                <Car className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500 font-medium text-sm">วันนี้ไม่มีกำหนดการใช้รถราชการ</p>
                <p className="text-xs text-slate-400 mt-1">ท่านสามารถกดจองรถเพื่อขอใช้งานล่วงหน้าได้ตลอดเวลา</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todaysBookings.map((b) => {
                  const matchedVehicle = vehicles.find((v) => v.id === b.vehicleId);
                  const matchedDriver = drivers.find((d) => d.id === b.driverId);

                  return (
                    <div
                      key={b.id}
                      onClick={() => onSelectBookingForDetail(b)}
                      className="p-4 bg-slate-50 hover:bg-blue-50/50 rounded-xl border border-slate-200 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="bg-blue-100 text-blue-800 font-mono text-xs px-2 py-0.5 rounded font-bold">
                            {b.departureTime} - {b.returnTime} น.
                          </span>
                          <span className="font-bold text-slate-800 text-sm">{b.destination}</span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-1">
                          <b>ผู้ขอ:</b> {b.requesterName} ({b.department}) | <b>ภารกิจ:</b> {b.purpose}
                        </p>
                        <div className="flex items-center space-x-3 text-xs text-slate-500 pt-1">
                          <span className="flex items-center gap-1">
                            <Car className="w-3.5 h-3.5 text-slate-400" />
                            {matchedVehicle ? matchedVehicle.name : 'ยังไม่จัดรถ'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            {matchedDriver ? matchedDriver.name : 'ยังไม่จัดคนขับ'}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-semibold">
                          {b.status === 'in_transit' ? '🔵 กำลังเดินทาง' : '🟢 อนุมัติแล้ว'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Vehicle Fleet Status Cards Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
              <Car className="w-5 h-5 text-blue-600" />
              <span>สถานะรถราชการทั้งหมด</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {vehicles.map((v) => (
                <div key={v.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center space-x-3">
                  <img
                    src={v.imageUrl}
                    alt={v.name}
                    className="w-16 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800 truncate">{v.name}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                          v.status === 'available'
                            ? 'bg-emerald-100 text-emerald-800'
                            : v.status === 'in_use'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {v.status === 'available' ? '🟢 ว่าง' : v.status === 'in_use' ? '🔵 กำลังใช้' : '🔴 ซ่อม/งดใช้'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">{v.licensePlate} • {v.seatCount} ที่นั่ง</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Pending Approval List & Quick Actions */}
        <div className="space-y-6">
          {/* Pending Approval List */}
          <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-amber-600" />
                <h2 className="font-bold text-slate-800 text-lg">🔔 รายการรออนุมัติ ({pendingBookings.length})</h2>
              </div>
            </div>

            {pendingBookings.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                ไม่มีคำขอรออนุมัติในขณะนี้
              </div>
            ) : (
              <div className="space-y-3">
                {pendingBookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200/70 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-900 font-mono">{b.bookingNo}</span>
                      <span className="text-[10px] text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full font-semibold">
                        {formatThaiDateRange(b.departureDate, b.returnDate)}
                      </span>
                    </div>

                    <p className="font-medium text-slate-800">
                      <b>{b.requesterName}</b> ({b.department})
                    </p>
                    <p className="text-slate-600 line-clamp-1">
                      <b>ปลายทาง:</b> {b.destination}
                    </p>

                    <button
                      onClick={onGoToApprovals}
                      className="w-full mt-1 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-bold text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer shadow-sm"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>ตรวจสอบและอนุมัติ</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Drivers List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="font-bold text-slate-800 text-base mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span>พนักงานขับรถ</span>
            </h2>

            <div className="space-y-2.5">
              {drivers.map((d) => (
                <div key={d.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs">
                  <div className="flex items-center space-x-2.5">
                    <img src={d.avatarUrl} alt={d.name} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                    <div>
                      <p className="font-bold text-slate-800">{d.name}</p>
                      <p className="text-slate-500 text-[11px]">{d.phone}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    d.status === 'available' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {d.status === 'available' ? '🟢 พร้อมรับงาน' : '🔵 ปฏิบัติหน้าที่'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
