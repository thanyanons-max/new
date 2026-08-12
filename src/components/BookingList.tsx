import React, { useState, useMemo } from 'react';
import { Booking, Vehicle, Driver, UserRole } from '../types';
import { formatThaiFullDate, formatThaiDateRange } from '../utils/dateUtils';
import {
  Search,
  Filter,
  FileText,
  Eye,
  CheckCircle2,
  Clock,
  XCircle,
  Car,
  Users,
  Calendar,
  Gauge,
  Printer,
  Trash2,
  PlusCircle,
  Edit2,
  Shield,
  Save,
  X,
} from 'lucide-react';

interface BookingListProps {
  bookings: Booking[];
  vehicles: Vehicle[];
  drivers: Driver[];
  currentRole: UserRole;
  onSelectBooking: (booking: Booking) => void;
  onOpenPrintForm: (booking: Booking) => void;
  onOpenPostTripLog: (booking: Booking) => void;
  onCancelBooking: (bookingId: string) => void;
  onNewBookingClick: () => void;
  onDeleteBooking?: (bookingId: string) => void;
  onUpdateBooking?: (updatedBooking: Booking) => void;
}

export const BookingList: React.FC<BookingListProps> = ({
  bookings,
  vehicles,
  drivers,
  currentRole,
  onSelectBooking,
  onOpenPrintForm,
  onOpenPostTripLog,
  onCancelBooking,
  onNewBookingClick,
  onDeleteBooking,
  onUpdateBooking,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const isAdmin = currentRole === 'admin';
  const isGuest = currentRole === 'guest';

  const handleAdminSaveBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBooking && onUpdateBooking) {
      onUpdateBooking(editingBooking);
      setEditingBooking(null);
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesSearch =
        b.bookingNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.requesterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.purpose.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ? true : b.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchTerm, statusFilter]);

  const statusBadges: Record<
    string,
    { label: string; color: string; icon: React.ReactNode }
  > = {
    pending: {
      label: '🟠 รออนุมัติ',
      color: 'bg-amber-100 text-amber-800 border-amber-200',
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    approved: {
      label: '🟢 อนุมัติแล้ว',
      color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    assigned: {
      label: '🔵 จัดรถแล้ว',
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      icon: <Car className="w-3.5 h-3.5" />,
    },
    in_transit: {
      label: '🚘 กำลังเดินทาง',
      color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      icon: <Car className="w-3.5 h-3.5" />,
    },
    completed: {
      label: '✅ เสร็จสิ้นภารกิจ',
      color: 'bg-slate-100 text-slate-800 border-slate-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    rejected: {
      label: '🔴 ไม่อนุมัติ',
      color: 'bg-rose-100 text-rose-800 border-rose-200',
      icon: <XCircle className="w-3.5 h-3.5" />,
    },
    cancelled: {
      label: '⚪ ยกเลิกแล้ว',
      color: 'bg-gray-100 text-gray-600 border-gray-200',
      icon: <XCircle className="w-3.5 h-3.5" />,
    },
  };

  return (
    <div className="space-y-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            <span>📋 รายการจองรถราชการทั้งหมด ({bookings.length} รายการ)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            ติดตามสถานะคำขอ พิมพ์เอกสารใบขอใช้รถ (แบบ 3) และบันทึกข้อมูลหลังกลับจากเดินทาง
          </p>
        </div>

        <button
          onClick={onNewBookingClick}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center space-x-2 shrink-0 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>ขอใช้รถราชการใหม่</span>
        </button>
      </div>

      {/* Admin-only Edit Notice Banner for non-admins */}
      {!isAdmin && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 shadow-sm">
          <span className="flex items-center gap-2 font-medium">
            <Shield className="w-4 h-4 text-amber-600 shrink-0" />
            <span><b>หมายเหตุสิทธิ์:</b> การปรับเปลี่ยน/แก้ไขรายละเอียดคำขอจองรถในหน้านี้ สามารถทำได้โดย <b>ผู้ดูแลระบบ (Admin)</b> เท่านั้น</span>
          </span>
          <span className="text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-md font-bold shrink-0">
            Admin Only
          </span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาตามเลขที่จอง, ผู้ขอ, ปลายทาง..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'ทั้งหมด' },
            { id: 'pending', label: 'รออนุมัติ' },
            { id: 'approved', label: 'อนุมัติแล้ว' },
            { id: 'completed', label: 'เสร็จสิ้น' },
            { id: 'rejected', label: 'ไม่อนุมัติ' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table / List */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-left text-xs text-slate-700">
          <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200 uppercase">
            <tr>
              <th className="p-3">เลขที่คำขอ / วันที่ขอ</th>
              <th className="p-3">ผู้ขอใช้รถ / ฝ่าย</th>
              <th className="p-3">กำหนดเดินทาง / ปลายทาง</th>
              <th className="p-3">รถ / พนักงานขับรถ</th>
              <th className="p-3 text-center">สถานะ</th>
              <th className="p-3 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  ไม่พบข้อมูลคำขอจองรถตามเงื่อนไขที่ระบุ
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => {
                const vehicle = vehicles.find((v) => v.id === b.vehicleId);
                const driver = drivers.find((d) => d.id === b.driverId);
                const badge = statusBadges[b.status] || statusBadges.pending;

                return (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Booking No */}
                    <td className="p-3 font-mono font-bold text-slate-900">
                      <div>{b.bookingNo}</div>
                      <div className="text-[10px] text-slate-400 font-normal">
                        {b.createdAt}
                      </div>
                    </td>

                    {/* Requester */}
                    <td className="p-3">
                      <div className="font-bold text-slate-800">{b.requesterName}</div>
                      <div className="text-[11px] text-slate-500">{b.department}</div>
                    </td>

                    {/* Dates & Destination */}
                    <td className="p-3 space-y-0.5">
                      <div className="font-bold text-blue-900 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>
                          {formatThaiDateRange(b.departureDate, b.returnDate)}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        เวลา {b.departureTime} น. - {b.returnTime} น.
                      </div>
                      <div className="text-slate-600 line-clamp-1">
                        <b>ไป:</b> {b.destination}
                      </div>
                    </td>

                    {/* Vehicle & Driver */}
                    <td className="p-3 space-y-0.5">
                      <div className="font-semibold text-slate-800 flex items-center gap-1">
                        <Car className="w-3.5 h-3.5 text-slate-400" />
                        <span>{vehicle ? vehicle.name : 'ยังไม่ระบุ'}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>{driver ? driver.name : 'ยังไม่จัดคนขับ'}</span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="p-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${badge.color}`}
                      >
                        {badge.icon}
                        <span>{badge.label}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        {/* View Detail */}
                        <button
                          onClick={() => onSelectBooking(b)}
                          className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="ดูรายละเอียด"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Print Form 3 */}
                        <button
                          onClick={() => onOpenPrintForm(b)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="พิมพ์ใบขออนุญาต (แบบ 3)"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        {/* Post-trip Log */}
                        {(b.status === 'approved' || b.status === 'assigned' || b.status === 'completed') && (
                          <button
                            onClick={() => onOpenPostTripLog(b)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              b.postTripLog
                                ? 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                                : 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                            }`}
                            title={
                              isGuest
                                ? 'ดูข้อมูลหลังเดินทาง (โหมดอ่านอย่างเดียวสำหรับ Guest)'
                                : b.postTripLog
                                ? 'แก้ไขบันทึกหลังเดินทาง'
                                : 'บันทึกหลังเดินทาง (ไมล์/น้ำมัน)'
                            }
                          >
                            <Gauge className="w-4 h-4" />
                          </button>
                        )}

                        {/* Admin Edit Booking Button */}
                        {isAdmin && (
                          <button
                            onClick={() => setEditingBooking(b)}
                            className="p-1.5 text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                            title="แก้ไขรายละเอียดคำขอจอง (สิทธิ์ Admin)"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}

                        {/* Admin Delete / Cancel Booking Button */}
                        {isAdmin && (
                          <button
                            onClick={() => {
                              if (onDeleteBooking) {
                                onDeleteBooking(b.id);
                              } else {
                                onCancelBooking(b.id);
                              }
                            }}
                            className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                            title="ลบ/ยกเลิกคำขอจองนี้ (สิทธิ์ Admin)"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Admin Edit Booking Modal */}
      {editingBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleAdminSaveBooking}
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-2xl w-full space-y-4 shadow-2xl border border-slate-100 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                  <Shield className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    📝 แก้ไขข้อมูลการจองรถ ({editingBooking.bookingNo})
                  </h3>
                  <p className="text-xs text-amber-700 font-medium">สิทธิ์จัดการเฉพาะผู้ดูแลระบบ (Admin)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">ชื่อผู้ขอใช้รถ *</label>
                <input
                  type="text"
                  required
                  value={editingBooking.requesterName}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, requesterName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ฝ่าย / กลุ่มสาระ *</label>
                <input
                  type="text"
                  required
                  value={editingBooking.department}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, department: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">สถานที่ปลายทาง *</label>
                <input
                  type="text"
                  required
                  value={editingBooking.destination}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, destination: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">วัตถุประสงค์ *</label>
                <input
                  type="text"
                  required
                  value={editingBooking.purpose}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, purpose: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">วันที่ออกเดินทาง *</label>
                <input
                  type="date"
                  required
                  value={editingBooking.departureDate}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, departureDate: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">เวลาเดินทาง *</label>
                <input
                  type="time"
                  required
                  value={editingBooking.departureTime}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, departureTime: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">วันที่เดินทางกลับ</label>
                <input
                  type="date"
                  value={editingBooking.returnDate}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, returnDate: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">เวลาเดินทางกลับ</label>
                <input
                  type="time"
                  value={editingBooking.returnTime}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, returnTime: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">รถราชการที่มอบหมาย</label>
                <select
                  value={editingBooking.vehicleId || ''}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, vehicleId: e.target.value || undefined })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium bg-white"
                >
                  <option value="">-- ยังไม่มอบหมายรถ --</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.licensePlate})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">พนักงานขับรถที่มอบหมาย</label>
                <select
                  value={editingBooking.driverId || ''}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, driverId: e.target.value || undefined })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium bg-white"
                >
                  <option value="">-- ยังไม่มอบหมายคนขับ --</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block font-bold text-slate-700 mb-1">สถานะคำขอจอง *</label>
                <select
                  value={editingBooking.status}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, status: e.target.value as any })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white"
                >
                  <option value="pending">🟠 รออนุมัติ (Pending)</option>
                  <option value="approved">🟢 อนุมัติแล้ว (Approved)</option>
                  <option value="assigned">🔵 จัดรถแล้ว (Assigned)</option>
                  <option value="in_transit">🚘 กำลังเดินทาง (In Transit)</option>
                  <option value="completed">✅ เสร็จสิ้นภารกิจ (Completed)</option>
                  <option value="rejected">🔴 ไม่อนุมัติ (Rejected)</option>
                  <option value="cancelled">⚪ ยกเลิกแล้ว (Cancelled)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>บันทึกการแก้ไข (Admin)</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
