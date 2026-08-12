/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  UserRole,
  UserProfile,
  Vehicle,
  Driver,
  Booking,
  MaintenanceRecord,
  FuelLog,
  SchoolSettings,
  TelegramLog,
} from './types';
import {
  loadVehicles,
  saveVehicles,
  loadDrivers,
  saveDrivers,
  loadBookings,
  saveBookings,
  loadMaintenance,
  saveMaintenance,
  loadFuelLogs,
  saveFuelLogs,
  loadSettings,
  saveSettings,
  loadTelegramLogs,
  saveTelegramLogs,
  loadUsers,
  saveUsers,
  resetAllData,
} from './utils/storage';

import { Navbar } from './components/Navbar';
import { Sidebar, TabType } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { BookingForm } from './components/BookingForm';
import { CalendarView } from './components/CalendarView';
import { BookingList } from './components/BookingList';
import { ApprovalCenter } from './components/ApprovalCenter';
import { VehicleManager } from './components/VehicleManager';
import { DriverManager } from './components/DriverManager';
import { MaintenanceManager } from './components/MaintenanceManager';
import { FuelAndMileage } from './components/FuelAndMileage';
import { OfficialDocViewer } from './components/OfficialDocViewer';
import { Reports } from './components/Reports';
import { UserManager } from './components/UserManager';
import { TelegramSettings } from './components/TelegramSettings';
import { Settings } from './components/Settings';
import { AiAssistantModal } from './components/AiAssistantModal';
import { PostTripModal } from './components/PostTripModal';
import { LoginPage } from './components/LoginPage';

import { Eye, FileText, CheckCircle2, X } from 'lucide-react';

export default function App() {
  // Application Primary State
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [currentRole, setCurrentRole] = useState<UserRole>('guest');
  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile | null>(null);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const [vehicles, setVehicles] = useState<Vehicle[]>(() => loadVehicles());
  const [drivers, setDrivers] = useState<Driver[]>(() => loadDrivers());
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings());
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>(() => loadMaintenance());
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>(() => loadFuelLogs());
  const [settings, setSettings] = useState<SchoolSettings>(() => loadSettings());
  const [telegramLogs, setTelegramLogs] = useState<TelegramLog[]>(() => loadTelegramLogs());
  const [users, setUsers] = useState<UserProfile[]>(() => loadUsers());

  // Modal Controls
  const [selectedBookingForDetail, setSelectedBookingForDetail] = useState<Booking | null>(null);
  const [selectedBookingForPrint, setSelectedBookingForPrint] = useState<Booking | null>(null);
  const [selectedBookingForPostTrip, setSelectedBookingForPostTrip] = useState<Booking | null>(null);
  const [showAiModal, setShowAiModal] = useState<boolean>(false);

  // Sync Persistence to LocalStorage
  useEffect(() => {
    saveVehicles(vehicles);
  }, [vehicles]);

  useEffect(() => {
    saveDrivers(drivers);
  }, [drivers]);

  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  useEffect(() => {
    saveMaintenance(maintenance);
  }, [maintenance]);

  useEffect(() => {
    saveFuelLogs(fuelLogs);
  }, [fuelLogs]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  // Restrict guest users to allowed tabs only
  useEffect(() => {
    if (currentRole === 'guest') {
      const guestAllowed: TabType[] = ['dashboard', 'booking-form', 'bookings-list', 'calendar', 'drivers'];
      if (!guestAllowed.includes(activeTab)) {
        setActiveTab('dashboard');
      }
    }
  }, [currentRole, activeTab]);

  // Derived Counts
  const pendingApprovalsCount = bookings.filter((b) => b.status === 'pending').length;
  const maintenanceCount = maintenance.filter((m) => m.status === 'in_repair').length;

  // Handlers for User Management
  const handleAddUser = (newUser: UserProfile) => {
    setUsers((prev) => [newUser, ...prev]);
  };

  const handleUpdateUser = (updatedUser: UserProfile) => {
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    if (currentUserProfile && currentUserProfile.id === updatedUser.id) {
      setCurrentUserProfile(updatedUser);
      setCurrentRole(updatedUser.role);
    }
  };

  const handleDeleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  // Handlers
  const handleNewBookingSubmit = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
    setActiveTab('bookings-list');
  };

  const handleUpdateBooking = (updated: Booking) => {
    setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
  };

  const handleCancelBooking = (bookingId: string) => {
    if (confirm('คุณต้องการยกเลิกคำขอจองรถราชการนี้ใช่หรือไม่?')) {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
      );
    }
  };

  const handleDeleteBooking = (bookingId: string) => {
    if (confirm('⚠️ ยืนยันการลบข้อมูลคำขอจองรถราชการนี้ออกจากระบบใช่หรือไม่? (สิทธิ์ Admin เท่านั้น)')) {
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
      if (selectedBookingForDetail?.id === bookingId) {
        setSelectedBookingForDetail(null);
      }
    }
  };

  // Vehicles
  const handleAddVehicle = (newV: Vehicle) => {
    setVehicles((prev) => [...prev, newV]);
  };

  const handleUpdateVehicle = (updatedV: Vehicle) => {
    setVehicles((prev) => prev.map((v) => (v.id === updatedV.id ? updatedV : v)));
  };

  const handleDeleteVehicle = (id: string) => {
    if (confirm('ยืนยันลบข้อมูลยานพาหนะนี้?')) {
      setVehicles((prev) => prev.filter((v) => v.id !== id));
    }
  };

  // Drivers
  const handleAddDriver = (newD: Driver) => {
    setDrivers((prev) => [...prev, newD]);
  };

  const handleUpdateDriver = (updatedD: Driver) => {
    setDrivers((prev) => prev.map((d) => (d.id === updatedD.id ? updatedD : d)));
  };

  const handleDeleteDriver = (id: string) => {
    if (confirm('ยืนยันลบข้อมูลคนขับรถ?')) {
      setDrivers((prev) => prev.filter((d) => d.id !== id));
    }
  };

  // Maintenance & Repair
  const handleAddMaintenance = (record: MaintenanceRecord) => {
    setMaintenance((prev) => [record, ...prev]);
  };

  const handleUpdateMaintenance = (record: MaintenanceRecord) => {
    setMaintenance((prev) => prev.map((m) => (m.id === record.id ? record : m)));
  };

  const handleVehicleStatusChange = (vehicleId: string, status: Vehicle['status']) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicleId ? { ...v, status } : v))
    );
  };

  // Post-Trip Logging
  const handleSavePostTripLog = (bookingId: string, postLog: any, newFuelLog?: FuelLog) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          // Update vehicle current mileage
          if (b.vehicleId && postLog.endMileage) {
            setVehicles((vPrev) =>
              vPrev.map((v) =>
                v.id === b.vehicleId ? { ...v, currentMileage: postLog.endMileage } : v
              )
            );
          }
          return {
            ...b,
            status: 'completed',
            postTripLog: postLog,
          };
        }
        return b;
      })
    );

    if (newFuelLog) {
      setFuelLogs((prev) => [newFuelLog, ...prev]);
    }
  };

  // Reset & Backup
  const handleResetData = () => {
    if (confirm('คุณต้องการรีเซ็ตข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้นโรงเรียนใช่หรือไม่?')) {
      resetAllData();
      window.location.reload();
    }
  };

  const handleExportBackup = () => {
    const backupObj = {
      vehicles,
      drivers,
      bookings,
      maintenance,
      fuelLogs,
      settings,
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupObj, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `ข้อมูลจองรถราชการ_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportBackup = (jsonStr: string) => {
    const parsed = JSON.parse(jsonStr);
    if (parsed.vehicles) setVehicles(parsed.vehicles);
    if (parsed.drivers) setDrivers(parsed.drivers);
    if (parsed.bookings) setBookings(parsed.bookings);
    if (parsed.maintenance) setMaintenance(parsed.maintenance);
    if (parsed.fuelLogs) setFuelLogs(parsed.fuelLogs);
    if (parsed.settings) setSettings(parsed.settings);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800 antialiased">
      {/* Top Navbar */}
      <Navbar
        currentRole={currentRole}
        currentUser={currentUserProfile}
        onRoleChange={setCurrentRole}
        onOpenLoginModal={() => setShowLoginModal(true)}
        pendingCount={pendingApprovalsCount}
        schoolSettings={settings}
        onNewBookingClick={() => setActiveTab('booking-form')}
        onOpenTelegramModal={() => setActiveTab('telegram')}
        onOpenAiAssistant={() => setShowAiModal(true)}
        onToggleSidebar={() => {
          // On mobile screens, toggle mobile drawer. On desktop, toggle collapse
          if (window.innerWidth < 1024) {
            setIsMobileMenuOpen((prev) => !prev);
          } else {
            setIsSidebarCollapsed((prev) => !prev);
          }
        }}
      />

      {/* Main Layout Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col lg:flex-row gap-0">
        {/* Responsive Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          pendingApprovalsCount={pendingApprovalsCount}
          maintenanceCount={maintenanceCount}
          currentRole={currentRole}
          currentUser={currentUserProfile}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          onOpenLoginModal={() => setShowLoginModal(true)}
        />

        {/* Content View Container */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <Dashboard
              vehicles={vehicles}
              bookings={bookings}
              drivers={drivers}
              maintenance={maintenance}
              onNewBookingClick={() => setActiveTab('booking-form')}
              onGoToApprovals={() => setActiveTab('approvals')}
              onGoToCalendar={() => setActiveTab('calendar')}
              onSelectBookingForDetail={setSelectedBookingForDetail}
            />
          )}

          {activeTab === 'booking-form' && (
            <BookingForm
              vehicles={vehicles}
              bookings={bookings}
              schoolSettings={settings}
              onSubmitSuccess={handleNewBookingSubmit}
              onCancel={() => setActiveTab('dashboard')}
              onOpenAiAssistant={() => setShowAiModal(true)}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              bookings={bookings}
              vehicles={vehicles}
              onSelectBooking={setSelectedBookingForDetail}
            />
          )}

          {activeTab === 'bookings-list' && (
            <BookingList
              bookings={bookings}
              vehicles={vehicles}
              drivers={drivers}
              currentRole={currentRole}
              onSelectBooking={setSelectedBookingForDetail}
              onOpenPrintForm={setSelectedBookingForPrint}
              onOpenPostTripLog={setSelectedBookingForPostTrip}
              onCancelBooking={handleCancelBooking}
              onDeleteBooking={handleDeleteBooking}
              onUpdateBooking={handleUpdateBooking}
              onNewBookingClick={() => setActiveTab('booking-form')}
            />
          )}

          {activeTab === 'approvals' && (
            <ApprovalCenter
              bookings={bookings}
              vehicles={vehicles}
              drivers={drivers}
              schoolSettings={settings}
              currentRole={currentRole}
              onUpdateBooking={handleUpdateBooking}
              onOpenPrintForm={setSelectedBookingForPrint}
              onOpenLoginModal={() => setShowLoginModal(true)}
            />
          )}

          {activeTab === 'vehicles' && (
            <VehicleManager
              vehicles={vehicles}
              drivers={drivers}
              currentRole={currentRole}
              onAddVehicle={handleAddVehicle}
              onUpdateVehicle={handleUpdateVehicle}
              onDeleteVehicle={handleDeleteVehicle}
              onOpenLoginModal={() => setShowLoginModal(true)}
            />
          )}

          {activeTab === 'drivers' && (
            <DriverManager
              drivers={drivers}
              vehicles={vehicles}
              currentRole={currentRole}
              onAddDriver={handleAddDriver}
              onUpdateDriver={handleUpdateDriver}
              onDeleteDriver={handleDeleteDriver}
              onOpenLoginModal={() => setShowLoginModal(true)}
            />
          )}

          {activeTab === 'maintenance' && (
            <MaintenanceManager
              maintenance={maintenance}
              vehicles={vehicles}
              schoolSettings={settings}
              onAddMaintenance={handleAddMaintenance}
              onUpdateMaintenance={handleUpdateMaintenance}
              onVehicleStatusChange={handleVehicleStatusChange}
            />
          )}

          {activeTab === 'fuel-mileage' && (
            <FuelAndMileage
              fuelLogs={fuelLogs}
              vehicles={vehicles}
              bookings={bookings}
              onAddFuelLog={(newLog) => setFuelLogs((prev) => [newLog, ...prev])}
            />
          )}

          {activeTab === 'documents' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-6 h-6 text-blue-600" />
                <span>📄 เลือกคำขอเพื่อพิมพ์ใบขออนุญาตใช้รถยนต์ส่วนกลาง (แบบ 3)</span>
              </h1>
              <p className="text-xs text-slate-500">
                คลิกเลือกรายการจากตารางด้านล่างเพื่อแสดงตัวอย่างเอกสารราชการและพิมพ์
              </p>

              <div className="space-y-2">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBookingForPrint(b)}
                    className="p-3.5 bg-slate-50 hover:bg-blue-50/60 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer transition-all"
                  >
                    <div>
                      <span className="font-mono font-bold text-xs text-blue-900">{b.bookingNo}</span>
                      <p className="font-bold text-sm text-slate-800">{b.destination}</p>
                      <p className="text-xs text-slate-500">ผู้ขอ: {b.requesterName} ({b.department})</p>
                    </div>

                    <button className="px-3.5 py-1.5 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-sm">
                      แสดงแบบ 3 / พิมพ์
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <Reports
              bookings={bookings}
              vehicles={vehicles}
              drivers={drivers}
              fuelLogs={fuelLogs}
            />
          )}

          {activeTab === 'users' && (
            <UserManager
              users={users}
              currentRole={currentRole}
              currentUserProfile={currentUserProfile}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
              onOpenLoginModal={() => setShowLoginModal(true)}
            />
          )}

          {activeTab === 'telegram' && (
            <TelegramSettings
              config={settings.telegramConfig}
              logs={telegramLogs}
              currentRole={currentRole}
              onSaveConfig={(updatedConfig) =>
                setSettings((prev) => ({ ...prev, telegramConfig: updatedConfig }))
              }
              onClearLogs={() => setTelegramLogs([])}
              onOpenLoginModal={() => setShowLoginModal(true)}
            />
          )}

          {activeTab === 'settings' && (
            <Settings
              settings={settings}
              currentRole={currentRole}
              onSaveSettings={setSettings}
              onResetData={handleResetData}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onOpenLoginModal={() => setShowLoginModal(true)}
            />
          )}
        </main>
      </div>

      {/* Modal 1: Booking Detail Modal */}
      {selectedBookingForDetail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-mono font-extrabold text-blue-900 text-sm bg-blue-50 px-2.5 py-1 rounded-lg">
                {selectedBookingForDetail.bookingNo}
              </span>
              <button
                onClick={() => setSelectedBookingForDetail(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <h3 className="text-base font-bold text-slate-900">
                {selectedBookingForDetail.destination}
              </h3>

              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <b>ผู้ขอ:</b> {selectedBookingForDetail.requesterName}
                </div>
                <div>
                  <b>ฝ่าย:</b> {selectedBookingForDetail.department}
                </div>
                <div>
                  <b>วันที่ออก:</b> {selectedBookingForDetail.departureDate} ({selectedBookingForDetail.departureTime} น.)
                </div>
                <div>
                  <b>เวลากลับ:</b> {selectedBookingForDetail.returnDate} ({selectedBookingForDetail.returnTime} น.)
                </div>
                <div className="col-span-2">
                  <b>วัตถุประสงค์:</b> {selectedBookingForDetail.purpose}
                </div>
                <div className="col-span-2">
                  <b>ผู้โดยสาร:</b> {selectedBookingForDetail.passengerCount} คน ({selectedBookingForDetail.passengerNames})
                </div>
              </div>

              {selectedBookingForDetail.postTripLog && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                  <b className="text-emerald-900">📊 บันทึกหลังเดินทาง:</b>
                  <p>ระยะทางวิ่งจริง: {selectedBookingForDetail.postTripLog.distanceKm} กม.</p>
                  <p>ค่าน้ำมัน: {selectedBookingForDetail.postTripLog.fuelCostBaht} บาท (เติม {selectedBookingForDetail.postTripLog.fuelAddedLiters} ลิตร)</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => {
                  setSelectedBookingForPrint(selectedBookingForDetail);
                  setSelectedBookingForDetail(null);
                }}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md"
              >
                พิมพ์ใบขออนุญาต (แบบ 3)
              </button>
              <button
                onClick={() => setSelectedBookingForDetail(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Official Form 3 Viewer */}
      {selectedBookingForPrint && (
        <OfficialDocViewer
          booking={selectedBookingForPrint}
          schoolSettings={settings}
          vehicle={vehicles.find((v) => v.id === selectedBookingForPrint.vehicleId)}
          driver={drivers.find((d) => d.id === selectedBookingForPrint.driverId)}
          onClose={() => setSelectedBookingForPrint(null)}
        />
      )}

      {/* Modal 3: Post-Trip Logging Modal */}
      {selectedBookingForPostTrip && (
        <PostTripModal
          booking={selectedBookingForPostTrip}
          vehicle={vehicles.find((v) => v.id === selectedBookingForPostTrip.vehicleId)}
          currentRole={currentRole}
          onClose={() => setSelectedBookingForPostTrip(null)}
          onSavePostTripLog={handleSavePostTripLog}
        />
      )}

      {/* Modal 4: Gemini AI Assistant */}
      {showAiModal && (
        <AiAssistantModal onClose={() => setShowAiModal(false)} />
      )}

      {/* Modal 5: Authentication & Role Switcher */}
      {showLoginModal && (
        <LoginPage
          currentRole={currentRole}
          users={users}
          enableDemoModeSwitching={settings.enableDemoModeSwitching !== false}
          isModal={true}
          onClose={() => setShowLoginModal(false)}
          onLoginSuccess={(newRole, userProfile) => {
            setCurrentRole(newRole);
            if (userProfile) setCurrentUserProfile(userProfile);
            setShowLoginModal(false);
          }}
        />
      )}
    </div>
  );
}
