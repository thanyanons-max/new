import React, { useState } from 'react';
import { Booking, Vehicle, Driver, SchoolSettings, UserRole } from '../types';
import { formatThaiFullDate, formatThaiDateRange } from '../utils/dateUtils';
import {
  sendTelegramNotification,
  formatApprovalMsg,
  formatRejectionMsg,
} from '../utils/telegram';
import {
  CheckSquare,
  XCircle,
  CheckCircle2,
  AlertTriangle,
  Car,
  User,
  Clock,
  ShieldCheck,
  Building,
  FileText,
  Printer,
  Calendar,
  Lock,
  UserCheck,
  LogIn,
} from 'lucide-react';

interface ApprovalCenterProps {
  bookings: Booking[];
  vehicles: Vehicle[];
  drivers: Driver[];
  schoolSettings: SchoolSettings;
  currentRole: UserRole;
  onUpdateBooking: (updated: Booking) => void;
  onOpenPrintForm: (booking: Booking) => void;
  onOpenLoginModal?: () => void;
}

export const ApprovalCenter: React.FC<ApprovalCenterProps> = ({
  bookings,
  vehicles,
  drivers,
  schoolSettings,
  currentRole,
  onUpdateBooking,
  onOpenPrintForm,
  onOpenLoginModal,
}) => {
  const canApprove = currentRole === 'admin' || currentRole === 'executive';

  if (!canApprove) {
    return (
      <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm max-w-2xl mx-auto text-center space-y-6 my-8">
        <div className="w-16 h-16 bg-purple-100 text-purple-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
          <Lock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="bg-purple-100 text-purple-900 border border-purple-300 text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5" />
            <span>เฉพาะ ผอ. / ผู้บริหาร & Admin เท่านั้น</span>
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            ไม่มีสิทธิ์เข้าถึงศูนย์พิจารณาอนุมัติคำขอจองรถ
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
            ตามระเบียบการขอใช้รถยนต์ส่วนกลางของโรงเรียน
            เฉพาะผู้อำนวยการโรงเรียน (ผอ.) หรือผู้ดูแลระบบ (Admin) เท่านั้นที่ได้รับมอบหมายสิทธิ์ในการพิจารณาอนุมัติคำขอ
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs text-slate-600 space-y-1">
          <p className="font-bold text-slate-800">💡 วิธีทดสอบสิทธิ์อนุมัติ:</p>
          <p>• ท่านสามารถกดปุ่มสลับบัญชีด้านล่างแล้วเลือก <b>"ผู้อำนวยการโรงเรียน (director)"</b> หรือ <b>"ผู้ดูแลระบบ (admin)"</b> เพื่อทดสอบกระบวนการอนุมัติได้ทันที</p>
        </div>

        {onOpenLoginModal && (
          <button
            onClick={onOpenLoginModal}
            className="px-6 py-3 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-700/30 transition-all inline-flex items-center space-x-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>เข้าสู่ระบบในฐานะ ผอ. / Admin</span>
          </button>
        )}
      </div>
    );
  }

  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const [selectedBookingId, setSelectedBookingId] = useState<string>(
    pendingBookings[0]?.id || bookings[0]?.id || ''
  );

  const activeBooking = bookings.find((b) => b.id === selectedBookingId);

  // Assignment form state
  const [assignVehicleId, setAssignVehicleId] = useState<string>(
    activeBooking?.vehicleId || ''
  );
  const [assignDriverId, setAssignDriverId] = useState<string>(
    activeBooking?.driverId || ''
  );
  const [approvalComment, setApprovalComment] = useState<string>('เห็นควรอนุมัติให้เดินทางไปราชการตามระเบียบ');
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [showRejectModal, setShowRejectModal] = useState<boolean>(false);

  // Sync state when active booking changes
  React.useEffect(() => {
    if (activeBooking) {
      setAssignVehicleId(activeBooking.vehicleId || vehicles[0]?.id || '');
      setAssignDriverId(activeBooking.driverId || drivers[0]?.id || '');
    }
  }, [selectedBookingId, activeBooking]);

  // Driver conflict warning checker
  const driverConflict = React.useMemo(() => {
    if (!activeBooking || !assignDriverId) return null;

    return bookings.find((b) => {
      if (b.id === activeBooking.id) return false;
      if (b.driverId !== assignDriverId) return false;
      if (b.status === 'rejected' || b.status === 'cancelled') return false;

      // Date check
      return (
        activeBooking.departureDate <= b.returnDate &&
        activeBooking.returnDate >= b.departureDate
      );
    });
  }, [activeBooking, assignDriverId, bookings]);

  const handleApprove = async () => {
    if (!activeBooking) return;

    const selectedVehicle = vehicles.find((v) => v.id === assignVehicleId);
    const selectedDriver = drivers.find((d) => d.id === assignDriverId);

    const nowStr = new Date().toLocaleString('th-TH');

    const updatedBooking: Booking = {
      ...activeBooking,
      vehicleId: assignVehicleId,
      driverId: assignDriverId,
      status: 'approved',
      approvalHistory: [
        ...activeBooking.approvalHistory,
        {
          step: 'ผู้อำนวยการอนุมัติ',
          approverName: schoolSettings.principalName,
          approverRole: 'ผู้อำนวยการโรงเรียน',
          status: 'approved',
          comment: approvalComment,
          timestamp: nowStr,
        },
      ],
      updatedAt: nowStr,
    };

    onUpdateBooking(updatedBooking);

    // Send Telegram Notification
    const msg = formatApprovalMsg(
      updatedBooking,
      schoolSettings.principalName,
      selectedVehicle?.name,
      selectedDriver?.name
    );
    await sendTelegramNotification(schoolSettings.telegramConfig, msg, 'success');
  };

  const handleReject = async () => {
    if (!activeBooking) return;

    const nowStr = new Date().toLocaleString('th-TH');

    const updatedBooking: Booking = {
      ...activeBooking,
      status: 'rejected',
      rejectionReason,
      approvalHistory: [
        ...activeBooking.approvalHistory,
        {
          step: 'การอนุมัติ',
          approverName: schoolSettings.principalName,
          approverRole: 'ผู้อำนวยการโรงเรียน',
          status: 'rejected',
          comment: rejectionReason,
          timestamp: nowStr,
        },
      ],
      updatedAt: nowStr,
    };

    onUpdateBooking(updatedBooking);
    setShowRejectModal(false);

    // Send Telegram Notification
    const msg = formatRejectionMsg(updatedBooking, rejectionReason);
    await sendTelegramNotification(schoolSettings.telegramConfig, msg, 'warning');
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              ✅ ศูนย์พิจารณาอนุมัติและจัดสรรพนักงานขับรถ
            </h1>
            <p className="text-xs text-slate-500">
              สำหรับหัวหน้างาน เจ้าหน้าที่ยานพาหนะ และผู้อำนวยการตรวจสอบคำขอจองรถ
            </p>
          </div>
        </div>

        <span className="bg-amber-100 text-amber-900 text-xs font-bold px-3 py-1.5 rounded-full border border-amber-200">
          รออนุมัติ {pendingBookings.length} รายการ
        </span>
      </div>

      {/* Main Grid: Pending List on Left, Active Approval Form on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Pending Requests Queue */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            รายการคำขอรอพิจารณา
          </h2>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {bookings.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">ไม่มีรายการคำขอ</p>
            ) : (
              bookings.map((b) => {
                const isSelected = b.id === selectedBookingId;
                const isPending = b.status === 'pending';

                return (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBookingId(b.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20 shadow-sm'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-slate-900">
                        {b.bookingNo}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isPending
                            ? 'bg-amber-100 text-amber-800'
                            : b.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isPending
                          ? '🟠 รออนุมัติ'
                          : b.status === 'approved'
                          ? '🟢 อนุมัติแล้ว'
                          : '🔴 ไม่อนุมัติ'}
                      </span>
                    </div>

                    <p className="font-bold text-slate-800 text-xs mt-1">
                      {b.requesterName} ({b.department})
                    </p>
                    <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">
                      <b>ไป:</b> {b.destination}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      📅 {formatThaiDateRange(b.departureDate, b.returnDate)}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Detailed Inspection & Approval Form */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          {!activeBooking ? (
            <div className="p-12 text-center text-slate-400">
              โปรดเลือกรายการคำขอที่ต้องการตรวจสอบจากฝั่งซ้าย
            </div>
          ) : (
            <>
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-sm font-extrabold text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200">
                      {activeBooking.bookingNo}
                    </span>
                    <span className="text-xs text-slate-400">
                      ยื่นคำสั่งเมื่อ: {activeBooking.createdAt}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mt-1">
                    {activeBooking.destination}
                  </h2>
                </div>

                <button
                  onClick={() => onOpenPrintForm(activeBooking)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-slate-600" />
                  <span>พิมพ์ใบขออนุญาต (แบบ 3)</span>
                </button>
              </div>

              {/* Detail Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Requester Box */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <p className="font-bold text-slate-700 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    <span>ผู้ขอใช้รถ: {activeBooking.requesterName}</span>
                  </p>
                  <p className="text-slate-600">ตำแหน่ง: {activeBooking.requesterPosition}</p>
                  <p className="text-slate-600">กลุ่มงาน: {activeBooking.department}</p>
                  <p className="text-slate-600">เบอร์โทร: {activeBooking.requesterPhone}</p>
                </div>

                {/* Schedule Box */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <p className="font-bold text-slate-700 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    <span>กำหนดการเดินทาง:</span>
                  </p>
                  <p className="text-slate-800 font-medium">
                    ขาไป: {formatThaiFullDate(activeBooking.departureDate)} เวลา {activeBooking.departureTime} น.
                  </p>
                  <p className="text-slate-800 font-medium">
                    ขากลับ: {formatThaiFullDate(activeBooking.returnDate)} เวลา {activeBooking.returnTime} น.
                  </p>
                  <p className="text-slate-600">
                    ผู้โดยสาร: {activeBooking.passengerCount} คน | สัมภาระ:{' '}
                    {activeBooking.hasLuggage ? 'มี' : 'ไม่มี'}
                  </p>
                </div>

                {/* Purpose */}
                <div className="sm:col-span-2 p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <p className="font-bold text-slate-700">วัตถุประสงค์ / ภารกิจ:</p>
                  <p className="text-slate-800">{activeBooking.purpose}</p>
                </div>
              </div>

              {/* Assignment Controls for Vehicle & Driver */}
              <div className="bg-blue-50/60 p-5 rounded-2xl border border-blue-200 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>การจัดสรรรถราชการและพนักงานขับรถ</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {/* Select Vehicle */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      เลือกรถราชการ *
                    </label>
                    <select
                      value={assignVehicleId}
                      onChange={(e) => setAssignVehicleId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.licensePlate}) - {v.seatCount} ที่นั่ง
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select Driver */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      จัดพนักงานขับรถ *
                    </label>
                    <select
                      value={assignDriverId}
                      onChange={(e) => setAssignDriverId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.phone})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Driver Schedule Conflict Warning */}
                {driverConflict && (
                  <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-xs flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <div>
                      <b>⚠️ เตือนคนขับติดภารกิจซ้อน!</b> พนักงานขับรถท่านนี้มีกำหนดการไปราชการเรื่อง "{driverConflict.destination}" ในช่วงเวลา {formatThaiDateRange(driverConflict.departureDate, driverConflict.returnDate)} เช่นกัน
                    </div>
                  </div>
                )}

                {/* Approval Comment */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    ความเห็นของผู้อนุมัติ / คำสั่ง
                  </label>
                  <input
                    type="text"
                    value={approvalComment}
                    onChange={(e) => setApprovalComment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  onClick={() => setShowRejectModal(true)}
                  className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  <span>ไม่อนุมัติ</span>
                </button>

                <button
                  onClick={handleApprove}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>อนุมัติการขอใช้รถราชการ</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-600" />
              <span>ระบุเหตุผลที่ไม่ไม่อนุมัติ</span>
            </h3>

            <p className="text-xs text-slate-500">
              เหตุผลที่ระบุจะถูกส่งผ่าน Telegram และบันทึกในประวัติการอนุมัติเอกสาร
            </p>

            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="เช่น รถราชการทุกคันติดภารกิจซ้อน หรือ ภารกิจไม่ตรงตามหลักเกณฑ์"
              className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleReject}
                className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-xl shadow-md"
              >
                ยืนยันไม่อนุมัติ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
