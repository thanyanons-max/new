import React, { useState, useRef } from 'react';
import { Vehicle, Driver, UserRole } from '../types';
import {
  Car,
  Plus,
  Edit2,
  Wrench,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Fuel,
  Users,
  Trash2,
  Upload,
  Camera,
  Image as ImageIcon,
  Lock,
  LogIn,
  ShieldAlert,
} from 'lucide-react';

interface VehicleManagerProps {
  vehicles: Vehicle[];
  drivers: Driver[];
  currentRole: UserRole;
  onAddVehicle: (newVehicle: Vehicle) => void;
  onUpdateVehicle: (updatedVehicle: Vehicle) => void;
  onDeleteVehicle: (id: string) => void;
  onOpenLoginModal?: () => void;
}

export const VehicleManager: React.FC<VehicleManagerProps> = ({
  vehicles,
  drivers,
  currentRole,
  onAddVehicle,
  onUpdateVehicle,
  onDeleteVehicle,
  onOpenLoginModal,
}) => {
  const isAdmin = currentRole === 'admin';

  if (!isAdmin) {
    return (
      <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm max-w-2xl mx-auto text-center space-y-6 my-8">
        <div className="w-16 h-16 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
          <Lock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>เฉพาะ Admin (ผู้ดูแลระบบ) เท่านั้น</span>
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            ไม่มีสิทธิ์เพิ่ม แก้ไข หรือลบข้อมูลรถราชการ
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
            การเพิ่มยานพาหนะใหม่ อัปโหลดรูปถ่ายรถ แก้ไขข้อมูลเลขไมล์ หรือปรับสถานะรถราชการ
            สิทธิ์การบริหารจัดการสงวนไว้สำหรับผู้ดูแลระบบ (Admin) เท่านั้น
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs text-slate-600 space-y-1">
          <p className="font-bold text-slate-800">💡 วิธีทดสอบสิทธิ์ Admin:</p>
          <p>• ท่านสามารถสลับเข้าสู่ระบบในฐานะ <b>"ผู้ดูแลระบบ (admin)"</b> เพื่อจัดการข้อมูลรถราชการได้ทันที</p>
        </div>

        {onOpenLoginModal && (
          <button
            onClick={onOpenLoginModal}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 transition-all inline-flex items-center space-x-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>เข้าสู่ระบบในฐานะ Admin</span>
          </button>
        )}
      </div>
    );
  }

  const [showModal, setShowModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<Partial<Vehicle>>({
    code: `CAR-0${vehicles.length + 1}`,
    name: 'รถตู้โดยสาร Toyota Commuter',
    type: 'van',
    brand: 'Toyota',
    model: 'Commuter 2.8',
    licensePlate: 'นข 1234 ชัยนาท',
    seatCount: 12,
    status: 'available',
    imageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800',
    currentMileage: 50000,
    fuelType: 'ดีเซล (B7)',
    year: 2023,
    notes: 'สภาพดี พร้อมใช้งานไปราชการ',
  });

  const handleOpenAdd = () => {
    setEditingVehicle(null);
    setForm({
      code: `BUS-0${vehicles.length + 1}`,
      name: 'รถตู้โดยสาร Toyota Commuter',
      type: 'van',
      brand: 'Toyota',
      model: 'Commuter 2.8',
      licensePlate: 'นข 5566 ชัยนาท',
      seatCount: 12,
      status: 'available',
      imageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800',
      currentMileage: 42000,
      fuelType: 'ดีเซล (B7)',
      year: 2023,
      notes: '',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (v: Vehicle) => {
    setEditingVehicle(v);
    setForm(v);
    setShowModal(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        alert('ขนาดไฟล์ภาพใหญ่เกินไป กรุณาเลือกไฟล์ที่มีขนาดไม่เกิน 8MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVehicle) {
      onUpdateVehicle({ ...editingVehicle, ...form } as Vehicle);
    } else {
      const newV: Vehicle = {
        id: `v-${Date.now()}`,
        code: form.code || 'CAR-01',
        name: form.name || 'รถราชการ',
        type: form.type || 'van',
        brand: form.brand || 'Toyota',
        model: form.model || 'Standard',
        licensePlate: form.licensePlate || 'กข 1234',
        seatCount: Number(form.seatCount) || 5,
        status: form.status || 'available',
        imageUrl:
          form.imageUrl ||
          'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800',
        currentMileage: Number(form.currentMileage) || 0,
        fuelType: form.fuelType || 'ดีเซล',
        year: Number(form.year) || 2023,
        notes: form.notes,
      };
      onAddVehicle(newV);
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              🛠️ ระบบจัดการข้อมูลและสภาพรถราชการ
            </h1>
            <p className="text-xs text-slate-500">
              เพิ่ม/แก้ไขข้อมูลรถ สถานะความพร้อม เลขไมล์ล่าสุด และรูปภาพยานพาหนะ
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มยานพาหนะใหม่</span>
        </button>
      </div>

      {/* Fleet Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((v) => {
          const regularDriver = drivers.find((d) => d.id === v.regularDriverId);

          return (
            <div
              key={v.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Vehicle Image */}
                <div className="relative h-44 bg-slate-100">
                  <img src={v.imageUrl} alt={v.name} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 bg-slate-900/80 text-white font-mono font-bold text-xs px-2.5 py-1 rounded-lg">
                    {v.licensePlate}
                  </div>
                  <div className="absolute top-3 right-3">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold shadow-sm ${
                        v.status === 'available'
                          ? 'bg-emerald-100 text-emerald-800'
                          : v.status === 'in_use'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {v.status === 'available'
                        ? '🟢 พร้อมใช้งาน'
                        : v.status === 'in_use'
                        ? '🔵 กำลังใช้งาน'
                        : '🔴 ซ่อม/งดใช้'}
                    </span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-4 space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                      {v.brand} {v.model} (ปี {v.year})
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm">{v.name}</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>{v.seatCount} ที่นั่ง</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Fuel className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{v.fuelType}</span>
                    </div>
                    <div className="col-span-2 text-slate-700 font-mono">
                      <b>เลขไมล์:</b> {v.currentMileage.toLocaleString()} กม.
                    </div>
                  </div>

                  {regularDriver && (
                    <div className="text-xs text-slate-600 bg-blue-50/50 p-2 rounded-lg border border-blue-100">
                      <b>คนขับประจำ:</b> {regularDriver.name} ({regularDriver.phone})
                    </div>
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => onDeleteVehicle(v.id)}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                  title="ลบยานพาหนะ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleOpenEdit(v)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>แก้ไขข้อมูลรถ</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl my-8"
          >
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">
              {editingVehicle ? '📝 แก้ไขข้อมูลยานพาหนะ' : '➕ เพิ่มรถราชการคันใหม่'}
            </h3>

            {/* Photo Upload Section */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
              <label className="block text-xs font-bold text-slate-800">
                🖼️ รูปถ่ายรถราชการ
              </label>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative group shrink-0 w-full sm:w-36 h-24 bg-white rounded-xl overflow-hidden border border-slate-300 shadow-sm flex items-center justify-center">
                  {form.imageUrl ? (
                    <img
                      src={form.imageUrl}
                      alt="Vehicle Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800';
                      }}
                    />
                  ) : (
                    <Car className="w-8 h-8 text-slate-300" />
                  )}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white"
                  >
                    <Camera className="w-6 h-6" />
                  </div>
                </div>

                <div className="space-y-2 flex-1 w-full">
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
                    <Upload className="w-4 h-4" />
                    <span>เลือกรูปถ่ายจากเครื่องอัปโหลดได้เลย</span>
                  </button>

                  <p className="text-[11px] text-slate-500 text-center sm:text-left">
                    รองรับไฟล์ภาพ JPG, PNG (ขนาดไม่เกิน 8MB)
                  </p>
                </div>
              </div>

              {/* Optional URL input fallback */}
              <div className="pt-2 border-t border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-500 block">
                  หรือป้อนลิงก์รูปภาพ (Image URL) หากมี:
                </span>
                <input
                  type="text"
                  placeholder="https://example.com/car-photo.jpg"
                  value={form.imageUrl || ''}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="block font-bold text-slate-700 mb-1">ชื่อรถราชการ *</label>
                <input
                  type="text"
                  required
                  value={form.name || ''}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">เลขทะเบียนรถ *</label>
                <input
                  type="text"
                  required
                  value={form.licensePlate || ''}
                  onChange={(e) => setForm({ ...form, licensePlate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">จำนวนที่นั่ง *</label>
                <input
                  type="number"
                  required
                  value={form.seatCount || 12}
                  onChange={(e) => setForm({ ...form, seatCount: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 font-bold text-blue-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ยี่ห้อ (Brand)</label>
                <input
                  type="text"
                  value={form.brand || ''}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">รุ่น (Model)</label>
                <input
                  type="text"
                  value={form.model || ''}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">สถานะรถ *</label>
                <select
                  value={form.status || 'available'}
                  onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                >
                  <option value="available">🟢 พร้อมใช้งาน</option>
                  <option value="in_use">🔵 กำลังใช้งาน</option>
                  <option value="maintenance">🟠 อยู่ระหว่างส่งซ่อม</option>
                  <option value="disabled">🔴 งดใช้งาน</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">เลขไมล์ล่าสุด (กม.)</label>
                <input
                  type="number"
                  value={form.currentMileage || 0}
                  onChange={(e) => setForm({ ...form, currentMileage: Number(e.target.value) })}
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
                บันทึกยานพาหนะ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
