import React, { useState } from 'react';
import { SchoolSettings, UserRole } from '../types';
import { Settings as SettingsIcon, Building, User, Save, RotateCcw, Download, Upload, CheckCircle2, Lock, LogIn, ShieldAlert } from 'lucide-react';

interface SettingsProps {
  settings: SchoolSettings;
  currentRole: UserRole;
  onSaveSettings: (updated: SchoolSettings) => void;
  onResetData: () => void;
  onExportBackup: () => void;
  onImportBackup: (jsonStr: string) => void;
  onOpenLoginModal?: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  currentRole,
  onSaveSettings,
  onResetData,
  onExportBackup,
  onImportBackup,
  onOpenLoginModal,
}) => {
  const isAdmin = currentRole === 'admin';

  if (!isAdmin) {
    return (
      <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm max-w-2xl mx-auto text-center space-y-6 my-8">
        <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
          <Lock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>เฉพาะ Admin (ผู้ดูแลระบบ) เท่านั้น</span>
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            ไม่มีสิทธิ์แก้ไขการตั้งค่าระบบโรงเรียน
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
            เพื่อความปลอดภัยของข้อมูลโรงเรียนและแบบฟอร์มเอกสารทางราชการ
            เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถปรับเปลี่ยนชื่อโรงเรียน ลายเซ็นหัวเอกสาร หรือสำรองข้อมูล
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs text-slate-600 space-y-1">
          <p className="font-bold text-slate-800">💡 วิธีทดสอบสิทธิ์ Admin:</p>
          <p>• ท่านสามารถสลับเข้าสู่ระบบในฐานะ <b>"ผู้ดูแลระบบ (admin)"</b> เพื่อเปิดใช้งานเมนูตั้งค่านี้ได้ทันที</p>
        </div>

        {onOpenLoginModal && (
          <button
            onClick={onOpenLoginModal}
            className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-amber-600/30 transition-all inline-flex items-center space-x-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>เข้าสู่ระบบในฐานะ Admin</span>
          </button>
        )}
      </div>
    );
  }

  const [form, setForm] = useState<SchoolSettings>(settings);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          onImportBackup(content);
          alert('นำเข้าข้อมูลสำรองสำเร็จ!');
        } catch (err) {
          alert('ไฟล์ข้อมูลไม่ถูกต้อง');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
        <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl">
          <SettingsIcon className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ⚙️ ตั้งค่าข้อมูลสถานศึกษาและสำรองระบบ
          </h1>
          <p className="text-xs text-slate-500">
            กำหนดชื่อโรงเรียน ผู้บริหาร เจ้าหน้าที่ ออกแบบหัวเอกสารราชการ และสำรองข้อมูล
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="space-y-4 text-xs">
          <h2 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-2 flex items-center gap-2">
            <Building className="w-4 h-4 text-blue-600" />
            <span>1. ข้อมูลสถานศึกษา (แสดงในแบบฟอร์มขอใช้รถ)</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">ชื่อโรงเรียน / สถานศึกษา *</label>
              <input
                type="text"
                required
                value={form.schoolName}
                onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-800"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">ที่อยู่โรงเรียน</label>
              <input
                type="text"
                value={form.schoolAddress}
                onChange={(e) => setForm({ ...form, schoolAddress: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">เบอร์โทรศัพท์ติดต่อโรงเรียน</label>
              <input
                type="text"
                value={form.schoolPhone}
                onChange={(e) => setForm({ ...form, schoolPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <h2 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-2 pt-4 flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            <span>2. ข้อมูลผู้ลงนามและเจ้าหน้าที่ยานพาหนะ</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">ชื่อ-นามสกุล ผู้อำนวยการโรงเรียน *</label>
              <input
                type="text"
                required
                value={form.principalName}
                onChange={(e) => setForm({ ...form, principalName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">ตำแหน่งผู้อำนวยการ</label>
              <input
                type="text"
                value={form.principalPosition}
                onChange={(e) => setForm({ ...form, principalPosition: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">ชื่อเจ้าหน้าที่ยานพาหนะ *</label>
              <input
                type="text"
                required
                value={form.vehicleOfficerName}
                onChange={(e) => setForm({ ...form, vehicleOfficerName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">ตำแหน่งเจ้าหน้าที่ยานพาหนะ</label>
              <input
                type="text"
                value={form.vehicleOfficerPosition}
                onChange={(e) => setForm({ ...form, vehicleOfficerPosition: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
          </div>
        </div>

        {saveSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>บันทึกการตั้งค่าข้อมูลโรงเรียนเรียบร้อยแล้ว</span>
          </div>
        )}

        <div className="flex items-center justify-end pt-3 border-t border-slate-100">
          <button
            type="submit"
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>บันทึกข้อมูลโรงเรียน</span>
          </button>
        </div>
      </form>

      {/* Backup & Data Reset Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
        <h2 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-2">
          📦 นำเข้า / ส่งออก สำรองข้อมูลระบบ
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onExportBackup}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl border border-slate-300 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-blue-600" />
            <span>ดาวน์โหลดไฟล์สำรองข้อมูล (JSON)</span>
          </button>

          <label className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl border border-slate-300 transition-colors flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4 text-emerald-600" />
            <span>นำเข้าข้อมูลสำรอง</span>
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={onResetData}
            className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl border border-rose-200 transition-colors flex items-center gap-2 cursor-pointer ml-auto"
          >
            <RotateCcw className="w-4 h-4 text-rose-600" />
            <span>ล้างและรีเซ็ตเป็นข้อมูลตัวอย่างเริ่มต้น</span>
          </button>
        </div>
      </div>
    </div>
  );
};
