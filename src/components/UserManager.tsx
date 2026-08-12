import React, { useState, useRef } from 'react';
import { UserProfile, UserRole, UserStatus } from '../types';
import {
  Users,
  UserPlus,
  Edit2,
  Trash2,
  Lock,
  LogIn,
  Search,
  Shield,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Key,
  Camera,
  Upload,
  UserCheck,
  Building2,
  Phone,
  Mail,
  X,
  User,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

interface UserManagerProps {
  users: UserProfile[];
  currentRole: UserRole;
  currentUserProfile: UserProfile | null;
  onAddUser: (newUser: UserProfile) => void;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onDeleteUser: (userId: string) => void;
  onOpenLoginModal?: () => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200',
];

export const UserManager: React.FC<UserManagerProps> = ({
  users,
  currentRole,
  currentUserProfile,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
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
            ไม่มีสิทธิ์จัดการข้อมูลผู้ใช้งานระบบ
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
            การสร้างผู้ใช้งานใหม่ กำหนดรหัสผ่าน ปรับเปลี่ยนบทบาทหน้าที่ (Role) หรือระงับการใช้งานระบบ
            สงวนสิทธิ์การบริหารจัดการไว้สำหรับผู้ดูแลระบบ (Admin) เท่านั้น
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs text-slate-600 space-y-1">
          <p className="font-bold text-slate-800">💡 วิธีทดสอบสิทธิ์ Admin:</p>
          <p>• ท่านสามารถสลับเข้าสู่ระบบในฐานะ <b>"ผู้ดูแลระบบ (admin)"</b> เพื่อทดลองจัดการบัญชีผู้ใช้งานได้ทันที</p>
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

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<UserProfile>>({
    username: '',
    password: '',
    name: '',
    position: 'ครู / บุคลากร',
    department: 'กลุ่มบริหารวิชาการ',
    phone: '',
    email: '',
    role: 'staff',
    status: 'active',
    avatarUrl: PRESET_AVATARS[0],
  });

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData({
      username: `user_${Date.now().toString().slice(-4)}`,
      password: 'user123',
      name: '',
      position: 'ครู คศ.1',
      department: 'กลุ่มบริหารวิชาการ',
      phone: '',
      email: '',
      role: 'staff',
      status: 'active',
      avatarUrl: PRESET_AVATARS[Math.floor(Math.random() * PRESET_AVATARS.length)],
    });
    setShowModal(true);
  };

  const handleOpenEdit = (u: UserProfile) => {
    setEditingUser(u);
    setFormData({
      ...u,
      password: u.password || '',
    });
    setShowModal(true);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        alert('ขนาดไฟล์ภาพใหญ่เกินไป กรุณาเลือกไฟล์ขนาดไม่เกิน 8MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setFormData((prev) => ({ ...prev, avatarUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggleUserStatus = (u: UserProfile) => {
    const newStatus: UserStatus = u.status === 'active' ? 'suspended' : 'active';
    const updated = { ...u, status: newStatus };
    onUpdateUser(updated);
  };

  const handleDelete = (userId: string) => {
    if (currentUserProfile && currentUserProfile.id === userId) {
      alert('⚠️ ท่านไม่สามารถลบ บัญชีที่กำลังล็อกอินอยู่ ในปัจจุบันได้');
      return;
    }
    const targetUser = users.find((u) => u.id === userId);
    if (confirm(`⚠️ ยืนยันลบบัญชีผู้ใช้งาน "${targetUser?.name || userId}" ออกจากระบบใช่หรือไม่?`)) {
      onDeleteUser(userId);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.username || !formData.name) {
      alert('กรุณากรอก Username และชื่อ-นามสกุลของผู้ใช้งาน');
      return;
    }

    if (editingUser) {
      const updatedUser: UserProfile = {
        ...editingUser,
        username: formData.username.trim(),
        password: formData.password || editingUser.password || '123456',
        name: formData.name.trim(),
        position: formData.position || 'บุคลากร',
        department: formData.department || 'ฝ่ายบริหารทั่วไป',
        phone: formData.phone || '',
        email: formData.email || '',
        role: formData.role as UserRole,
        status: (formData.status as UserStatus) || 'active',
        avatarUrl: formData.avatarUrl || PRESET_AVATARS[0],
      };
      onUpdateUser(updatedUser);
    } else {
      // Check duplicate username
      const isExist = users.some(
        (u) => u.username.toLowerCase() === formData.username?.trim().toLowerCase()
      );
      if (isExist) {
        alert('⚠️ ชื่อผู้ใช้ (Username) นี้มีอยู่ในระบบแล้ว กรุณาใช้ชื่ออื่น');
        return;
      }

      const newUser: UserProfile = {
        id: `usr_${Date.now()}`,
        username: formData.username.trim(),
        password: formData.password || '123456',
        name: formData.name.trim(),
        position: formData.position || 'บุคลากร',
        department: formData.department || 'ฝ่ายบริหารทั่วไป',
        phone: formData.phone || '',
        email: formData.email || '',
        role: (formData.role as UserRole) || 'staff',
        status: (formData.status as UserStatus) || 'active',
        avatarUrl: formData.avatarUrl || PRESET_AVATARS[0],
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      };
      onAddUser(newUser);
    }

    setShowModal(false);
  };

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.phone && u.phone.includes(searchTerm));

    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const matchStatus = statusFilter === 'all' || u.status === statusFilter;

    return matchSearch && matchRole && matchStatus;
  });

  const totalUsers = users.length;
  const activeCount = users.filter((u) => u.status === 'active').length;
  const suspendedCount = users.filter((u) => u.status === 'suspended').length;

  const roleLabels: Record<UserRole, { label: string; badge: string; icon: any }> = {
    guest: {
      label: 'บุคคลทั่วไป (Guest)',
      badge: 'bg-slate-100 text-slate-800 border-slate-300',
      icon: User,
    },
    admin: {
      label: 'ผู้ดูแลระบบ (Admin)',
      badge: 'bg-amber-100 text-amber-900 border-amber-300',
      icon: Shield,
    },
    executive: {
      label: 'ผู้บริหาร / ผอ.',
      badge: 'bg-purple-100 text-purple-900 border-purple-300',
      icon: UserCheck,
    },
    officer: {
      label: 'เจ้าหน้าที่ยานพาหนะ',
      badge: 'bg-blue-100 text-blue-900 border-blue-300',
      icon: ShieldCheck,
    },
    staff: {
      label: 'ครู / บุคลากร',
      badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      icon: User,
    },
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-amber-500 text-white rounded-2xl shadow-lg shadow-amber-500/30">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                ระบบจัดการบัญชีผู้ใช้งาน (User Management)
              </h1>
              <span className="px-2.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold rounded-full">
                Admin Control Panel
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              สร้างผู้ใช้ใหม่ กำหนดสิทธิ์บทบาทหน้าที่ (Role) สลับสถานะเปิดใช้งาน/ระงับ และรีเซ็ตรหัสผ่าน
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>เพิ่มผู้ใช้งานใหม่</span>
        </button>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-slate-500 block font-medium">ผู้ใช้ทั้งหมด</span>
            <span className="text-lg font-black text-slate-900">{totalUsers} คน</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-slate-500 block font-medium">เปิดใช้งานอยู่</span>
            <span className="text-lg font-black text-emerald-700">{activeCount} คน</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="p-2.5 bg-rose-100 text-rose-700 rounded-xl">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-slate-500 block font-medium">ระงับการใช้งาน</span>
            <span className="text-lg font-black text-rose-700">{suspendedCount} คน</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <span className="text-slate-500 block font-medium">ผู้ดูแลระบบ (Admin)</span>
            <span className="text-lg font-black text-amber-900">
              {users.filter((u) => u.role === 'admin').length} คน
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาชื่อ, username, ตำแหน่ง, เบอร์โทร..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 font-medium bg-white text-slate-700"
          >
            <option value="all">ทุกบทบาทหน้าที่ (Roles)</option>
            <option value="admin">👑 ผู้ดูแลระบบ (Admin)</option>
            <option value="executive">👨‍💼 ผู้บริหาร / ผอ. (Executive)</option>
            <option value="officer">👮‍♂️ เจ้าหน้าที่รถ (Officer)</option>
            <option value="staff">👨‍🏫 ครู / บุคลากร (Staff)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 font-medium bg-white text-slate-700"
          >
            <option value="all">ทุกสถานะการใช้งาน</option>
            <option value="active">🟢 ใช้งานอยู่ (Active)</option>
            <option value="suspended">🔴 ระงับการใช้งาน (Suspended)</option>
          </select>
        </div>
      </div>

      {/* Users List Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
            รายชื่อผู้ใช้งานทั้งหมด ({filteredUsers.length} รายการ)
          </h3>
          <span className="text-[11px] text-slate-500">คลิกที่สวิตช์เพื่อเปลี่ยนสถานะใช้งานได้ทันที</span>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="font-bold text-sm text-slate-700">ไม่พบข้อมูลผู้ใช้งานตรงกับเงื่อนไขการค้นหา</p>
            <p className="text-xs">ลองปรับเงื่อนไขการค้นหา หรือกดล้างตัวกรอง</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/70 text-slate-700 font-bold border-b border-slate-200">
                  <th className="p-3.5">ผู้ใช้งาน / Username</th>
                  <th className="p-3.5">สิทธิ์การใช้งาน (Role)</th>
                  <th className="p-3.5">ตำแหน่ง & ฝ่าย/กลุ่มสาระ</th>
                  <th className="p-3.5">ข้อมูลติดต่อ</th>
                  <th className="p-3.5">สถานะการใช้งาน</th>
                  <th className="p-3.5 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => {
                  const roleConfig = roleLabels[u.role] || roleLabels.staff;
                  const RoleIcon = roleConfig.icon;
                  const isCurrent = currentUserProfile?.id === u.id;

                  return (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      {/* User Info */}
                      <td className="p-3.5">
                        <div className="flex items-center space-x-3">
                          <img
                            src={u.avatarUrl || PRESET_AVATARS[0]}
                            alt={u.name}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = PRESET_AVATARS[0];
                            }}
                          />
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{u.name}</span>
                              {isCurrent && (
                                <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.2 rounded font-mono">
                                  You
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] font-mono text-slate-500 block">
                              @{u.username}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl border ${roleConfig.badge}`}
                        >
                          <RoleIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{roleConfig.label}</span>
                        </span>
                      </td>

                      {/* Department / Position */}
                      <td className="p-3.5">
                        <p className="font-semibold text-slate-800">{u.position}</p>
                        <p className="text-[11px] text-slate-500">{u.department}</p>
                      </td>

                      {/* Contact */}
                      <td className="p-3.5 text-[11px]">
                        <p className="text-slate-700 font-mono flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{u.phone || '-'}</span>
                        </p>
                        {u.email && (
                          <p className="text-slate-500 font-mono flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{u.email}</span>
                          </p>
                        )}
                      </td>

                      {/* Status Toggle */}
                      <td className="p-3.5">
                        <button
                          onClick={() => handleToggleUserStatus(u)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                            u.status === 'active'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                          }`}
                          title="คลิกเพื่อสลับสถานะ"
                        >
                          {u.status === 'active' ? (
                            <>
                              <ToggleRight className="w-4 h-4 text-emerald-600" />
                              <span>🟢 ใช้งานอยู่</span>
                            </>
                          ) : (
                            <>
                              <ToggleLeft className="w-4 h-4 text-rose-600" />
                              <span>🔴 ระงับใช้งาน</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() => handleOpenEdit(u)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
                            title="แก้ไขข้อมูลผู้ใช้"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(u.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                            title="ลบผู้ใช้นี้"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for Create / Edit User */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full space-y-4 shadow-2xl border border-slate-100 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                  <Users className="w-5 h-5" />
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  {editingUser ? '📝 แก้ไขข้อมูลผู้ใช้งาน' : '➕ เพิ่มผู้ใช้งานใหม่เข้าสู่ระบบ'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Avatar Section */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <label className="block text-xs font-bold text-slate-800">
                📸 รูปโปรไฟล์ผู้ใช้งาน
              </label>

              <div className="flex items-center gap-4">
                <img
                  src={formData.avatarUrl || PRESET_AVATARS[0]}
                  alt="Preview"
                  className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md shrink-0"
                />

                <div className="space-y-2 flex-1">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleAvatarFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="py-1.5 px-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>อัปโหลดรูปโปรไฟล์จากเครื่อง</span>
                  </button>

                  <p className="text-[10px] text-slate-500">หรือเลือกจากรูปตัวอย่าง:</p>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {PRESET_AVATARS.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt="preset"
                        onClick={() => setFormData({ ...formData, avatarUrl: url })}
                        className={`w-7 h-7 rounded-full object-cover border-2 cursor-pointer transition-all ${
                          formData.avatarUrl === url
                            ? 'border-blue-600 ring-2 ring-blue-400'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ชื่อผู้ใช้ (Username) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น teacher_somchai"
                  value={formData.username || ''}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  รหัสผ่าน (Password) {editingUser ? '(เว้นไว้หากไม่เปลี่ยน)' : '*'}
                </label>
                <input
                  type="text"
                  required={!editingUser}
                  placeholder="••••••••"
                  value={formData.password || ''}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">ชื่อ-นามสกุล *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น นายสมชาย สอนดี"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ตำแหน่ง *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ครู คศ.2 / หัวหน้างาน"
                  value={formData.position || ''}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ฝ่าย / กลุ่มสาระฯ *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น กลุ่มสาระการเรียนรู้วิทยาศาสตร์"
                  value={formData.department || ''}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">เบอร์โทรศัพท์</label>
                <input
                  type="text"
                  placeholder="081-xxx-xxxx"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">อีเมล (ถ้ามี)</label>
                <input
                  type="email"
                  placeholder="name@schoolcar.ac.th"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  สิทธิ์บทบาทหน้าที่ (Role) *
                </label>
                <select
                  value={formData.role || 'staff'}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white text-slate-900"
                >
                  <option value="staff">👨‍🏫 ครู / บุคลากร (Staff)</option>
                  <option value="officer">👮‍♂️ เจ้าหน้าที่รถ (Officer)</option>
                  <option value="executive">👨‍💼 ผู้บริหาร / ผอ. (Executive)</option>
                  <option value="admin">👑 ผู้ดูแลระบบ (Admin)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">สถานะผู้ใช้งาน *</label>
                <select
                  value={formData.status || 'active'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as UserStatus })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white text-slate-900"
                >
                  <option value="active">🟢 เปิดใช้งาน (Active)</option>
                  <option value="suspended">🔴 ระงับการใช้งาน (Suspended)</option>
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
                className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{editingUser ? 'บันทึกการแก้ไข' : 'สร้างผู้ใช้ใหม่'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
