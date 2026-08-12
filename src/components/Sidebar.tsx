import React from 'react';
import { UserRole } from '../types';
import {
  LayoutDashboard,
  CalendarCheck2,
  CalendarDays,
  ClipboardList,
  CheckSquare,
  Car,
  UserCheck,
  Wrench,
  Fuel,
  FileText,
  BarChart3,
  Users,
  Send,
  Settings,
  Lock,
} from 'lucide-react';

export type TabType =
  | 'dashboard'
  | 'booking-form'
  | 'calendar'
  | 'bookings-list'
  | 'approvals'
  | 'vehicles'
  | 'drivers'
  | 'maintenance'
  | 'fuel-mileage'
  | 'documents'
  | 'reports'
  | 'users'
  | 'telegram'
  | 'settings';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  pendingApprovalsCount: number;
  maintenanceCount: number;
  currentRole?: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  pendingApprovalsCount,
  maintenanceCount,
  currentRole = 'staff',
}) => {
  const isExecutiveOrAdmin = currentRole === 'admin' || currentRole === 'executive';
  const isAdmin = currentRole === 'admin';

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard หน้าแรก', icon: LayoutDashboard },
    { id: 'booking-form', label: 'จองรถราชการ', icon: CalendarCheck2, highlight: true },
    { id: 'calendar', label: 'ปฏิทินการใช้รถ', icon: CalendarDays },
    { id: 'bookings-list', label: 'รายการจองของฉัน & ทั้งหมด', icon: ClipboardList },
    {
      id: 'approvals',
      label: 'อนุมัติการจอง',
      icon: CheckSquare,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
      badgeColor: 'bg-amber-500 text-white',
      restrictedTag: 'ผอ./Admin',
      isRestricted: !isExecutiveOrAdmin,
    },
    { id: 'vehicles', label: 'รถราชการ', icon: Car, restrictedTag: 'Admin', isRestricted: !isAdmin },
    { id: 'drivers', label: 'พนักงานขับรถ', icon: UserCheck },
    {
      id: 'maintenance',
      label: 'แจ้งซ่อมรถ',
      icon: Wrench,
      badge: maintenanceCount > 0 ? maintenanceCount : undefined,
      badgeColor: 'bg-rose-500 text-white',
    },
    { id: 'fuel-mileage', label: 'น้ำมัน / เลขไมล์', icon: Fuel },
    { id: 'documents', label: 'เอกสารขอใช้รถ (แบบ 3)', icon: FileText },
    { id: 'reports', label: 'รายงานและสถิติ', icon: BarChart3 },
    {
      id: 'users',
      label: 'จัดการผู้ใช้งาน',
      icon: Users,
      restrictedTag: 'Admin',
      isRestricted: !isAdmin,
    },
    {
      id: 'telegram',
      label: 'ตั้งค่าการแจ้งเตือน Telegram',
      icon: Send,
      restrictedTag: 'Admin',
      isRestricted: !isAdmin,
    },
    {
      id: 'settings',
      label: 'ตั้งค่าระบบ',
      icon: Settings,
      restrictedTag: 'Admin',
      isRestricted: !isAdmin,
    },
  ];

  return (
    <aside className="w-full lg:w-64 bg-white border-r border-slate-200 shrink-0 shadow-sm flex flex-col">
      <div className="p-4 border-b border-slate-100 hidden lg:block">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          เมนูหลักระบบ
        </p>
      </div>

      <nav className="p-2 space-y-1 overflow-y-auto max-h-[calc(100vh-5rem)]">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id as TabType)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 font-semibold'
                  : item.highlight
                  ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center space-x-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : item.highlight ? 'text-blue-600' : 'text-slate-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              <div className="flex items-center space-x-1 shrink-0">
                {item.isRestricted && (
                  <span
                    className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      isActive ? 'bg-blue-700 text-blue-100' : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                    title={`สิทธิ์การใช้งาน: ${item.restrictedTag}`}
                  >
                    <Lock className="w-2.5 h-2.5" />
                    <span>{item.restrictedTag}</span>
                  </span>
                )}

                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                      isActive ? 'bg-white text-blue-800' : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
