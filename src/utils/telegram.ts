import { TelegramConfig, TelegramLog } from '../types';
import { loadTelegramLogs, saveTelegramLogs } from './storage';

export const sendTelegramNotification = async (
  config: TelegramConfig,
  messageText: string,
  type: TelegramLog['type'] = 'info'
): Promise<{ success: boolean; log: TelegramLog }> => {
  const newLog: TelegramLog = {
    id: `tg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toLocaleString('th-TH'),
    type,
    message: messageText,
    sentToTelegram: false,
    chatId: config.chatId || 'Simulated Log',
  };

  if (config.enabled && config.botToken && config.chatId) {
    try {
      const url = `https://api.telegram.org/bot${config.botToken}/sendMessage`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: config.chatId,
          text: messageText,
          parse_mode: 'HTML',
        }),
      });

      const resData = await response.json();
      if (resData.ok) {
        newLog.sentToTelegram = true;
      } else {
        newLog.type = 'error';
        newLog.message += ` (Telegram API Error: ${resData.description || 'Unknown'})`;
      }
    } catch (err: any) {
      newLog.type = 'error';
      newLog.message += ` (Network Exception: ${err?.message || 'Failed'})`;
    }
  }

  // Save to local logs for UI feed
  const existingLogs = loadTelegramLogs();
  saveTelegramLogs([newLog, ...existingLogs]);

  return { success: newLog.sentToTelegram, log: newLog };
};

// Message formatters for various events
export const formatNewBookingMsg = (booking: any): string => {
  return `<b>🔔 มีรายการขอใช้รถราชการใหม่</b>
━━━━━━━━━━━━━━━━━━
<b>เลขที่:</b> ${booking.bookingNo}
<b>ผู้ขอ:</b> ${booking.requesterName} (${booking.department})
<b>วันที่เดินทาง:</b> ${booking.departureDate} เวลา ${booking.departureTime} น.
<b>จุดหมาย:</b> ${booking.destination}
<b>ภารกิจ:</b> ${booking.purpose}
<b>จำนวนผู้โดยสาร:</b> ${booking.passengerCount} คน
<b>สถานะ:</b> 🟠 รออนุมัติ`;
};

export const formatApprovalMsg = (booking: any, approverName: string, vehicleName?: string, driverName?: string): string => {
  return `<b>✅ การจองได้รับการอนุมัติเรียบร้อย</b>
━━━━━━━━━━━━━━━━━━
<b>เลขที่:</b> ${booking.bookingNo}
<b>ผู้ขอ:</b> ${booking.requesterName}
<b>ผู้อนุมัติ:</b> ${approverName}
<b>วันที่:</b> ${booking.departureDate} (${booking.departureTime} - ${booking.returnTime} น.)
<b>ปลายทาง:</b> ${booking.destination}
${vehicleName ? `<b>รถ:</b> ${vehicleName}\n` : ''}${driverName ? `<b>พนักงานขับรถ:</b> ${driverName}\n` : ''}<b>สถานะ:</b> 🟢 อนุมัติแล้ว`;
};

export const formatRejectionMsg = (booking: any, reason: string): string => {
  return `<b>❌ รายการขอใช้รถไม่ได้รับการอนุมัติ</b>
━━━━━━━━━━━━━━━━━━
<b>เลขที่:</b> ${booking.bookingNo}
<b>ผู้ขอ:</b> ${booking.requesterName}
<b>ปลายทาง:</b> ${booking.destination}
<b>เหตุผล:</b> ${reason || 'ไม่ระบุ'}
<b>สถานะ:</b> 🔴 ไม่อนุมัติ`;
};

export const formatMaintenanceMsg = (vehicleName: string, issue: string): string => {
  return `<b>🔧 แจ้งเตือนส่งซ่อมยานพาหนะ</b>
━━━━━━━━━━━━━━━━━━
<b>รถ:</b> ${vehicleName}
<b>อาการ/สาเหตุ:</b> ${issue}
<b>สถานะรถ:</b> 🟠 กำลังส่งซ่อม (ระงับการจองชั่วคราว)`;
};
