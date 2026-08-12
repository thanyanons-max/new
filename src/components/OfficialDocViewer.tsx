import React from 'react';
import { Booking, SchoolSettings, Vehicle, Driver } from '../types';
import { generateForm3HTML, openPrintWindow } from '../utils/pdfGenerator';
import { Printer, Download, FileText, X } from 'lucide-react';

interface OfficialDocViewerProps {
  booking: Booking;
  schoolSettings: SchoolSettings;
  vehicle?: Vehicle;
  driver?: Driver;
  onClose: () => void;
}

export const OfficialDocViewer: React.FC<OfficialDocViewerProps> = ({
  booking,
  schoolSettings,
  vehicle,
  driver,
  onClose,
}) => {
  const htmlContent = generateForm3HTML(booking, schoolSettings, vehicle, driver);

  const handlePrint = () => {
    openPrintWindow(htmlContent);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Top Bar */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <span className="font-bold text-sm">
              📄 ใบขออนุญาตใช้รถยนต์ส่วนกลาง (แบบ 3) - {booking.bookingNo}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow-md transition-all flex items-center space-x-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์เอกสาร / บันทึกเป็น PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Document Preview Iframe / Content */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-100 flex justify-center">
          <iframe
            title="Form 3 Preview"
            srcDoc={htmlContent}
            className="w-full max-w-[800px] h-[750px] bg-white rounded-lg shadow-lg border border-slate-300"
          />
        </div>
      </div>
    </div>
  );
};
