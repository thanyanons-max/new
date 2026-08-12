import React from 'react';
import { UserRole, SchoolSettings, UserProfile } from '../types';
import {
  Car,
  ShieldCheck,
  UserCheck,
  User,
  Bell,
  PlusCircle,
  Building2,
  Sparkles,
  Lock,
  LogIn,
} from 'lucide-react';

interface NavbarProps {
  currentRole: UserRole;
  currentUser?: UserProfile | null;
  onRoleChange: (role: UserRole) => void;
  onOpenLoginModal: () => void;
  pendingCount: number;
  schoolSettings: SchoolSettings;
  onNewBookingClick: () => void;
  onOpenTelegramModal: () => void;
  onOpenAiAssistant: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  currentUser,
  onRoleChange,
  onOpenLoginModal,
  pendingCount,
  schoolSettings,
  onNewBookingClick,
  onOpenTelegramModal,
  onOpenAiAssistant,
}) => {
  const roleBadges: Record<UserRole, { label: string; color: string; icon: React.ReactNode }> = {
    staff: {
      label: 'บุคลากร / ครูผู้ขอใช้รถ',
      color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      icon: <User className="w-3.5 h-3.5" />,
    },
    officer: {
      label: 'เจ้าหน้าที่พัสดุ / ยานพาหนะ',
      color: 'bg-blue-100 text-blue-800 border-blue-300',
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
    },
    executive: {
      label: 'ผู้บริหาร / ผู้อำนวยการ',
      color: 'bg-purple-100 text-purple-800 border-purple-300',
      icon: <UserCheck className="w-3.5 h-3.5" />,
    },
    admin: {
      label: 'ผู้ดูแลระบบ (Admin)',
      color: 'bg-amber-100 text-amber-800 border-amber-300',
      icon: <Car className="w-3.5 h-3.5" />,
    },
  };

  return (
    <header className="bg-slate-900 text-white shadow-md sticky top-0 z-30 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & School Name */}
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-lg shadow-blue-500/30 flex items-center justify-center">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white">
                  ระบบจองยานพาหนะไปราชการ
                </span>
                <span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-0.5 rounded-full border border-blue-400/30 font-medium">
                  โรงเรียน
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate max-w-xs sm:max-w-md flex items-center gap-1">
                <Building2 className="w-3 h-3 inline text-slate-400" />
                {schoolSettings.schoolName}
              </p>
            </div>
          </div>

          {/* Center Actions / AI Helper Button */}
          <div className="hidden md:flex items-center space-x-3">
            <button
              onClick={onOpenAiAssistant}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 text-xs font-medium rounded-lg border border-indigo-700/50 transition-all shadow-sm cursor-pointer"
              title="ผู้ช่วย AI ประเมินระยะทาง น้ำมัน และเรียบเรียงวัตถุประสงค์"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>AI ช่วยคำนวณ & วัตถุประสงค์</span>
            </button>

            <button
              onClick={onNewBookingClick}
              className="flex items-center space-x-2 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-md shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>จองรถราชการ</span>
            </button>
          </div>

          {/* Right Side: Telegram Alert & Login / Role Switcher */}
          <div className="flex items-center space-x-3">
            {/* Telegram Notification Feed Drawer Button */}
            <button
              onClick={onOpenTelegramModal}
              className="relative p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="การแจ้งเตือน Telegram"
            >
              <Bell className="w-5 h-5" />
              {pendingCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-slate-900">
                  {pendingCount}
                </span>
              )}
            </button>

            {/* Login / Role Badge Button */}
            <div className="flex items-center space-x-2">
              <button
                onClick={onOpenLoginModal}
                className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 p-1.5 pl-2.5 pr-3 rounded-xl border border-slate-700 transition-all shadow-sm cursor-pointer group"
                title="เข้าสู่ระบบ / สลับบัญชีเพื่อทดสอบสิทธิ์"
              >
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold border ${roleBadges[currentRole].color}`}>
                  {roleBadges[currentRole].icon}
                  <span>{currentUser?.name ? currentUser.name : roleBadges[currentRole].label}</span>
                </span>
                <span className="text-slate-300 group-hover:text-white text-xs flex items-center gap-1 font-medium bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-700">
                  <LogIn className="w-3.5 h-3.5 text-blue-400" />
                  <span className="hidden sm:inline">สลับสิทธิ์</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
