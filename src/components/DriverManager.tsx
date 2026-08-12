import React, { useState, useRef } from 'react';
import { Driver, Vehicle, UserRole } from '../types';
import {
  UserCheck,
  Plus,
  Edit2,
  Phone,
  ShieldAlert,
  Award,
  Calendar,
  Trash2,
  Camera,
  Upload,
  Image as ImageIcon,
  Check,
  Lock,
  LogIn,
} from 'lucide-react';

interface DriverManagerProps {
  drivers: Driver[];
  vehicles: Vehicle[];
  currentRole: UserRole;
  onAddDriver: (newDriver: Driver) => void;
  onUpdateDriver: (updatedDriver: Driver) => void;
  onDeleteDriver: (id: string) => void;
  onOpenLoginModal?: () => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
];

export const DriverManager: React.FC<DriverManagerProps> = ({
  drivers,
  vehicles,
  currentRole,
  onAddDriver,
  onUpdateDriver,
  onDeleteDriver,
  onOpenLoginModal,
}) => {
  const isAdmin = currentRole === 'admin';

  const [showModal, setShowModal] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<Partial<Driver>>({
    name: '',
    phone: '',
    licenseNo: '',
    licenseExpiry: '',
    position: 'พนักงานขับรถยนต์',
    status: 'available',
    avatarUrl: PRESET_AVATARS[0],
  });

  const handleOpenAdd = () => {
    setEditingDriver(null);
    setForm({
      name: 'นายสมาน ปลอดภัย',
      phone: '083-444-5555',
      licenseNo: 'DL-5544332',
      licenseExpiry: '2027-10-15',
      position: 'พนักงานขับรถยนต์',
      status: 'available',
      avatarUrl: PRESET_AVATARS[1],
    });
    setShowModal(true);
  };

  const handleOpenEdit = (d: Driver) => {
    setEditingDriver(d);
    setForm(d);
    setShowModal(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('ขนาดไฟล์ภาพใหญ่เกินไป กรุณาเลือกไฟล์ที่มีขนาดไม่เกิน 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setForm((prev) => ({ ...prev, avatarUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDriver) {
      onUpdateDriver({ ...editingDriver, ...form } as Driver);
    } else {
      const newD: Driver = {
        id: `d-${Date.now()}`,
        name: form.name || 'พนักงานขับรถ',
        phone: form.phone || '080-000-0000',
        licenseNo: form.licenseNo || 'DL-0000000',
        licenseExpiry: form.licenseExpiry || '2028-01-01',
        position: form.position || 'พนักงานขับรถยนต์',
        status: form.status || 'available',
        avatarUrl:
          form.avatarUrl || PRESET_AVATARS[0],
      };
      onAddDriver(newD);
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              👨‍✈️ ระบบจัดการข้อมูลพนักงานขับรถยนต์
            </h1>
            <p className="text-xs text-slate-500">
              ตรวจสอบรูปถ่าย ใบอนุญาตขับรถยนต์ เบอร์โทรศัพท์ติดต่อ และมอบหมายรถประจำตำแหน่ง
            </p>
          </div>
        </div>

        {isAdmin ? (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มพนักงานขับรถ</span>
          </button>
        ) : (
          <span className="px-3 py-1 bg-slate-100 text-slate-600 border border-slate-200 font-medium text-xs rounded-xl shrink-0">
            👀 โหมดรับชมข้อมูล
          </span>
        )}
      </div>

      {/* Driver Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {drivers.map((d) => {
          const assignedVehicle = vehicles.find((v) => v.id === d.assignedVehicleId);

          return (
            <div
              key={d.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="relative group shrink-0">
                    <img
                      src={d.avatarUrl}
                      alt={d.name}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500/30 shadow-md transition-transform group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = PRESET_AVATARS[0];
                      }}
                    />
                    {isAdmin && (
                      <button
                        onClick={() => handleOpenEdit(d)}
                        className="absolute inset-0 bg-slate-900/40 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white"
                        title="เปลี่ยนรูปถ่าย"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{d.name}</h3>
                    <p className="text-xs text-slate-500">{d.position}</p>
                    <span
                      className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-bold mt-1 ${
                        d.status === 'available'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {d.status === 'available' ? '🟢 พร้อมรับงาน' : '🔵 ปฏิบัติหน้าที่'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-700">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <b>โทรศัพท์:</b> {d.phone}
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <b>เลขใบขับขี่:</b> {d.licenseNo}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <b>วันหมดอายุใบขับขี่:</b> {d.licenseExpiry}
                  </div>
                </div>

                {assignedVehicle && (
                  <div className="text-xs bg-blue-50/60 p-2.5 rounded-xl border border-blue-200 text-blue-900">
                    <b>รถประจำตัว:</b> {assignedVehicle.name} ({assignedVehicle.licensePlate})
                  </div>
                )}
              </div>

              {isAdmin && (
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => onDeleteDriver(d.id)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="ลบข้อมูล"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleOpenEdit(d)}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>แก้ไขข้อมูล/เปลี่ยนรูป</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full space-y-5 shadow-2xl border border-slate-100 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-blue-600" />
                <span>{editingDriver ? '📝 แก้ไขข้อมูลและรูปถ่ายคนขับ' : '➕ เพิ่มพนักงานขับรถใหม่'}</span>
              </h3>
            </div>

            {/* Photo Upload Section */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
              <label className="block text-xs font-bold text-slate-800">
                🖼️ รูปถ่ายพนักงานขับรถ
              </label>

              <div className="flex items-center space-x-4">
                <div className="relative group shrink-0">
                  <img
                    src={form.avatarUrl || PRESET_AVATARS[0]}
                    alt="Driver Preview"
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-500 shadow-md bg-white"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = PRESET_AVATARS[0];
                    }}
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white"
                  >
                    <Camera className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2 flex-1">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageFileChange}
                    accept="image/*"
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>อัปโหลดรูปถ่ายจากเครื่อง</span>
                  </button>

                  <p className="text-[11px] text-slate-500">
                    รองรับไฟล์ JPG, PNG (ขนาดไม่เกิน 5MB)
                  </p>
                </div>
              </div>

              {/* Or URL input & Presets */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center gap-2 text-[11px] font-medium text-slate-600">
                  <ImageIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>หรือ วางลิงก์รูปภาพ (Image URL):</span>
                </div>
                <input
                  type="text"
                  placeholder="https://example.com/photo.jpg"
                  value={form.avatarUrl || ''}
                  onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 bg-white"
                />

                <div className="pt-1">
                  <span className="text-[10px] text-slate-500 block mb-1">
                    หรือเลือกจากรูปโปรไฟล์ตัวอย่าง:
                  </span>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {PRESET_AVATARS.map((url, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setForm({ ...form, avatarUrl: url })}
                        className={`relative w-8 h-8 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                          form.avatarUrl === url ? 'border-blue-600 ring-2 ring-blue-500/30 scale-110' : 'border-slate-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={url} alt={`Preset ${index + 1}`} className="w-full h-full object-cover" />
                        {form.avatarUrl === url && (
                          <div className="absolute inset-0 bg-blue-600/40 flex items-center justify-center">
                            <Check className="w-3 h-3 text-white stroke-[3]" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Input fields */}
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">ชื่อ - นามสกุล *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น นายสมศักดิ์ ขยันดี"
                  value={form.name || ''}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">เบอร์โทรศัพท์ *</label>
                  <input
                    type="text"
                    required
                    placeholder="081-234-5678"
                    value={form.phone || ''}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">ตำแหน่ง</label>
                  <input
                    type="text"
                    placeholder="พนักงานขับรถยนต์"
                    value={form.position || ''}
                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">เลขใบอนุญาตขับรถยนต์ *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น DL-9988771"
                    value={form.licenseNo || ''}
                    onChange={(e) => setForm({ ...form, licenseNo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">วันหมดอายุใบขับขี่ *</label>
                  <input
                    type="date"
                    required
                    value={form.licenseExpiry || ''}
                    onChange={(e) => setForm({ ...form, licenseExpiry: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">สถานะการทำงาน</label>
                <select
                  value={form.status || 'available'}
                  onChange={(e) => setForm({ ...form, status: e.target.value as Driver['status'] })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium bg-white"
                >
                  <option value="available">🟢 พร้อมรับงาน (Available)</option>
                  <option value="on_duty">🔵 ปฏิบัติหน้าที่ (On Duty)</option>
                  <option value="leave">🔴 ลา / หยุดงาน (On Leave)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md transition-all cursor-pointer"
              >
                {editingDriver ? 'บันทึกการแก้ไข' : 'บันทึกพนักงานขับรถ'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

