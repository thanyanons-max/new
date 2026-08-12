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
  Menu,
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
  onToggleSidebar?: () => void;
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
  onToggleSidebar,
}) => {
  const roleBadges: Record<
    UserRole,
    { label: string; shortLabel: string; color: string; icon: React.ReactNode }
  > = {
    guest: {
      label: 'บุคคลทั่วไป (Guest)',
      shortLabel: 'Guest',
      color: 'bg-slate-100 text-slate-800 border-slate-300',
      icon: <User className="w-3.5 h-3.5 text-slate-600 shrink-0" />,
    },
    staff: {
      label: 'บุคลากร / ครู',
      shortLabel: 'ครู/บุคลากร',
      color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      icon: <User className="w-3.5 h-3.5 shrink-0" />,
    },
    officer: {
      label: 'เจ้าหน้าที่พัสดุ',
      shortLabel: 'เจ้าหน้าที่',
      color: 'bg-blue-100 text-blue-800 border-blue-300',
      icon: <ShieldCheck className="w-3.5 h-3.5 shrink-0" />,
    },
    executive: {
      label: 'ผู้บริหาร',
      shortLabel: 'ผู้บริหาร',
      color: 'bg-purple-100 text-purple-800 border-purple-300',
      icon: <UserCheck className="w-3.5 h-3.5 shrink-0" />,
    },
    admin: {
      label: 'ผู้ดูแลระบบ (Admin)',
      shortLabel: 'Admin',
      color: 'bg-amber-100 text-amber-800 border-amber-300',
      icon: <Car className="w-3.5 h-3.5 shrink-0" />,
    },
  };

  const isDemoEnabled = schoolSettings.enableDemoModeSwitching !== false;

  return (
    <header className="bg-slate-900 text-white shadow-md sticky top-0 z-30 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Left: Hamburger & Logo & School Name */}
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                className="p-1.5 sm:p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer shrink-0 border border-slate-700/60"
                title="เปิด/ปิด แถบเมนูข้าง"
              >
                <Menu className="w-5 h-5 text-blue-400" />
              </button>
            )}

            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-500/30 flex items-center justify-center overflow-hidden shrink-0">
                {schoolSettings.schoolLogoUrl ? (
                  <img
                    src={schoolSettings.schoolLogoUrl}
                    alt="School Logo"
                    className="w-full h-full object-contain p-1 bg-white"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <Car className="w-5 h-5 sm:w-6 sm:h-6" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center space-x-1.5">
                  <span className="font-bold text-xs sm:text-base lg:text-lg tracking-tight text-white truncate">
                    ระบบจองยานพาหนะไปราชการ
                  </span>
                  <span className="bg-blue-500/20 text-blue-300 text-[10px] sm:text-xs px-2 py-0.5 rounded-full border border-blue-400/30 font-medium hidden md:inline shrink-0">
                    โรงเรียน
                  </span>
                </div>
                <p className="text-[10px] sm:text-xs text-slate-400 truncate flex items-center gap-1">
                  <Building2 className="w-3 h-3 inline text-slate-400 shrink-0" />
                  <span className="truncate">{schoolSettings.schoolName}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Center Actions / AI Helper Button (Desktop only) */}
          <div className="hidden lg:flex items-center space-x-2.5 shrink-0">
            <button
              onClick={onOpenAiAssistant}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 text-xs font-medium rounded-lg border border-indigo-700/50 transition-all shadow-sm cursor-pointer"
              title="ผู้ช่วย AI คำนวณระยะทาง"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>AI ช่วยคำนวณ</span>
            </button>

            <button
              onClick={onNewBookingClick}
              className="flex items-center space-x-2 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-md shadow-blue-600/30 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>จองรถราชการ</span>
            </button>
          </div>

          {/* Right Side: Telegram Alert & Login / Role Switcher */}
          <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">
            {/* Telegram Notification Button */}
            <button
              onClick={onOpenTelegramModal}
              className="relative p-1.5 sm:p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer shrink-0"
              title="การแจ้งเตือน Telegram"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {pendingCount > 0 && (
                <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] sm:text-[10px] font-bold text-white ring-2 ring-slate-900">
                  {pendingCount}
                </span>
              )}
            </button>

            {/* Login / Role Badge Button */}
            <button
              onClick={onOpenLoginModal}
              className="flex items-center gap-1 sm:gap-1.5 bg-slate-800 hover:bg-slate-700 p-1 sm:p-1.5 pl-1.5 sm:pl-2 pr-1.5 sm:pr-2.5 rounded-xl border border-slate-700 transition-all shadow-sm cursor-pointer group shrink-0"
              title={isDemoEnabled ? 'เข้าสู่ระบบ / สลับบัญชีทดสอบ' : 'เข้าสู่ระบบด้วยบัญชีจริง'}
            >
              <span className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-lg text-[10px] sm:text-xs font-bold border ${roleBadges[currentRole].color}`}>
                {roleBadges[currentRole].icon}
                <span className="truncate max-w-[65px] sm:max-w-[120px] lg:max-w-xs">
                  {currentUser?.name
                    ? currentUser.name
                    : roleBadges[currentRole].shortLabel}
                </span>
              </span>

              <span className="text-slate-300 group-hover:text-white text-[10px] sm:text-xs flex items-center gap-1 font-medium bg-slate-900 px-1.5 sm:px-2 py-0.5 rounded-lg border border-slate-700">
                <LogIn className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span className="hidden sm:inline">{isDemoEnabled ? 'สลับสิทธิ์' : 'เข้าสู่ระบบ'}</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
