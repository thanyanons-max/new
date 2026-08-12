import React, { useState } from 'react';
import { MaintenanceRecord, Vehicle, SchoolSettings } from '../types';
import { formatThaiFullDate } from '../utils/dateUtils';
import { sendTelegramNotification, formatMaintenanceMsg } from '../utils/telegram';
import { Wrench, Plus, CheckCircle2, AlertTriangle, Clock, ShieldAlert, DollarSign } from 'lucide-react';

interface MaintenanceManagerProps {
  maintenance: MaintenanceRecord[];
  vehicles: Vehicle[];
  schoolSettings: SchoolSettings;
  onAddMaintenance: (newRecord: MaintenanceRecord) => void;
  onUpdateMaintenance: (updatedRecord: MaintenanceRecord) => void;
  onVehicleStatusChange: (vehicleId: string, status: Vehicle['status']) => void;
}

export const MaintenanceManager: React.FC<MaintenanceManagerProps> = ({
  maintenance,
  vehicles,
  schoolSettings,
  onAddMaintenance,
  onUpdateMaintenance,
  onVehicleStatusChange,
}) => {
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    vehicleId: vehicles[0]?.id || '',
    reporterName: 'นายสมหมาย ขยันขับ (พนักงานขับรถ)',
    issueTitle: 'ตรวจเช็คระยะระบบเบรกและเปลี่ยนน้ำมันเครื่อง',
    issueDescription: 'พบผ้าเบรกหน้าเริ่มบาง และครบกำหนดระยะทาง 10,000 กม.',
    mileageAtReport: 85000,
    estimatedCost: 3500,
    repairShop: 'อู่บริการชัยนาทการช่าง',
  });

  const handleOpenAdd = () => {
    setForm({
      vehicleId: vehicles[0]?.id || '',
      reporterName: 'นายสมหมาย ขยันขับ (พนักงานขับรถ)',
      issueTitle: 'ตรวจเช็คระยะระบบเบรกและเปลี่ยนน้ำมันเครื่อง',
      issueDescription: 'พบผ้าเบรกหน้าเริ่มบาง และครบกำหนดระยะทาง 10,000 กม.',
      mileageAtReport: 85000,
      estimatedCost: 3500,
      repairShop: 'อู่บริการชัยนาทการช่าง',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const selectedVehicle = vehicles.find((v) => v.id === form.vehicleId);

    const newRecord: MaintenanceRecord = {
      id: `m-${Date.now()}`,
      vehicleId: form.vehicleId,
      reporterName: form.reporterName,
      reportDate: new Date().toISOString().split('T')[0],
      issueTitle: form.issueTitle,
      issueDescription: form.issueDescription,
      mileageAtReport: Number(form.mileageAtReport),
      estimatedCost: Number(form.estimatedCost),
      repairShop: form.repairShop,
      status: 'in_repair',
      createdAt: new Date().toLocaleString('th-TH'),
    };

    onAddMaintenance(newRecord);

    // Lock vehicle status to 'maintenance'
    onVehicleStatusChange(form.vehicleId, 'maintenance');

    // Telegram Notification
    if (selectedVehicle) {
      const msg = formatMaintenanceMsg(selectedVehicle.name, form.issueTitle);
      await sendTelegramNotification(schoolSettings.telegramConfig, msg, 'warning');
    }

    setShowModal(false);
  };

  const handleCompleteRepair = (record: MaintenanceRecord) => {
    const updated: MaintenanceRecord = {
      ...record,
      status: 'completed',
      completionDate: new Date().toISOString().split('T')[0],
    };

    onUpdateMaintenance(updated);

    // Restore vehicle status to 'available'
    onVehicleStatusChange(record.vehicleId, 'available');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-rose-100 text-rose-800 rounded-xl">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              🔧 ระบบแจ้งซ่อมบำรุงและระงับการใช้รถชั่วคราว
            </h1>
            <p className="text-xs text-slate-500">
              บันทึกรายการแจ้งซ่อม ล็อครถที่ส่งซ่อมจากการถูกจองซ้ำ และบันทึกค่าใช้จ่าย
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>แจ้งซ่อมรถยนต์</span>
        </button>
      </div>

      {/* Maintenance List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-800 text-base">รายการซ่อมบำรุงยานพาหนะ</h2>

        <div className="space-y-3">
          {maintenance.map((m) => {
            const vehicle = vehicles.find((v) => v.id === m.vehicleId);
            const isInRepair = m.status === 'in_repair';

            return (
              <div
                key={m.id}
                className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isInRepair
                    ? 'bg-amber-50/70 border-amber-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isInRepair
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isInRepair ? '🟠 อยู่ระหว่างซ่อม (ระงับจอง)' : '✅ ซ่อมเสร็จสิ้น (คืนใช้งาน)'}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {vehicle ? vehicle.name : 'ไม่ระบุ'} ({vehicle?.licensePlate})
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-800">{m.issueTitle}</h3>
                  <p className="text-xs text-slate-600">{m.issueDescription}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                    <span>📅 วันที่แจ้ง: {formatThaiFullDate(m.reportDate)}</span>
                    <span>🛠️ อู่/ศูนย์: {m.repairShop || 'ไม่ระบุ'}</span>
                    <span>💰 ประมาณการ: {m.estimatedCost?.toLocaleString()} บาท</span>
                  </div>
                </div>

                {isInRepair && (
                  <button
                    onClick={() => handleCompleteRepair(m)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all shrink-0 cursor-pointer"
                  >
                    ปลดซ่อม (คืนสถานะพร้อมใช้)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Repair Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-rose-600" />
              <span>แจ้งซ่อมยานพาหนะราชการ</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">เลือกรถที่ต้องการแจ้งซ่อม *</label>
                <select
                  required
                  value={form.vehicleId}
                  onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.licensePlate})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">หัวข้อ / อาการที่เสีย *</label>
                <input
                  type="text"
                  required
                  value={form.issueTitle}
                  onChange={(e) => setForm({ ...form, issueTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">รายละเอียดอาการเสีย</label>
                <textarea
                  rows={2}
                  value={form.issueDescription}
                  onChange={(e) => setForm({ ...form, issueDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ประมาณการค่าซ่อม (บาท)</label>
                  <input
                    type="number"
                    value={form.estimatedCost}
                    onChange={(e) => setForm({ ...form, estimatedCost: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-rose-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">อู่ / ศูนย์บริการ</label>
                  <input
                    type="text"
                    value={form.repairShop}
                    onChange={(e) => setForm({ ...form, repairShop: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-800 font-medium">
              ⚠️ การแจ้งซ่อมจะปรับสถานะรถเป็น <b>"อยู่ระหว่างซ่อมบำรุง"</b> โดยระบบจะซ่อนคันนี้จากการจองรถของครูและบุคลากรโดยอัตโนมัติ
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-xl shadow-md"
              >
                ยืนยันการส่งซ่อม
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
