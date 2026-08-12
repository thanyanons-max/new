import React, { useState } from 'react';
import { TelegramConfig, TelegramLog, UserRole } from '../types';
import { sendTelegramNotification } from '../utils/telegram';
import { Send, CheckCircle2, AlertCircle, RefreshCw, MessageSquare, ShieldCheck, Key, Lock, LogIn, ShieldAlert } from 'lucide-react';

interface TelegramSettingsProps {
  config: TelegramConfig;
  logs: TelegramLog[];
  currentRole: UserRole;
  onSaveConfig: (updated: TelegramConfig) => void;
  onClearLogs: () => void;
  onOpenLoginModal?: () => void;
}

export const TelegramSettings: React.FC<TelegramSettingsProps> = ({
  config,
  logs,
  currentRole,
  onSaveConfig,
  onClearLogs,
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
            ไม่มีสิทธิ์กำหนดการเชื่อมต่อ Telegram Bot
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
            การปรับแต่ง Bot Token และ Chat ID สำหรับส่งการแจ้งเตือนทางกลุ่ม Line / Telegram ของโรงเรียน
            สิทธิ์การกำหนดค่าสงวนไว้สำหรับผู้ดูแลระบบ (Admin) เท่านั้น
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs text-slate-600 space-y-1">
          <p className="font-bold text-slate-800">💡 วิธีทดสอบตั้งค่า Telegram:</p>
          <p>• ท่านสามารถสลับเข้าสู่ระบบในฐานะ <b>"ผู้ดูแลระบบ (admin)"</b> เพื่อทดสอบส่งข้อความแจ้งเตือนเข้า Telegram</p>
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

  const [form, setForm] = useState<TelegramConfig>(config);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(form);
    setTestResult('บันทึกการตั้งค่าการแจ้งเตือน Telegram เรียบร้อยแล้ว');
  };

  const handleSendTestMessage = async () => {
    setTesting(true);
    setTestResult(null);

    const testMsg = `<b>🔔 ทดสอบระบบแจ้งเตือน Telegram โรงเรียน</b>
━━━━━━━━━━━━━━━━━━
<b>ระบบ:</b> ระบบจองยานพาหนะไปราชการ
<b>เวลาทดสอบ:</b> ${new Date().toLocaleString('th-TH')}
<b>สถานะ:</b> บอททำงานปรกติ ✅`;

    const result = await sendTelegramNotification(form, testMsg, 'info');

    if (result.success) {
      setTestResult('ส่งข้อความทดสอบไปยัง Telegram Chat ID สำเร็จแล้ว!');
    } else {
      setTestResult('บันทึก Log การแจ้งเตือนแล้ว (หากยังไม่ระบุ Bot Token / Chat ID ข้อความจะบันทึกในจำลองระบบ)');
    }
    setTesting(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
            <Send className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              🔔 ตั้งค่าการแจ้งเตือน Telegram Bot
            </h1>
            <p className="text-xs text-slate-500">
              เชื่อมต่อ Telegram Bot เพื่อรับการแจ้งเตือนอัตโนมัติเมื่อมีการจอง อนุมัติ หรือส่งซ่อมรถ
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Settings Form */}
        <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <h2 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-2 flex items-center gap-2">
            <Key className="w-4 h-4 text-blue-600" />
            <span>ตั้งค่า Telegram API Credentials</span>
          </h2>

          <div className="space-y-4 text-xs">
            <label className="flex items-center space-x-2 font-bold text-slate-800 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-200">
              <input
                type="checkbox"
                name="enabled"
                checked={form.enabled}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 rounded border-slate-300"
              />
              <span>เปิดใช้งานระบบส่งการแจ้งเตือน Telegram</span>
            </label>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Telegram Bot Token</label>
              <input
                type="text"
                name="botToken"
                value={form.botToken}
                onChange={handleChange}
                placeholder="เช่น 123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                สร้างบอทและรับ Token ได้ฟรีผ่าน @BotFather ในแอปพลิเคชัน Telegram
              </p>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Telegram Chat ID / Group ID</label>
              <input
                type="text"
                name="chatId"
                value={form.chatId}
                onChange={handleChange}
                placeholder="เช่น -1001234567890 หรือ 987654321"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                ใส่ Chat ID ของคุณ หรือ ID ของกลุ่มโรงเรียน
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="font-bold text-slate-800 mb-1">เงื่อนไขที่ต้องการให้แจ้งเตือน:</p>
              <label className="flex items-center space-x-2 text-slate-700">
                <input
                  type="checkbox"
                  name="notifyOnNew"
                  checked={form.notifyOnNew}
                  onChange={handleChange}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>เมื่อมีการยื่นขอใช้รถใหม่</span>
              </label>

              <label className="flex items-center space-x-2 text-slate-700">
                <input
                  type="checkbox"
                  name="notifyOnApprove"
                  checked={form.notifyOnApprove}
                  onChange={handleChange}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>เมื่อการจองได้รับการอนุมัติ / ไม่อนุมัติ</span>
              </label>

              <label className="flex items-center space-x-2 text-slate-700">
                <input
                  type="checkbox"
                  name="notifyOnMaintenance"
                  checked={form.notifyOnMaintenance}
                  onChange={handleChange}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>เมื่อมีรายการแจ้งส่งซ่อมยานพาหนะ</span>
              </label>
            </div>
          </div>

          {testResult && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{testResult}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleSendTestMessage}
              disabled={testing}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              {testing ? 'กำลังส่ง...' : '📲 ทดสอบส่งข้อความ'}
            </button>

            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
            >
              บันทึกการตั้งค่า
            </button>
          </div>
        </form>

        {/* Live Notification Feed Simulator Log */}
        <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-sm text-white">
                  📲 ประวัติการส่งการแจ้งเตือน (Live Feed Log)
                </h3>
              </div>

              <button
                onClick={onClearLogs}
                className="text-xs text-slate-400 hover:text-white"
              >
                ล้างประวัติ
              </button>
            </div>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {logs.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-10">
                  ยังไม่มีรายการแจ้งเตือนเกิดขึ้น ลองจองรถหรือกดส่งข้อความทดสอบ
                </p>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 bg-slate-800/90 rounded-xl border border-slate-700/80 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>⏱️ {log.timestamp}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold ${
                          log.sentToTelegram
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-blue-500/20 text-blue-300'
                        }`}
                      >
                        {log.sentToTelegram ? 'ส่งตรงผ่าน API' : 'บันทึกในจำลองระบบ'}
                      </span>
                    </div>

                    <div
                      className="text-slate-200 text-xs leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: log.message.replace(/\n/g, '<br/>') }}
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
