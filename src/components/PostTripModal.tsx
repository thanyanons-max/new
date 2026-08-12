import React, { useState } from 'react';
import { Booking, Vehicle, FuelLog, UserRole } from '../types';
import { Gauge, Fuel, CheckCircle2, DollarSign, X, Shield } from 'lucide-react';

interface PostTripModalProps {
  booking: Booking;
  vehicle?: Vehicle;
  currentRole?: UserRole;
  onClose: () => void;
  onSavePostTripLog: (bookingId: string, postLog: any, newFuelLog?: FuelLog) => void;
}

export const PostTripModal: React.FC<PostTripModalProps> = ({
  booking,
  vehicle,
  currentRole,
  onClose,
  onSavePostTripLog,
}) => {
  const isGuest = currentRole === 'guest';
  const currentMileage = vehicle?.currentMileage || 84250;

  const [form, setForm] = useState({
    actualDepartureTime: booking.departureTime || '08:00',
    actualReturnTime: booking.returnTime || '17:00',
    startMileage: booking.postTripLog?.startMileage || currentMileage,
    endMileage: booking.postTripLog?.endMileage || currentMileage + 180,
    fuelAddedLiters: booking.postTripLog?.fuelAddedLiters || 20,
    fuelCostBaht: booking.postTripLog?.fuelCostBaht || 650,
    receiptNo: booking.postTripLog?.receiptNo || 'PTT-690812-99',
    issuesNotes: booking.postTripLog?.issuesNotes || 'การเดินทางเป็นไปด้วยความเรียบร้อย รถยนต์และอุปกรณ์ทำงานปรกติ',
  });

  const dist = Math.max(0, Number(form.endMileage) - Number(form.startMileage));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isGuest) {
      alert('สิทธิ์บุคคลทั่วไป (Guest) ไม่สามารถบันทึกหรือแก้ไขข้อมูลหลังเดินทางได้');
      return;
    }

    const postLog = {
      actualDepartureTime: form.actualDepartureTime,
      actualReturnTime: form.actualReturnTime,
      startMileage: Number(form.startMileage),
      endMileage: Number(form.endMileage),
      distanceKm: dist,
      fuelAddedLiters: Number(form.fuelAddedLiters),
      fuelCostBaht: Number(form.fuelCostBaht),
      receiptNo: form.receiptNo,
      issuesNotes: form.issuesNotes,
      completedAt: new Date().toLocaleString('th-TH'),
    };

    let newFuelLog: FuelLog | undefined;
    if (booking.vehicleId && form.fuelCostBaht > 0) {
      newFuelLog = {
        id: `f-${Date.now()}`,
        vehicleId: booking.vehicleId,
        bookingId: booking.id,
        driverName: booking.requesterName,
        date: booking.returnDate || new Date().toISOString().split('T')[0],
        startMileage: Number(form.startMileage),
        endMileage: Number(form.endMileage),
        distanceKm: dist,
        liters: Number(form.fuelAddedLiters),
        costBaht: Number(form.fuelCostBaht),
        pricePerLiter: form.fuelAddedLiters > 0 ? Number((form.fuelCostBaht / form.fuelAddedLiters).toFixed(2)) : 32.5,
        gasStation: 'ปตท. ชัยนาท',
        receiptNo: form.receiptNo,
        createdAt: new Date().toLocaleString('th-TH'),
      };
    }

    onSavePostTripLog(booking.id, postLog, newFuelLog);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Gauge className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-base">
              📋 บันทึกข้อมูลหลังเดินทางเสร็จสิ้น ({booking.bookingNo})
            </h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isGuest && (
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl flex items-center gap-2 shadow-sm">
            <Shield className="w-4 h-4 text-amber-600 shrink-0" />
            <span><b>โหมดอ่านอย่างเดียว (Guest):</b> สิทธิ์บุคคลทั่วไปสามารถดูข้อมูลได้อย่างเดียว ไม่สามารถบันทึกหรือแก้ไขข้อมูลหลังเดินทางได้</span>
          </div>
        )}

        <div className="space-y-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <p className="font-bold text-slate-800">ภารกิจ: {booking.purpose}</p>
            <p className="text-slate-600">จุดหมาย: {booking.destination}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">เวลาออกจริง</label>
              <input
                type="time"
                disabled={isGuest}
                value={form.actualDepartureTime}
                onChange={(e) => setForm({ ...form, actualDepartureTime: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">เวลากลับจริง</label>
              <input
                type="time"
                disabled={isGuest}
                value={form.actualReturnTime}
                onChange={(e) => setForm({ ...form, actualReturnTime: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">เลขไมล์ก่อนออก (กม.)</label>
              <input
                type="number"
                disabled={isGuest}
                value={form.startMileage}
                onChange={(e) => setForm({ ...form, startMileage: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">เลขไมล์เมื่อกลับถึง (กม.)</label>
              <input
                type="number"
                disabled={isGuest}
                value={form.endMileage}
                onChange={(e) => setForm({ ...form, endMileage: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-blue-900 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div className="p-2.5 bg-blue-50 rounded-xl text-blue-900 font-bold text-center">
            ระยะทางรวมในการเดินทาง: {dist} กิโลเมตร
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">ปริมาณน้ำมันที่เติม (ลิตร)</label>
              <input
                type="number"
                disabled={isGuest}
                value={form.fuelAddedLiters}
                onChange={(e) => setForm({ ...form, fuelAddedLiters: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">ค่าใช้จ่ายน้ำมัน (บาท)</label>
              <input
                type="number"
                disabled={isGuest}
                value={form.fuelCostBaht}
                onChange={(e) => setForm({ ...form, fuelCostBaht: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-emerald-800 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">เลขที่ใบเสร็จรับเงิน</label>
            <input
              type="text"
              disabled={isGuest}
              value={form.receiptNo}
              onChange={(e) => setForm({ ...form, receiptNo: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">สภาพรถ / สรุปปัญหาระหว่างเดินทาง</label>
            <textarea
              rows={2}
              disabled={isGuest}
              value={form.issuesNotes}
              onChange={(e) => setForm({ ...form, issuesNotes: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
          >
            {isGuest ? 'ปิดหน้าต่าง' : 'ยกเลิก'}
          </button>
          {!isGuest && (
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>บันทึกและปิดงาน (เสร็จสิ้น)</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
