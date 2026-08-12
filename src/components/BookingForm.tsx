import React, { useState } from 'react';
import { Vehicle, Booking, SchoolSettings } from '../types';
import { VehicleSelectorCard } from './VehicleSelectorCard';
import { formatThaiFullDate } from '../utils/dateUtils';
import { sendTelegramNotification, formatNewBookingMsg } from '../utils/telegram';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Car,
  Package,
  Send,
  Loader2,
} from 'lucide-react';

interface BookingFormProps {
  vehicles: Vehicle[];
  bookings: Booking[];
  schoolSettings: SchoolSettings;
  onSubmitSuccess: (newBooking: Booking) => void;
  onCancel: () => void;
  onOpenAiAssistant: () => void;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  vehicles,
  bookings,
  schoolSettings,
  onSubmitSuccess,
  onCancel,
  onOpenAiAssistant,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Form State
  const [formData, setFormData] = useState({
    requesterName: 'นายสมชาย ใจดี',
    requesterPosition: 'ครู ชำนาญการพิเศษ',
    department: 'กลุ่มสาระการเรียนรู้วิทยาศาสตร์และเทคโนโลยี',
    requesterPhone: '081-999-8888',

    departureDate: todayStr,
    returnDate: todayStr,
    departureTime: '08:30',
    returnTime: '16:30',

    origin: 'อาคารเรียน 3 โรงเรียน',
    destination: 'มหาวิทยาลัยนเรศวร จังหวัดพิษณุโลก',
    pickupDropoff: 'จุดนัดพบ อาคาร 3 หน้าเสาธง โรงเรียน',
    purpose: 'นำนักเรียนเข้าร่วมการแข่งขันตอบปัญหาเชิงวิชาการระดับภาคเหนือ',

    passengerCount: 6,
    passengerNames: '1. นายสมชาย ใจดี (ครูควบคุม)\n2. นายวิศรุต วิชาการ\n3. ด.ช. ชัยวัฒน์ สุขใจ\n4. ด.ญ. อมรรัตน์ ดีเลิศ\n5. ด.ช. กฤษฎา เก่งกาจ\n6. ด.ญ. นิภาวรรณ น่ารัก',
    hasLuggage: true,
    luggageDetails: 'กระเป๋าเดินทางส่วนตัว 6 ใบ + บอร์ดจัดแสดงนิทรรศการ 1 ชุด',

    officialDocNo: 'ศธ 04123/ว204',
    officialOrderNo: 'คำสั่งโรงเรียน ที่ 180/2569',
  });

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Form field handler
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSelectVehicle = (v: Vehicle) => {
    setSelectedVehicleId(v.id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!formData.requesterName || !formData.destination || !formData.purpose) {
      setValidationError('กรุณากรอกข้อมูลผู้ขอ ปลายทาง และวัตถุประสงค์การเดินทางให้ครบถ้วน');
      return;
    }

    if (!selectedVehicleId) {
      setValidationError('กรุณาเลือกยานพาหนะที่ต้องการจากรูปภาพรถ');
      return;
    }

    setSubmitting(true);

    try {
      const now = new Date();
      const bookingNo = `BK-2569-${Math.floor(1000 + Math.random() * 9000)}`;

      const newBooking: Booking = {
        id: `bk-${Date.now()}`,
        bookingNo,
        requesterId: `u-${Date.now()}`,
        requesterName: formData.requesterName,
        requesterPosition: formData.requesterPosition,
        department: formData.department,
        requesterPhone: formData.requesterPhone,

        departureDate: formData.departureDate,
        returnDate: formData.returnDate,
        departureTime: formData.departureTime,
        returnTime: formData.returnTime,

        origin: formData.origin,
        destination: formData.destination,
        pickupDropoff: formData.pickupDropoff,
        purpose: formData.purpose,

        passengerCount: Number(formData.passengerCount),
        passengerNames: formData.passengerNames,
        hasLuggage: formData.hasLuggage,
        luggageDetails: formData.luggageDetails,

        officialDocNo: formData.officialDocNo,
        officialOrderNo: formData.officialOrderNo,

        vehicleId: selectedVehicleId,
        status: 'pending',

        approvalHistory: [
          {
            step: 'ผู้ขอใช้รถ',
            approverName: formData.requesterName,
            approverRole: 'บุคลากร',
            status: 'approved',
            timestamp: now.toLocaleString('th-TH'),
          },
        ],

        createdAt: now.toISOString().replace('T', ' ').substring(0, 16),
        updatedAt: now.toISOString().replace('T', ' ').substring(0, 16),
      };

      // Dispatch Telegram Alert
      const msg = formatNewBookingMsg(newBooking);
      await sendTelegramNotification(schoolSettings.telegramConfig, msg, 'info');

      onSubmitSuccess(newBooking);
    } catch (err: any) {
      console.error(err);
      setValidationError('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
      {/* Form Header */}
      <div className="border-b border-slate-200 pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">
            <Car className="w-4 h-4" />
            <span>แบบฟอร์มขอใช้รถยนต์ส่วนกลาง</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            🚐 กรอกรายละเอียดการจองรถราชการ
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            โปรดระบุข้อมูลการเดินทางให้ครบถ้วนเพื่อความรวดเร็วในการตรวจสอบและอนุมัติ
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAiAssistant}
          className="flex items-center space-x-2 px-3.5 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
          <span>ให้ AI ช่วยคำนวณ & เขียนวัตถุประสงค์</span>
        </button>
      </div>

      {validationError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-medium flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* SECTION 1: ข้อมูลผู้ขอ */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <Users className="w-4 h-4 text-blue-600" />
          <span>1. ข้อมูลผู้ขอใช้รถ</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">ชื่อ - นามสกุล *</label>
            <input
              type="text"
              name="requesterName"
              value={formData.requesterName}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">ตำแหน่ง *</label>
            <input
              type="text"
              name="requesterPosition"
              value={formData.requesterPosition}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">กลุ่มงาน / ฝ่าย *</label>
            <input
              type="text"
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">เบอร์โทรศัพท์ติดต่อ *</label>
            <input
              type="text"
              name="requesterPhone"
              value={formData.requesterPhone}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: รายละเอียดการเดินทาง */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <MapPin className="w-4 h-4 text-blue-600" />
          <span>2. รายละเอียดการเดินทาง</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">วันที่ออกเดินทาง *</label>
            <div className="relative">
              <input
                type="date"
                name="departureDate"
                value={formData.departureDate}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            {formData.departureDate && (
              <p className="text-[11px] text-blue-700 font-semibold mt-1">
                {formatThaiFullDate(formData.departureDate)}
              </p>
            )}
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">เวลาออกเดินทาง *</label>
            <input
              type="time"
              name="departureTime"
              value={formData.departureTime}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">วันที่เดินทางกลับ *</label>
            <input
              type="date"
              name="returnDate"
              value={formData.returnDate}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            {formData.returnDate && (
              <p className="text-[11px] text-blue-700 font-semibold mt-1">
                {formatThaiFullDate(formData.returnDate)}
              </p>
            )}
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">เวลากลับถึงโรงเรียน *</label>
            <input
              type="time"
              name="returnTime"
              value={formData.returnTime}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="col-span-1 sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">สถานที่ออกเดินทาง *</label>
            <input
              type="text"
              name="origin"
              value={formData.origin}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="col-span-1 sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">จุดหมายปลายทาง *</label>
            <input
              type="text"
              name="destination"
              value={formData.destination}
              onChange={handleChange}
              required
              placeholder="ระบุสถานที่/จังหวัดที่ไปราชการ"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
            />
          </div>

          <div className="col-span-1 sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">จุดรับ - ส่ง นัดหมาย</label>
            <input
              type="text"
              name="pickupDropoff"
              value={formData.pickupDropoff}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="col-span-1 sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">วัตถุประสงค์ / ภารกิจ *</label>
            <textarea
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              rows={2}
              required
              placeholder="ระบุวัตถุประสงค์การไปราชการโดยละเอียด"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: ผู้โดยสาร & สัมภาระ */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <Package className="w-4 h-4 text-blue-600" />
          <span>3. ผู้โดยสารและสัมภาระ</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">จำนวนผู้โดยสารรวม (คน) *</label>
            <input
              type="number"
              min={1}
              max={50}
              name="passengerCount"
              value={formData.passengerCount}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none font-bold text-blue-800"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">รายชื่อผู้โดยสาร</label>
            <textarea
              name="passengerNames"
              value={formData.passengerNames}
              onChange={handleChange}
              rows={3}
              placeholder="ระบุชื่อ-นามสกุลผู้ร่วมเดินทาง"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
            <label className="flex items-center space-x-2 font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                name="hasLuggage"
                checked={formData.hasLuggage}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
              />
              <span>มีสัมภาระ/อุปกรณ์สิ่งของเดินทางไปด้วย</span>
            </label>

            {formData.hasLuggage && (
              <input
                type="text"
                name="luggageDetails"
                value={formData.luggageDetails}
                onChange={handleChange}
                placeholder="ระบุสัมภาระ เช่น อุปกรณ์กีฬา บอร์ดนิทรรศการ กระเป๋าเดินทาง"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              />
            )}
          </div>
        </div>
      </div>

      {/* SECTION 4: เอกสารอ้างอิง */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <FileText className="w-4 h-4 text-blue-600" />
          <span>4. เอกสารแนบอ้างอิงราชการ</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">เลขที่หนังสือราชการ</label>
            <input
              type="text"
              name="officialDocNo"
              value={formData.officialDocNo}
              onChange={handleChange}
              placeholder="เช่น ศธ 04123/ว..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">เลขที่คำสั่งไปราชการ</label>
            <input
              type="text"
              name="officialOrderNo"
              value={formData.officialOrderNo}
              onChange={handleChange}
              placeholder="เช่น คำสั่งโรงเรียน ที่..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* SECTION 5: เลือกรถเป็นรูปภาพ (Highlight Feature) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Car className="w-5 h-5 text-blue-600" />
            <span>5. เลือกรถราชการจากรูปภาพ *</span>
          </h2>
          <span className="text-xs text-blue-600 font-semibold bg-blue-50 px-2.5 py-1 rounded-full">
            ระบบซ่อน/เตือนรถที่ติดจองอัตโนมัติ
          </span>
        </div>

        <p className="text-xs text-slate-500">
          คลิกเลือกยานพาหนะที่เหมาะสมกับจำนวนผู้โดยสาร ({formData.passengerCount} คน) และภารกิจการเดินทาง:
        </p>

        {/* Vehicle Image Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
          {vehicles.map((v) => (
            <VehicleSelectorCard
              key={v.id}
              vehicle={v}
              bookings={bookings}
              selectedVehicleId={selectedVehicleId}
              startDate={formData.departureDate}
              endDate={formData.returnDate}
              onSelect={handleSelectVehicle}
            />
          ))}
        </div>
      </div>

      {/* Submit Controls */}
      <div className="pt-6 border-t border-slate-200 flex items-center justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
        >
          ยกเลิก
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center space-x-2 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>กำลังบันทึกและส่งการแจ้งเตือน...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>ส่งคำขอจองรถราชการ</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
