import React, { useState } from 'react';
import { FuelLog, Vehicle, Booking } from '../types';
import { formatThaiFullDate } from '../utils/dateUtils';
import { Fuel, Gauge, DollarSign, Calendar, Plus, FileText, CheckCircle2 } from 'lucide-react';

interface FuelAndMileageProps {
  fuelLogs: FuelLog[];
  vehicles: Vehicle[];
  bookings: Booking[];
  onAddFuelLog: (newLog: FuelLog) => void;
}

export const FuelAndMileage: React.FC<FuelAndMileageProps> = ({
  fuelLogs,
  vehicles,
  bookings,
  onAddFuelLog,
}) => {
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    vehicleId: vehicles[0]?.id || '',
    driverName: 'นายสมหมาย ขยันขับ',
    date: new Date().toISOString().split('T')[0],
    startMileage: 84250,
    endMileage: 84600,
    liters: 35,
    costBaht: 1150,
    gasStation: 'ปตท. ชัยนาท',
    receiptNo: 'PTT-690812-101',
  });

  const totalDistance = fuelLogs.reduce((acc, curr) => acc + curr.distanceKm, 0);
  const totalFuelCost = fuelLogs.reduce((acc, curr) => acc + curr.costBaht, 0);
  const totalLiters = fuelLogs.reduce((acc, curr) => acc + curr.liters, 0);
  const avgKmLiter = totalLiters > 0 ? (totalDistance / totalLiters).toFixed(2) : '0.00';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const dist = Number(form.endMileage) - Number(form.startMileage);
    const pricePerL = form.liters > 0 ? form.costBaht / form.liters : 0;

    const newLog: FuelLog = {
      id: `f-${Date.now()}`,
      vehicleId: form.vehicleId,
      driverName: form.driverName,
      date: form.date,
      startMileage: Number(form.startMileage),
      endMileage: Number(form.endMileage),
      distanceKm: dist,
      liters: Number(form.liters),
      costBaht: Number(form.costBaht),
      pricePerLiter: Number(pricePerL.toFixed(2)),
      gasStation: form.gasStation,
      receiptNo: form.receiptNo,
      createdAt: new Date().toLocaleString('th-TH'),
    };

    onAddFuelLog(newLog);
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
            <Fuel className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              ⛽ บันทึกระยะทาง (เลขไมล์) และการเติมน้ำมันเชื้อเพลิง
            </h1>
            <p className="text-xs text-slate-500">
              ตรวจสอบย้อนหลัง ระยะทางรวม อัตราสิ้นเปลืองน้ำมันเชื้อเพลิง (กม./ลิตร) และค่าใช้จ่ายเบิกจ่าย
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>บันทึกน้ำมัน/เลขไมล์</span>
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Gauge className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">ระยะทางวิ่งรวม</div>
            <div className="text-2xl font-bold text-slate-900">
              {totalDistance.toLocaleString()} <span className="text-xs text-slate-400 font-normal">กม.</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Fuel className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">ค่าน้ำมันเชื้อเพลิงรวม</div>
            <div className="text-2xl font-bold text-slate-900">
              {totalFuelCost.toLocaleString()} <span className="text-xs text-slate-400 font-normal">บาท</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">อัตราประหยัดน้ำมันเฉลี่ย</div>
            <div className="text-2xl font-bold text-slate-900">
              {avgKmLiter} <span className="text-xs text-slate-400 font-normal">กม. / ลิตร</span>
            </div>
          </div>
        </div>
      </div>

      {/* Fuel Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-800 text-base">ประวัติการบันทึกเลขไมล์และเบิกจ่ายน้ำมัน</h2>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 font-bold border-b border-slate-200 uppercase">
              <tr>
                <th className="p-3">วันที่ / สถานี</th>
                <th className="p-3">รถราชการ</th>
                <th className="p-3">คนขับ</th>
                <th className="p-3">เลขไมล์ (เริ่ม - จบ)</th>
                <th className="p-3">ระยะทาง</th>
                <th className="p-3">ปริมาณ (ลิตร)</th>
                <th className="p-3">จำนวนเงิน</th>
                <th className="p-3">เลขที่ใบเสร็จ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {fuelLogs.map((log) => {
                const vehicle = vehicles.find((v) => v.id === log.vehicleId);

                return (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{formatThaiFullDate(log.date)}</div>
                      <div className="text-[11px] text-slate-500">{log.gasStation}</div>
                    </td>
                    <td className="p-3 font-semibold text-slate-800">
                      {vehicle ? vehicle.name : 'ไม่ระบุ'} ({vehicle?.licensePlate})
                    </td>
                    <td className="p-3 text-slate-700">{log.driverName}</td>
                    <td className="p-3 font-mono">
                      {log.startMileage.toLocaleString()} → {log.endMileage.toLocaleString()}
                    </td>
                    <td className="p-3 font-bold text-blue-800 font-mono">
                      {log.distanceKm.toLocaleString()} กม.
                    </td>
                    <td className="p-3 text-slate-800 font-medium">
                      {log.liters} ลิตร
                    </td>
                    <td className="p-3 font-bold text-emerald-800 font-mono">
                      {log.costBaht.toLocaleString()} บาท
                    </td>
                    <td className="p-3 text-slate-500 font-mono">
                      {log.receiptNo || '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Fuel Log Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Fuel className="w-5 h-5 text-blue-600" />
              <span>บันทึกไมล์และเบิกจ่ายน้ำมัน</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">เลือกรถราชการ *</label>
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
                <label className="block font-bold text-slate-700 mb-1">พนักงานขับรถ *</label>
                <input
                  type="text"
                  required
                  value={form.driverName}
                  onChange={(e) => setForm({ ...form, driverName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">เลขไมล์ก่อนออก (กม.)</label>
                  <input
                    type="number"
                    value={form.startMileage}
                    onChange={(e) => setForm({ ...form, startMileage: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">เลขไมล์กลับถึง (กม.)</label>
                  <input
                    type="number"
                    value={form.endMileage}
                    onChange={(e) => setForm({ ...form, endMileage: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-blue-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ปริมาณน้ำมัน (ลิตร)</label>
                  <input
                    type="number"
                    value={form.liters}
                    onChange={(e) => setForm({ ...form, liters: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">จำนวนเงิน (บาท)</label>
                  <input
                    type="number"
                    value={form.costBaht}
                    onChange={(e) => setForm({ ...form, costBaht: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-emerald-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">เลขที่ใบเสร็จ</label>
                <input
                  type="text"
                  value={form.receiptNo}
                  onChange={(e) => setForm({ ...form, receiptNo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md"
              >
                บันทึกข้อมูล
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
