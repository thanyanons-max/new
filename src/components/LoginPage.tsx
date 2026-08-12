import React, { useState } from 'react';
import { UserRole, UserProfile } from '../types';
import {
  Lock,
  User,
  Key,
  ShieldCheck,
  UserCheck,
  Car,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  ArrowRight,
  School,
  Building2,
} from 'lucide-react';

interface LoginPageProps {
  currentRole: UserRole;
  users?: UserProfile[];
  enableDemoModeSwitching?: boolean;
  onLoginSuccess: (role: UserRole, userProfile?: UserProfile) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export const DEMO_ACCOUNTS = [
  {
    role: 'admin' as UserRole,
    username: 'admin',
    password: 'admin123',
    name: 'นายสมชาย ผู้ดูแลระบบ',
    position: 'เจ้าหน้าที่ระบบสารสนเทศ',
    badge: 'ผู้ดูแลระบบ (Admin)',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    icon: Car,
    permissions: [
      'จัดการและตั้งค่าระบบโรงเรียน ( Admin เท่านั้น )',
      'อนุมัติ / ปฏิเสธ คำขอจองรถราชการ',
      'เพิ่ม ลบ แก้ไข ข้อมูลรถและพนักงานขับรถ',
      'ตั้งค่า Telegram Bot และรีเซ็ตข้อมูล',
    ],
  },
  {
    role: 'executive' as UserRole,
    username: 'director',
    password: 'director123',
    name: 'ดร.วิชัย รักการเรียน',
    position: 'ผู้อำนวยการโรงเรียน (ผอ.)',
    badge: 'ผู้บริหาร / ผู้อำนวยการ',
    badgeColor: 'bg-purple-100 text-purple-900 border-purple-300',
    icon: UserCheck,
    permissions: [
      'พิจารณาอนุมัติ / ไม่อนุมัติ คำขอใช้รถยนต์ส่วนกลาง',
      'เรียกดูปฏิทิน และรายงานสรุปสถิติการใช้งาน',
      'ตรวจสอบประวัติการเดินทางและงบประมาณน้ำมัน',
    ],
  },
  {
    role: 'officer' as UserRole,
    username: 'officer',
    password: 'officer123',
    name: 'นางสาวนภา จัดการดี',
    position: 'เจ้าหน้าที่พัสดุ / ยานพาหนะ',
    badge: 'เจ้าหน้าที่พัสดุ & รถ',
    badgeColor: 'bg-blue-100 text-blue-900 border-blue-300',
    icon: ShieldCheck,
    permissions: [
      'จัดรถยนต์และพนักงานขับรถตามคำขอ',
      'บันทึกระยะทาง เลขไมล์ และเบิกจ่ายค่าน้ำมัน',
      'บันทึกประวัติการแจ้งซ่อมและบำรุงรักษา',
    ],
  },
  {
    role: 'staff' as UserRole,
    username: 'teacher',
    password: 'teacher123',
    name: 'คุณครูสมศรี สอนดี',
    position: 'ครู คศ.2 / หัวหน้ากลุ่มสาระ',
    badge: 'บุคลากร / ครูผู้ขอใช้รถ',
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    icon: User,
    permissions: [
      'ยื่นแบบคำขอใช้รถยนต์ส่วนกลาง (แบบ 3)',
      'ตรวจสอบสถานะการอนุมัติและพิมพ์หนังสือขอใช้รถ',
      'บันทึกข้อมูลหลังเดินทางกลับถึงโรงเรียน',
    ],
  },
];

export const LoginPage: React.FC<LoginPageProps> = ({
  currentRole,
  users = [],
  enableDemoModeSwitching = true,
  onLoginSuccess,
  onClose,
  isModal = false,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // 1. Check in custom created users list first
    const registeredUser = users.find(
      (u) =>
        u.username.toLowerCase() === username.trim().toLowerCase() &&
        (u.password === password || (!u.password && password === '123456'))
    );

    if (registeredUser) {
      if (registeredUser.status === 'suspended') {
        setErrorMessage('🔴 บัญชีผู้ใช้งานของคุณถูก "ระงับการใช้งาน" กรุณาติดต่อผู้ดูแลระบบ (Admin)');
        return;
      }

      setSuccessMessage(`เข้าสู่ระบบสำเร็จในฐานะ ${registeredUser.name}`);
      setTimeout(() => {
        onLoginSuccess(registeredUser.role, registeredUser);
      }, 500);
      return;
    }

    // 2. Fallback to DEMO_ACCOUNTS
    const matchedAccount = DEMO_ACCOUNTS.find(
      (acc) =>
        acc.username.toLowerCase() === username.trim().toLowerCase() &&
        acc.password === password
    );

    if (matchedAccount) {
      setSuccessMessage(`เข้าสู่ระบบสำเร็จในฐานะ ${matchedAccount.name} (${matchedAccount.badge})`);
      setTimeout(() => {
        onLoginSuccess(matchedAccount.role, {
          id: matchedAccount.username,
          username: matchedAccount.username,
          name: matchedAccount.name,
          position: matchedAccount.position,
          department: 'ฝ่ายบริหารงานทั่วไป',
          phone: '081-234-5678',
          role: matchedAccount.role,
          status: 'active',
        });
      }, 500);
    } else {
      setErrorMessage('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (หรือบัญชีผู้ใช้งานไม่อยู่ในระบบ)');
    }
  };

  const handleQuickLogin = (acc: typeof DEMO_ACCOUNTS[0]) => {
    setErrorMessage('');
    setSuccessMessage(`สลับเข้าสู่ระบบ: ${acc.name} (${acc.badge})`);
    setTimeout(() => {
      onLoginSuccess(acc.role, {
        id: acc.username,
        name: acc.name,
        position: acc.position,
        department: 'ฝ่ายบริหารงานทั่วไป',
        phone: '081-234-5678',
        role: acc.role,
      });
    }, 400);
  };

  const content = (
    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 max-w-4xl w-full mx-auto">
      {/* Modal Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 relative">
        {isModal && onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center space-x-3 mb-2">
          <div className="p-3 bg-blue-600/30 border border-blue-400/30 rounded-2xl backdrop-blur-md">
            <Lock className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400 bg-blue-500/20 px-2.5 py-0.5 rounded-full border border-blue-400/30">
              Authentication System
            </span>
            <h1 className="text-2xl font-black text-white tracking-tight mt-1">
              เข้าสู่ระบบบริหารจัดการยานพาหนะโรงเรียน
            </h1>
          </div>
        </div>
        <p className="text-slate-300 text-xs sm:text-sm max-w-2xl mt-1">
          กรุณาเข้าสู่ระบบด้วยบัญชีผู้ใช้เพื่อยืนยันสิทธิ์การอนุมัติรถราชการ หรือตั้งค่าระบบ
        </p>
      </div>

      <div className="p-6 sm:p-8 space-y-8">
        {/* Messages */}
        {errorMessage && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center space-x-3 text-rose-800 text-xs font-medium animate-fade-in">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center space-x-3 text-emerald-800 text-xs font-medium animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* 1. Login Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleCustomLogin}
            className={
              enableDemoModeSwitching
                ? 'lg:col-span-5 bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4'
                : 'lg:col-span-12 max-w-lg mx-auto w-full bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-4 shadow-sm'
            }
          >
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Key className="w-4 h-4 text-blue-600" />
              <span>กรอกรหัสผ่านเข้าสู่ระบบ</span>
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ชื่อผู้ใช้ (Username)
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="เช่น admin, director"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs font-medium rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                รหัสผ่าน (Password)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs font-medium rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>เข้าสู่ระบบระบบงาน</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                onLoginSuccess('guest', undefined);
                if (onClose) onClose();
              }}
              className="w-full py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer mt-2"
            >
              <User className="w-3.5 h-3.5 text-slate-500" />
              <span>เข้าใช้งานในฐานะ บุคคลทั่วไป (Guest)</span>
            </button>
          </form>

          {/* 2. One-click Quick Role Switching Cards (Demo Mode Only) */}
          {enableDemoModeSwitching && (
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>หรือคลิกสลับสิทธิ์เข้าสู่ระบบทันที (Demo Accounts)</span>
                </h2>
                <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full border border-slate-200">
                  1-Click Switch
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;
                  const isCurrent = currentRole === acc.role;

                  return (
                    <div
                      key={acc.role}
                      onClick={() => handleQuickLogin(acc)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between hover:scale-[1.02] ${
                        isCurrent
                          ? 'bg-blue-50/80 border-blue-400 shadow-md ring-2 ring-blue-500/30'
                          : 'bg-white hover:bg-slate-50 border-slate-200 shadow-sm'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${acc.badgeColor}`}
                          >
                            <Icon className="w-3 h-3" />
                            <span>{acc.badge}</span>
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] bg-blue-600 text-white font-extrabold px-1.5 py-0.5 rounded-md">
                              ใช้งานอยู่
                            </span>
                          )}
                        </div>

                        <p className="font-bold text-xs text-slate-900">{acc.name}</p>
                        <p className="text-[11px] text-slate-500">{acc.position}</p>

                        <div className="mt-2 text-[10px] text-slate-400 font-mono bg-slate-50 p-1.5 rounded-lg border border-slate-100 flex items-center justify-between">
                          <span>
                            User: <b className="text-slate-700">{acc.username}</b>
                          </span>
                          <span>
                            Pass: <b className="text-slate-700">{acc.password}</b>
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="mt-3 w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] rounded-xl shadow-sm transition-colors flex items-center justify-center space-x-1"
                      >
                        <span>เข้าใช้งานสิทธิ์นี้</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 3. Role Access Matrix Helper */}
        <div className="border-t border-slate-200 pt-6">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            📋 ตารางสรุปสิทธิ์การเข้าถึงระบบ (Role-Based Access Control - RBAC)
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead>
                <tr className="bg-slate-200/80 text-slate-800 font-bold">
                  <th className="p-2.5 border-b border-slate-300">ตำแหน่ง / Role</th>
                  <th className="p-2.5 border-b border-slate-300">จองรถ / พิมพ์แบบ 3</th>
                  <th className="p-2.5 border-b border-slate-300">จัดรถ / คนขับ / ไมล์</th>
                  <th className="p-2.5 border-b border-slate-300 bg-purple-100/50 text-purple-900">
                    อนุมัติการจอง (ผอ. & Admin)
                  </th>
                  <th className="p-2.5 border-b border-slate-300 bg-amber-100/50 text-amber-900">
                    ตั้งค่าระบบ (Admin เท่านั้น)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700 font-medium">
                <tr>
                  <td className="p-2.5 font-bold text-slate-900">👨‍🏫 ครู / บุคลากร (Staff)</td>
                  <td className="p-2.5 text-emerald-700 font-bold">✅ ได้</td>
                  <td className="p-2.5 text-slate-400">❌ ไม่ได้</td>
                  <td className="p-2.5 text-slate-400">❌ ไม่ได้</td>
                  <td className="p-2.5 text-slate-400">❌ ไม่ได้</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold text-slate-900">👮‍♂️ เจ้าหน้าที่รถ (Officer)</td>
                  <td className="p-2.5 text-emerald-700 font-bold">✅ ได้</td>
                  <td className="p-2.5 text-blue-700 font-bold">✅ ได้</td>
                  <td className="p-2.5 text-slate-400">❌ ไม่ได้</td>
                  <td className="p-2.5 text-slate-400">❌ ไม่ได้</td>
                </tr>
                <tr className="bg-purple-50/50">
                  <td className="p-2.5 font-bold text-purple-900">👨‍💼 ผู้บริหาร / ผอ. (Executive)</td>
                  <td className="p-2.5 text-emerald-700 font-bold">✅ ได้</td>
                  <td className="p-2.5 text-slate-400">❌ ไม่ได้</td>
                  <td className="p-2.5 text-purple-800 font-bold bg-purple-100/80">
                    ✅ อนุมัติได้
                  </td>
                  <td className="p-2.5 text-slate-400">❌ ไม่ได้</td>
                </tr>
                <tr className="bg-amber-50/50">
                  <td className="p-2.5 font-bold text-amber-950">⚙️ ผู้ดูแลระบบ (Admin)</td>
                  <td className="p-2.5 text-emerald-700 font-bold">✅ ได้</td>
                  <td className="p-2.5 text-blue-700 font-bold">✅ ได้</td>
                  <td className="p-2.5 text-purple-800 font-bold bg-purple-100/80">
                    ✅ อนุมัติได้
                  </td>
                  <td className="p-2.5 text-amber-900 font-bold bg-amber-100/80">
                    ✅ ตั้งค่าได้ทั้งหมด
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
        {content}
      </div>
    );
  }

  return content;
};
