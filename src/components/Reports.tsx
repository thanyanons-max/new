import React from 'react';
import { Booking, Vehicle, Driver, FuelLog } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { BarChart3, Download, TrendingUp, Car, Fuel, Users, Calendar } from 'lucide-react';

interface ReportsProps {
  bookings: Booking[];
  vehicles: Vehicle[];
  drivers: Driver[];
  fuelLogs: FuelLog[];
}

export const Reports: React.FC<ReportsProps> = ({
  bookings,
  vehicles,
  drivers,
  fuelLogs,
}) => {
  // Vehicle usage counts chart data
  const vehicleUsageData = vehicles.map((v) => {
    const count = bookings.filter((b) => b.vehicleId === v.id).length;
    return {
      name: v.licensePlate,
      fullName: v.name,
      trips: count,
    };
  });

  // Booking status distribution pie chart
  const statusCounts = {
    approved: bookings.filter((b) => b.status === 'approved' || b.status === 'assigned' || b.status === 'in_transit').length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
    rejected: bookings.filter((b) => b.status === 'rejected').length,
  };

  const statusPieData = [
    { name: 'อนุมัติแล้ว', value: statusCounts.approved, color: '#10b981' },
    { name: 'เสร็จสิ้นภารกิจ', value: statusCounts.completed, color: '#3b82f6' },
    { name: 'รอพิจารณา', value: statusCounts.pending, color: '#f59e0b' },
    { name: 'ไม่อนุมัติ', value: statusCounts.rejected, color: '#ef4444' },
  ];

  // CSV Export handler
  const handleExportCSV = () => {
    const headers = [
      'เลขที่จอง',
      'ผู้ขอใช้รถ',
      'กลุ่มงาน',
      'วันที่เดินทาง',
      'เวลาออก',
      'ปลายทาง',
      'วัตถุประสงค์',
      'จำนวนผู้โดยสาร',
      'สถานะ',
    ];

    const rows = bookings.map((b) => [
      b.bookingNo,
      `"${b.requesterName}"`,
      `"${b.department}"`,
      b.departureDate,
      b.departureTime,
      `"${b.destination}"`,
      `"${b.purpose}"`,
      b.passengerCount,
      b.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `รายงานการใช้รถราชการ_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              📊 สรุปรายงานและสถิติการใช้ยานพาหนะไปราชการ
            </h1>
            <p className="text-xs text-slate-500">
              สถิติจำนวนเที่ยววิ่ง ความถี่การใช้รถ งบประมาณค่าน้ำมัน และรายงานส่งออก CSV
            </p>
          </div>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>ส่งออกรายงาน CSV (Excel)</span>
        </button>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart: Vehicle Utilization */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Car className="w-4 h-4 text-blue-600" />
            <span>สถิติการถูกจอง/ใช้งานแยกตามคัน (เที่ยว)</span>
          </h2>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vehicleUsageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => [`${value} เที่ยว`, 'จำนวนใช้รถ']}
                  labelFormatter={(label) => `ทะเบียน: ${label}`}
                />
                <Bar dataKey="trips" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Booking Status Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>สัดส่วนสถานะคำขอจองรถราชการ</span>
          </h2>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} รายการ`, 'จำนวน']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Driver Workload Table */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-800 text-base">รายงานการปฏิบัติหน้าที่ของพนักงานขับรถ</h2>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 font-bold border-b border-slate-200 uppercase">
              <tr>
                <th className="p-3">ชื่อพนักงานขับรถ</th>
                <th className="p-3">ตำแหน่ง</th>
                <th className="p-3">เบอร์โทร</th>
                <th className="p-3 text-center">จำนวนเที่ยวบิน/ภารกิจ</th>
                <th className="p-3 text-center">สถานะปัจจุบัน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {drivers.map((d) => {
                const tripCount = bookings.filter((b) => b.driverId === d.id).length;

                return (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{d.name}</td>
                    <td className="p-3 text-slate-600">{d.position}</td>
                    <td className="p-3 font-mono">{d.phone}</td>
                    <td className="p-3 text-center font-bold text-blue-800 text-sm">
                      {tripCount} เที่ยว
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                        d.status === 'available' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {d.status === 'available' ? '🟢 พร้อมปฏิบัติงาน' : '🔵 อยู่ระหว่างขับรถ'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
