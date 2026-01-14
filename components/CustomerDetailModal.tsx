
import React, { useState } from 'react';
import { Customer, CollectionStatus } from '../types.ts';

interface CustomerDetailModalProps {
  customer: Customer | null;
  onClose: () => void;
  onUpdateField?: (id: string, field: keyof Customer, value: any) => void;
  messageTemplate?: string;
}

const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({ customer, onClose, onUpdateField, messageTemplate }) => {
  const [localNotes, setLocalNotes] = useState(customer?.orderNotes || '');
  const [isUpdating, setIsUpdating] = useState(false);

  if (!customer) return null;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  };

  const handleSaveNotes = () => {
    if (onUpdateField) {
      setIsUpdating(true);
      onUpdateField(customer.id, 'orderNotes', localNotes);
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const generateWhatsAppLink = () => {
    if (!messageTemplate) return '#';
    let msg = messageTemplate
      .replace(/{customerName}/g, customer.name)
      .replace(/{amount}/g, formatCurrency(customer.amount))
      .replace(/{product}/g, customer.product)
      .replace(/{collectorName}/g, customer.collectorName)
      .replace(/{settlementAmount}/g, formatCurrency(customer.settlementAmount || 0))
      .replace(/{debtAge}/g, customer.debtAge)
      .replace(/{freezeDate}/g, customer.freezeDate);

    return `https://wa.me/${customer.mobile}?text=${encodeURIComponent(msg)}`;
  };

  const DetailItem = ({ label, value, highlight = false }: { label: string, value: string | number, highlight?: boolean }) => (
    <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
      <p className="text-[9px] font-bold text-slate-400 uppercase mb-0.5">{label}</p>
      <p className={`text-xs font-black ${highlight ? 'text-green-600' : 'text-slate-800'}`}>{value || '-'}</p>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" dir="rtl">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 max-h-[90vh] flex flex-col text-center">
        
        {/* Header - Compact */}
        <div className="p-4 bg-slate-900 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3 text-right">
            <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-xl shadow-lg shrink-0">👤</div>
            <div className="text-right">
              <h2 className="text-lg font-black">{customer.name}</h2>
              <div className="flex gap-4 text-[9px] font-bold text-slate-400">
                <span>{customer.accountNumber}</span>
                <span className="text-green-400">{formatCurrency(customer.amount)} ريال</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-2xl font-light"
          >
            &times;
          </button>
        </div>

        {/* Content - Compact Scroll */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          
          {/* Quick Actions - Row */}
          <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between">
            <div className="text-right">
              <h4 className="text-[10px] font-black text-blue-900 uppercase">التواصل المباشر</h4>
            </div>
            <div className="flex gap-2">
              <a 
                href={`tel:${customer.mobile}`}
                className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-all shadow-sm"
              >
                اتصال
              </a>
              <a 
                href={generateWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-all shadow-sm"
              >
                واتساب
              </a>
            </div>
          </div>

          {/* Grid Sections - Smaller gaps */}
          <div className="space-y-4">
            <section>
              <h3 className="text-[10px] font-black text-slate-800 mb-2 border-r-4 border-green-600 pr-2">البيانات المالية</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <DetailItem label="المديونية" value={formatCurrency(customer.amount)} highlight />
                <DetailItem label="الخصم" value={`${customer.discountRate}%`} />
                <DetailItem label="التسوية" value={formatCurrency(customer.settlementAmount)} highlight />
                <DetailItem label="المنتج" value={customer.product} />
                <DetailItem label="عمر الدين" value={customer.debtAge} />
                <DetailItem label="الأكشن" value={customer.status} />
              </div>
            </section>

            <section>
              <h3 className="text-[10px] font-black text-slate-800 mb-2 border-r-4 border-blue-600 pr-2">الوضع القانوني</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <DetailItem label="رقم القضية" value={customer.caseNumber} />
                <DetailItem label="المرجع التنفيذي" value={customer.executiveReferenceNumber} />
                <DetailItem label="المحكمة" value={customer.courtName} />
                <DetailItem label="رقم الطلب في سِـيبُـل" value={customer.sabilOrderNumber} />
                <DetailItem label="تاريخ التجميد" value={customer.freezeDate} />
                <DetailItem label="رواتب" value={customer.salaryClient} />
              </div>
            </section>
          </div>

          {/* Notes - Compact */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex justify-between items-center mb-2">
               <h3 className="text-[10px] font-black text-slate-800 border-r-4 border-slate-600 pr-2 uppercase">الملاحظات</h3>
               <button 
                onClick={handleSaveNotes}
                disabled={isUpdating}
                className="text-[9px] font-black px-3 py-1 bg-slate-900 text-white rounded hover:bg-slate-800 disabled:opacity-50 transition-all"
               >
                 {isUpdating ? 'حفظ...' : 'تحديث'}
               </button>
            </div>
            <textarea 
              value={localNotes}
              onChange={(e) => setLocalNotes(e.target.value)}
              className="w-full h-16 bg-white p-2 text-xs text-slate-700 rounded-lg border border-slate-200 outline-none transition-all resize-none text-center"
              placeholder="اكتب ملاحظاتك هنا..."
            />
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="p-3 border-t border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
          <div className="flex gap-3">
             <div className="flex flex-col text-right">
               <span className="text-[8px] font-bold text-slate-400">إسم المحصل</span>
               <span className="text-[10px] font-black text-slate-800">{customer.collectorName}</span>
             </div>
          </div>
          <button 
            onClick={onClose}
            className="px-6 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-all"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailModal;
