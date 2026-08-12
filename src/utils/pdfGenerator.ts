import { Booking, SchoolSettings, Vehicle, Driver } from '../types';
import { formatThaiFullDate } from './dateUtils';

export const generateForm3HTML = (
  booking: Booking,
  schoolSettings: SchoolSettings,
  vehicle?: Vehicle,
  driver?: Driver
): string => {
  const createdDateFormatted = formatThaiFullDate(booking.createdAt.split(' ')[0]);
  const depDateFormatted = formatThaiFullDate(booking.departureDate);
  const retDateFormatted = formatThaiFullDate(booking.returnDate);

  return `
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <title>ใบขออนุญาตใช้รถยนต์ส่วนกลาง (แบบ 3) - ${booking.bookingNo}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Prompt:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,300;1,400;1,500;1,600;1,700&display=swap" rel="stylesheet">
  <style>
    @media print {
      body { margin: 0; padding: 15mm; }
      .no-print { display: none; }
    }
    body {
      font-family: 'Prompt', sans-serif;
      font-size: 12pt;
      line-height: 1.6;
      color: #000;
      background-color: #fff;
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
    }
    .header { text-align: center; font-weight: 700; font-size: 16pt; margin-bottom: 15px; }
    .doc-no { text-align: right; font-size: 12pt; margin-bottom: 10px; font-weight: 500; }
    .writing-at { text-align: right; margin-bottom: 5px; font-size: 12pt; }
    .date-row { text-align: right; margin-bottom: 20px; font-size: 12pt; }
    .indent { text-indent: 2.5em; }
    .form-group { margin-bottom: 12px; text-align: justify; font-size: 12pt; }
    .dot-line { border-bottom: 1px dotted #000; display: inline-block; padding: 0 5px; font-weight: 600; }
    .signature-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-top: 30px;
    }
    .signature-box {
      border: 1px solid #999;
      padding: 12px;
      border-radius: 6px;
      font-size: 11pt;
      line-height: 1.5;
    }
    .btn-print {
      font-family: 'Prompt', sans-serif;
      background-color: #1e40af;
      color: white;
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      margin-bottom: 20px;
    }
  </style>
</head>
<body>
  <div class="no-print" style="text-align: right;">
    <button class="btn-print" onclick="window.print()">🖨️ พิมพ์เอกสาร (Print / PDF)</button>
  </div>

  <div class="doc-no">แบบ 3</div>
  <div class="header">ใบขออนุญาตใช้รถยนต์ส่วนกลาง</div>

  <div class="writing-at">เขียนที่ <span class="dot-line">${schoolSettings.schoolName}</span></div>
  <div class="date-row">วันที่ <span class="dot-line">${createdDateFormatted}</span></div>

  <div class="form-group">
    <b>เรียน</b> ${schoolSettings.principalPosition}
  </div>

  <div class="form-group indent">
    ข้าพเจ้า <span class="dot-line">${booking.requesterName}</span> ตำแหน่ง <span class="dot-line">${booking.requesterPosition}</span>
    สังกัด/กลุ่มสาระฯ <span class="dot-line">${booking.department}</span> หมายเลขโทรศัพท์ <span class="dot-line">${booking.requesterPhone}</span>
  </div>

  <div class="form-group indent">
    มีความประสงค์ขออนุญาตใช้รถยนต์ส่วนกลางของโรงเรียน เพื่อเดินทางไปปฏิบัติราชการ ณ
    <span class="dot-line">${booking.destination}</span>
  </div>

  <div class="form-group indent">
    <b>เพื่อวัตถุประสงค์ / ภารกิจ:</b> <span class="dot-line">${booking.purpose}</span>
  </div>

  <div class="form-group indent">
    โดยมีจำนวนผู้เดินทางรวม <span class="dot-line">${booking.passengerCount}</span> คน (รายนามผู้เดินทางแนบท้าย)
    มีสัมภาระเดินทาง: <span class="dot-line">${booking.hasLuggage ? 'มี (' + (booking.luggageDetails || 'สัมภาระทั่วไป') + ')' : 'ไม่มี'}</span>
  </div>

  <div class="form-group indent">
    กำหนดออกเดินทาง วันที่ <span class="dot-line">${depDateFormatted}</span> เวลา <span class="dot-line">${booking.departureTime}</span> น.
    และจะเดินทางกลับถึงโรงเรียน วันที่ <span class="dot-line">${retDateFormatted}</span> เวลา <span class="dot-line">${booking.returnTime}</span> น.
  </div>

  <div style="margin-top: 30px; text-align: right;">
    ลงชื่อ ........................................................... ผู้ขออนุญาต<br>
    (<span class="dot-line">${booking.requesterName}</span>)<br>
    ตำแหน่ง <span class="dot-line">${booking.requesterPosition}</span>
  </div>

  <div class="signature-grid">
    <div class="signature-box">
      <b>1. ความเห็นของเจ้าหน้าที่พัสดุ/ยานพาหนะ</b><br>
      [ ${vehicle ? '✓' : '  '} ] เห็นควรจัดรถยนต์: <span class="dot-line">${vehicle ? vehicle.name + ' (' + vehicle.licensePlate + ')' : '...............................'}</span><br>
      [ ${driver ? '✓' : '  '} ] พนักงานขับรถ: <span class="dot-line">${driver ? driver.name : '...............................'}</span><br>
      <br>
      ลงชื่อ ...........................................................<br>
      (<span class="dot-line">${schoolSettings.vehicleOfficerName}</span>)<br>
      ตำแหน่ง ${schoolSettings.vehicleOfficerPosition}
    </div>

    <div class="signature-box">
      <b>2. คำสั่ง / การอนุมัติ</b><br>
      [ ${booking.status === 'approved' || booking.status === 'completed' ? '✓' : '  '} ] อนุมัติ<br>
      [ ${booking.status === 'rejected' ? '✓' : '  '} ] ไม่อนุมัติ (เหตุผล: ${booking.rejectionReason || '.......................'})<br>
      <br>
      ลงชื่อ ...........................................................<br>
      (<span class="dot-line">${schoolSettings.principalName}</span>)<br>
      ตำแหน่ง ${schoolSettings.principalPosition}
    </div>
  </div>

  <div style="margin-top: 30px; border-top: 2px dashed #666; padding-top: 15px; font-size: 13pt;">
    <b>ใบบันทึกหลังการใช้งาน (สำหรับพนักงานขับรถกรอกหลังเสร็จสิ้นภารกิจ)</b><br>
    - เลขไมล์ก่อนออก: ...................... กม.  | เลขไมล์เมื่อกลับถึง: ...................... กม. (ระยะทางรวม: .................... กม.)<br>
    - เติมน้ำมันเชื้อเพลิง: ...................... ลิตร | จำนวนเงิน: ...................... บาท (เลขที่ใบเสร็จ: ..............................)<br>
    - สภาพรถยนต์และข้อผิดปกติ (ถ้ามี): ....................................................................................................................
  </div>
</body>
</html>
  `;
};

export const openPrintWindow = (htmlContent: string) => {
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  } else {
    alert('กรุณาอนุญาตให้แสดง Pop-up ในเบราว์เซอร์เพื่อดูเอกสารพิมพ์');
  }
};
