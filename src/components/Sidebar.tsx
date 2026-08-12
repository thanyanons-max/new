import React from 'react';
import { UserRole, UserProfile } from '../types';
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
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LogIn,
  ShieldAlert,
  User,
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

export interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  pendingApprovalsCount: number;
  maintenanceCount: number;
  currentRole?: UserRole;
  currentUser?: UserProfile | null;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  onOpenLoginModal?: () => void;
}

interface MenuItemDef {
  id: TabType;
  label: string;
  icon: React.ElementType;
  badge?: number;
  badgeColor?: string;
  highlight?: boolean;
  allowedRoles: UserRole[]; // Which roles can see this menu item
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  pendingApprovalsCount,
  maintenanceCount,
  currentRole = 'guest',
  currentUser,
  isCollapsed = false,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile,
  onOpenLoginModal,
}) => {
  // Flat menu items list (No nested accordions or sub-groups)
  const allMenuItems: MenuItemDef[] = [
    {
      id: 'dashboard',
      label: 'Dashboard หน้าแรก',
      icon: LayoutDashboard,
      allowedRoles: ['guest', 'staff', 'officer', 'executive', 'admin'],
    },
    {
      id: 'booking-form',
      label: 'จองรถราชการ',
      icon: CalendarCheck2,
      highlight: true,
      allowedRoles: ['guest', 'staff', 'officer', 'executive', 'admin'],
    },
    {
      id: 'bookings-list',
      label: 'รายการจองของฉัน & ทั้งหมด',
      icon: ClipboardList,
      allowedRoles: ['guest', 'staff', 'officer', 'executive', 'admin'],
    },
    {
      id: 'calendar',
      label: 'ปฏิทินการใช้รถ',
      icon: CalendarDays,
      allowedRoles: ['guest', 'staff', 'officer', 'executive', 'admin'],
    },
    {
      id: 'drivers',
      label: 'พนักงานขับรถ',
      icon: UserCheck,
      allowedRoles: ['guest', 'staff', 'officer', 'executive', 'admin'],
    },
    {
      id: 'documents',
      label: 'เอกสารขอใช้รถ (แบบ 3)',
      icon: FileText,
      allowedRoles: ['staff', 'officer', 'executive', 'admin'],
    },
    {
      id: 'approvals',
      label: 'อนุมัติการจอง',
      icon: CheckSquare,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
      badgeColor: 'bg-amber-500 text-white',
      allowedRoles: ['executive', 'admin'],
    },
    {
      id: 'vehicles',
      label: 'รถราชการ',
      icon: Car,
      allowedRoles: ['officer', 'admin'],
    },
    {
      id: 'maintenance',
      label: 'แจ้งซ่อมรถ',
      icon: Wrench,
      badge: maintenanceCount > 0 ? maintenanceCount : undefined,
      badgeColor: 'bg-rose-500 text-white',
      allowedRoles: ['staff', 'officer', 'executive', 'admin'],
    },
    {
      id: 'fuel-mileage',
      label: 'น้ำมัน / เลขไมล์',
      icon: Fuel,
      allowedRoles: ['staff', 'officer', 'executive', 'admin'],
    },
    {
      id: 'reports',
      label: 'รายงานและสถิติ',
      icon: BarChart3,
      allowedRoles: ['staff', 'officer', 'executive', 'admin'],
    },
    {
      id: 'users',
      label: 'จัดการผู้ใช้งาน',
      icon: Users,
      allowedRoles: ['admin'],
    },
    {
      id: 'telegram',
      label: 'ตั้งค่าการแจ้งเตือน Telegram',
      icon: Send,
      allowedRoles: ['admin'],
    },
    {
      id: 'settings',
      label: 'ตั้งค่าระบบ',
      icon: Settings,
      allowedRoles: ['admin'],
    },
  ];

  // Filter items based on currentRole
  const visibleItems = allMenuItems.filter((item) =>
    (item.allowedRoles as string[]).includes(currentRole as string)
  );

  const handleSelectTab = (tab: TabType) => {
    onTabChange(tab);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const isGuest = currentRole === 'guest';

  // Helper renderer for menu buttons
  const renderNavItems = (collapsed: boolean) => (
    <div className="space-y-1.5 p-2">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        const isAdminOnly = item.allowedRoles.length === 1 && item.allowedRoles[0] === 'admin';

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelectTab(item.id)}
            title={collapsed ? item.label : undefined}
            className={`w-full flex items-center justify-between ${
              collapsed ? 'px-2.5 py-3 justify-center' : 'px-3.5 py-2.5'
            } rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
              isActive
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 font-semibold'
                : item.highlight
                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center space-x-3 truncate">
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive
                    ? 'text-white'
                    : item.highlight
                    ? 'text-blue-600'
                    : 'text-slate-500'
                }`}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </div>

            {!collapsed && (
              <div className="flex items-center space-x-1.5 shrink-0">
                {isAdminOnly && (
                  <span
                    className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'bg-blue-700 text-blue-100'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    <Lock className="w-2.5 h-2.5" />
                    <span>Admin</span>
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
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* 1. MOBILE DRAWER OVERLAY (Prevents page bouncing on phone screens) */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Dark Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />

          {/* Drawer Menu Panel */}
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-50 overflow-y-auto">
            {/* Drawer Header */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Car className="w-5 h-5 text-blue-400" />
                <span className="font-bold text-sm">เมนูหลักระบบ</span>
              </div>
              <button
                onClick={onCloseMobile}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Guest Banner in Drawer */}
            {isGuest && (
              <div className="m-3 p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-blue-900">เข้าใช้งานโหมด บุคคลทั่วไป</p>
                  <p className="text-[11px] text-blue-700">สามารถดูข้อมูลปฏิทินและจองรถได้</p>
                </div>
                {onOpenLoginModal && (
                  <button
                    onClick={() => {
                      if (onCloseMobile) onCloseMobile();
                      onOpenLoginModal();
                    }}
                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow-sm shrink-0 flex items-center gap-1"
                  >
                    <LogIn className="w-3 h-3" />
                    <span>ล็อกอิน</span>
                  </button>
                )}
              </div>
            )}

            {/* Flat Menu Navigation */}
            <div className="flex-1 py-2">{renderNavItems(false)}</div>

            {/* Footer / Login Button */}
            <div className="p-3 border-t border-slate-100 bg-slate-50">
              {isGuest ? (
                <button
                  onClick={() => {
                    if (onCloseMobile) onCloseMobile();
                    if (onOpenLoginModal) onOpenLoginModal();
                  }}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <LogIn className="w-4 h-4 text-blue-400" />
                  <span>เข้าสู่ระบบด้วยบัญชีบุคลากร / Admin</span>
                </button>
              ) : (
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-slate-500" />
                    <span className="font-bold text-slate-800 truncate max-w-[120px]">
                      {currentUser?.name || currentRole}
                    </span>
                  </div>
                  {onOpenLoginModal && (
                    <button
                      onClick={() => {
                        if (onCloseMobile) onCloseMobile();
                        onOpenLoginModal();
                      }}
                      className="text-blue-600 font-bold hover:underline"
                    >
                      สลับสิทธิ์
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. DESKTOP SIDEBAR (Static column for large screens, hidden on mobile) */}
      <aside
        className={`hidden lg:flex ${
          isCollapsed ? 'w-16' : 'w-64'
        } bg-white border-r border-slate-200 shrink-0 shadow-sm flex-col transition-all duration-300 ease-in-out`}
      >
        {/* Top Header with Collapse Toggle */}
        <div className="p-3 border-b border-slate-100 flex items-center justify-between">
          {!isCollapsed && (
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              {isGuest ? 'เมนูบุคคลทั่วไป (Guest)' : 'เมนูหลักระบบ'}
            </span>
          )}

          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer mx-auto"
              title={isCollapsed ? 'กางเมนูข้าง' : 'พับเมนูข้าง'}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4 text-blue-600" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Flat Menu Navigation */}
        <nav className="flex-1 overflow-y-auto">{renderNavItems(isCollapsed)}</nav>

        {/* Guest Mode Prompt or Role Footer */}
        {isGuest && !isCollapsed && (
          <div className="p-3 m-2 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-2">
            <p className="text-[11px] font-bold text-slate-700">เข้าชมในฐานะ บุคคลทั่วไป</p>
            {onOpenLoginModal && (
              <button
                onClick={onOpenLoginModal}
                className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>เข้าสู่ระบบเต็มรูปแบบ</span>
              </button>
            )}
          </div>
        )}
      </aside>
    </>
  );
};
