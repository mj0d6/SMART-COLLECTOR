
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Customer, CollectionStatus } from '../types.ts';
import CustomerDetailModal from './CustomerDetailModal.tsx';

interface CustomerTableProps {
  customers: Customer[];
  onUpdateField: (id: string, field: keyof Customer, value: any) => void;
  messageTemplate: string;
}

const ROW_HEIGHT = 48; // زيادة الارتفاع قليلاً للموبايل
const VISIBLE_ROWS = 30; 

const CustomerTable: React.FC<CustomerTableProps> = ({ customers, onUpdateField, messageTemplate }) => {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [filters, setFilters] = useState<Partial<Record<keyof Customer, string>>>({});
  const [scrollTop, setScrollTop] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollTimeout = useRef<number | null>(null);

  const handleFilterChange = (field: keyof Customer, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    if (containerRef.current) containerRef.current.scrollTop = 0;
  };

  const filteredData = useMemo(() => {
    return customers.filter(c => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        const fieldKey = key as keyof Customer;
        const fieldValue = String(c[fieldKey] || '').toLowerCase();
        return fieldValue.includes((value as string).toLowerCase());
      });
    });
  }, [customers, filters]);

  const totalHeight = filteredData.length * ROW_HEIGHT;
  const startIndex = Math.floor(scrollTop / ROW_HEIGHT);
  const endIndex = Math.min(filteredData.length, startIndex + VISIBLE_ROWS);
  const visibleData = filteredData.slice(startIndex, endIndex);
  const offsetY = startIndex * ROW_HEIGHT;

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
    
    // إظهار مؤشر التمرير عند الحركة
    setIsScrolling(true);
    if (scrollTimeout.current) window.clearTimeout(scrollTimeout.current);
    scrollTimeout.current = window.setTimeout(() => setIsScrolling(false), 1000);
  };

  const getStatusColor = (s: CollectionStatus) => {
    switch(s) {
      case CollectionStatus.SETTLED: return 'bg-teal-600 text-white shadow-sm';
      case CollectionStatus.PROMISED: return 'bg-amber-400 text-slate-900 shadow-sm';
      case CollectionStatus.WRONG_DATA: return 'bg-rose-600 text-white shadow-sm';
      case CollectionStatus.CALLBACK: return 'bg-sky-500 text-white shadow-sm';
      case CollectionStatus.DECEASED: return 'bg-slate-900 text-white shadow-sm';
      default: return 'bg-slate-100 text-slate-500';
    }
  };

  const Badge = ({ text, color = 'slate' }: { text: string, color?: string }) => (
    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase inline-block shadow-sm ${
      color === 'green' ? 'bg-teal-100 text-teal-700 border border-teal-200' :
      color === 'blue' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
      color === 'rose' ? 'bg-rose-100 text-rose-700 border border-rose-200' :
      'bg-slate-100 text-slate-600 border border-slate-200'
    }`}>
      {text}
    </span>
  );

  const FilterInput = ({ field, placeholder }: { field: keyof Customer, placeholder: string }) => (
    <div className="relative w-full px-1">
      <input 
        type="text"
        placeholder={placeholder}
        value={filters[field] || ''}
        onChange={e => handleFilterChange(field, e.target.value)}
        className="w-full bg-slate-800/50 text-white border border-white/10 rounded-lg px-2 py-1.5 text-[10px] outline-none focus:ring-2 focus:ring-teal-500/50 placeholder:text-slate-500 text-center transition-all hover:bg-slate-800"
      />
      {filters[field] && (
        <button 
          onClick={() => handleFilterChange(field, '')}
          className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
        >
          ×
        </button>
      )}
    </div>
  );

  const FilterSelect = ({ field, options }: { field: keyof Customer, options: string[] }) => (
    <div className="px-1">
      <select 
        value={filters[field] || ''}
        onChange={e => handleFilterChange(field, e.target.value)}
        className="w-full bg-slate-800/50 text-white border border-white/10 rounded-lg px-2 py-1.5 text-[10px] outline-none focus:ring-2 focus:ring-teal-500/50 text-center cursor-pointer appearance-none transition-all hover:bg-slate-800"
      >
        <option value="">الكل</option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden relative border-r border-slate-200">
      {/* Scroll Hint for Mobile */}
      <div className={`absolute bottom-20 left-1/2 -translate-x-1/2 z-[60] bg-teal-600 text-white px-4 py-2 rounded-full text-[10px] font-black shadow-2xl transition-opacity duration-300 pointer-events-none md:hidden flex items-center gap-2 ${isScrolling ? 'opacity-0' : 'opacity-90'}`}>
        <span>↔ اسحب لليمين واليسار لرؤية المزيد</span>
      </div>

      <div 
        ref={containerRef}
        onScroll={onScroll}
        className="flex-1 overflow-auto custom-scrollbar relative" 
        dir="ltr"
      >
        <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
          <table className="w-full text-[10px] text-center border-separate border-spacing-0 min-w-[3200px] md:min-w-[4600px] table-fixed">
            <thead className="sticky top-0 z-50">
              <tr className="bg-slate-950 text-white font-black uppercase whitespace-nowrap">
                <th style={{ width: '200px' }} className="md:w-[240px] px-4 py-4 sticky left-0 z-50 bg-slate-950 border-b border-r border-white/10 shadow-[4px_0_15px_rgba(0,0,0,0.5)]">الاسم الكامل</th>
                <th style={{ width: '140px' }} className="px-2 py-4 border-b border-r border-white/10">رقم الحساب</th>
                <th style={{ width: '120px' }} className="px-2 py-4 border-b border-r border-white/10">المديونية</th>
                <th style={{ width: '100px' }} className="px-2 py-4 border-b border-r border-white/10">التثبيت</th>
                <th style={{ width: '120px' }} className="px-2 py-4 border-b border-r border-white/10 text-teal-400">الإجراء</th>
                <th style={{ width: '140px' }} className="px-2 py-4 border-b border-r border-white/10">الهوية الوطنية</th>
                <th style={{ width: '140px' }} className="px-2 py-4 border-b border-r border-white/10">الجوال</th>
                <th style={{ width: '100px' }} className="px-2 py-4 border-b border-r border-white/10">تواصل</th>
                <th style={{ width: '180px' }} className="px-2 py-4 border-b border-r border-white/10">المحصل</th>
                <th style={{ width: '180px' }} className="px-2 py-4 border-b border-r border-white/10">المشرف</th>
                <th style={{ width: '80px' }} className="px-2 py-4 border-b border-r border-white/10">المنتج</th>
                <th style={{ width: '100px' }} className="px-2 py-4 border-b border-r border-white/10">عمر الدين</th>
                <th style={{ width: '100px' }} className="px-2 py-4 border-b border-r border-white/10">تقييم الأعمال</th>
                <th style={{ width: '120px' }} className="px-2 py-4 border-b border-r border-white/10">تاريخ التجميد</th>
                <th style={{ width: '100px' }} className="px-2 py-4 border-b border-r border-white/10">فوق 60</th>
                <th style={{ width: '80px' }} className="px-2 py-4 border-b border-r border-white/10">رواتب</th>
                <th style={{ width: '80px' }} className="px-2 py-4 border-b border-r border-white/10 text-rose-400">متوفي</th>
                <th style={{ width: '100px' }} className="px-2 py-4 border-b border-r border-white/10">سند مؤرشف</th>
                <th style={{ width: '140px' }} className="px-2 py-4 border-b border-r border-white/10">رقم القضية</th>
                <th style={{ width: '140px' }} className="px-2 py-4 border-b border-r border-white/10">المرجع</th>
                <th style={{ width: '200px' }} className="px-2 py-4 border-b border-r border-white/10">المحكمة المختصة</th>
                <th style={{ width: '160px' }} className="px-2 py-4 border-b border-r border-white/10">رقم سِيبُل</th>
                <th style={{ width: '280px' }} className="px-2 py-4 border-b border-r border-white/10">الملاحظات التنفيذية</th>
                <th style={{ width: '80px' }} className="px-2 py-4 border-b border-r border-white/10">الخصم</th>
                <th style={{ width: '140px' }} className="px-2 py-4 border-b border-r border-white/10 text-teal-400">التسوية</th>
                <th style={{ width: '140px' }} className="px-2 py-4 border-b bg-slate-900 text-yellow-400">السداد الفعلي</th>
              </tr>
              <tr className="bg-slate-900 shadow-xl">
                <th className="px-2 py-2 sticky left-0 z-50 bg-slate-900 border-b border-r border-white/5 shadow-[4px_0_15px_rgba(0,0,0,0.5)]">
                  <FilterInput field="name" placeholder="بحث بالاسم..." />
                </th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="accountNumber" placeholder="حساب..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="amount" placeholder="مبلغ..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterSelect field="fixation" options={['KEEP', 'Rotation 1', 'Rotation 2', 'Rotation 3', 'NEW']} /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterSelect field="status" options={Object.values(CollectionStatus)} /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="idNumber" placeholder="هوية..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="mobile" placeholder="جوال..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="collectorName" placeholder="محصل..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="supervisorName" placeholder="مشرف..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterSelect field="product" options={['PF', 'AL', 'CC']} /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="debtAge" placeholder="..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterSelect field="businessEvaluation" options={['Yes', 'No']} /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="freezeDate" placeholder="..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterSelect field="ageOver60" options={['Yes', 'No']} /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterSelect field="salaryClient" options={['Yes', 'No']} /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterSelect field="isDeceased" options={['Yes', 'No']} /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterSelect field="unarchivedBond" options={['Yes', 'No']} /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="caseNumber" placeholder="..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="executiveReferenceNumber" placeholder="..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="courtName" placeholder="..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="sabilOrderNumber" placeholder="..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="orderNotes" placeholder="..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="discountRate" placeholder="..." /></th>
                <th className="px-1 py-2 border-b border-r border-white/5"><FilterInput field="settlementAmount" placeholder="..." /></th>
                <th className="px-1 py-2 border-b border-white/5"><FilterInput field="paymentAmount" placeholder="..." /></th>
              </tr>
            </thead>
            <tbody style={{ transform: `translateY(${offsetY}px)` }}>
              {visibleData.map((c, idx) => (
                <tr key={c.id} onClick={() => setSelectedCustomer(c)} style={{ height: `${ROW_HEIGHT}px` }} className={`transition-all cursor-pointer group border-b border-slate-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'} hover:bg-teal-50/50`}>
                  <td className={`px-4 py-0 sticky left-0 z-30 font-bold text-center border-r border-slate-100 shadow-[4px_0_15px_rgba(0,0,0,0.05)] truncate ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} group-hover:bg-teal-50 transition-colors`} dir="rtl">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-teal-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <span className="truncate">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-2 py-0 font-black text-slate-700 border-r border-slate-100">{c.accountNumber}</td>
                  <td className="px-2 py-0 font-bold text-slate-900 border-r border-slate-100">{c.amount.toLocaleString()}</td>
                  <td className="px-2 py-0 border-r border-slate-100 text-blue-600 font-bold">{c.fixation}</td>
                  <td className="px-2 py-0 border-r border-slate-100">
                    <div className={`rounded-full px-3 py-1 text-[9px] font-black uppercase truncate mx-auto border border-black/5 ${getStatusColor(c.status)}`}>
                      {c.status}
                    </div>
                  </td>
                  <td className="px-2 py-0 text-slate-600 font-mono border-r border-slate-100 bg-slate-100/10">{c.idNumber || '-'}</td>
                  <td className="px-2 py-0 text-slate-600 font-mono border-r border-slate-100">{c.mobile}</td>
                  <td className="px-2 py-0 border-r border-slate-100">
                    <button onClick={(e) => { e.stopPropagation(); window.open(`https://wa.me/${c.mobile}`, '_blank'); }} className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-full px-3 py-1 text-[9px] font-black uppercase shadow-sm transition-colors">
                      WA 🟢
                    </button>
                  </td>
                  <td className="px-2 py-0 text-slate-600 font-bold border-r border-slate-100 truncate" dir="rtl">{c.collectorName}</td>
                  <td className="px-2 py-0 text-slate-500 border-r border-slate-100 truncate" dir="rtl">{c.supervisorName}</td>
                  <td className="px-2 py-0 font-black text-blue-600 border-r border-slate-100">{c.product}</td>
                  <td className="px-2 py-0 text-slate-400 border-r border-slate-100">{c.debtAge}</td>
                  <td className="px-2 py-0 border-r border-slate-100"><Badge text={c.businessEvaluation} color={c.businessEvaluation === 'Yes' ? 'green' : 'slate'} /></td>
                  <td className="px-2 py-0 text-slate-400 border-r border-slate-100">{c.freezeDate}</td>
                  <td className="px-2 py-0 border-r border-slate-100"><Badge text={c.ageOver60} color={c.ageOver60 === 'Yes' ? 'rose' : 'slate'} /></td>
                  <td className="px-2 py-0 border-r border-slate-100"><Badge text={c.salaryClient} color={c.salaryClient === 'Yes' ? 'blue' : 'slate'} /></td>
                  <td className="px-2 py-0 border-r border-slate-100"><Badge text={c.isDeceased} color={c.isDeceased === 'Yes' ? 'rose' : 'slate'} /></td>
                  <td className="px-2 py-0 border-r border-slate-100"><Badge text={c.unarchivedBond} color={c.unarchivedBond === 'Yes' ? 'rose' : 'slate'} /></td>
                  <td className="px-2 py-0 text-slate-400 border-r border-slate-100 font-mono">{c.caseNumber}</td>
                  <td className="px-2 py-0 text-slate-400 border-r border-slate-100 font-mono">{c.executiveReferenceNumber}</td>
                  <td className="px-2 py-0 text-slate-500 truncate border-r border-slate-100" dir="rtl">{c.courtName}</td>
                  <td className="px-2 py-0 text-slate-400 border-r border-slate-100">{c.sabilOrderNumber}</td>
                  <td className="px-2 py-0 text-slate-400 truncate border-r border-slate-100" dir="rtl">{c.orderNotes || '-'}</td>
                  <td className="px-2 py-0 font-black text-rose-600 border-r border-slate-100">{c.discountRate}%</td>
                  <td className="px-2 py-0 font-black text-teal-700 border-r border-slate-100">{c.settlementAmount.toLocaleString()}</td>
                  <td className="px-2 py-0 bg-yellow-50/20"><input type="number" value={c.paymentAmount} onClick={e => e.stopPropagation()} onChange={e => onUpdateField(c.id, 'paymentAmount', parseFloat(e.target.value) || 0)} className="w-full bg-transparent border-none outline-none text-center font-black text-slate-900 text-[10px] focus:bg-yellow-100 rounded transition-colors" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="shrink-0 p-4 bg-slate-950 border-t border-white/10 flex items-center justify-between px-4 md:px-8 sticky bottom-0 z-50 text-white shadow-[0_-10px_30px_rgba(0,0,0,0.3)]">
        <div className="flex items-center gap-4 md:gap-6">
           <div className="flex items-center gap-2 md:gap-3">
              <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${Object.values(filters).some(v => v) ? 'bg-amber-400' : 'bg-teal-500'}`}></span>
              <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-300">محفظة الأفراد النشطة</span>
           </div>
           <div className="h-5 w-px bg-white/10 hidden md:block"></div>
           <span className="text-[9px] md:text-[10px] font-bold text-slate-400">السجلات المفلترة: <span className="text-teal-400 font-black">{filteredData.length.toLocaleString()}</span></span>
        </div>
        <div className="flex items-center gap-3 md:gap-6">
          <div className="hidden sm:flex bg-white/5 px-3 md:px-5 py-1.5 md:py-2 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black border border-white/5 items-center gap-3">
            SC VIRTUAL ENGINE v4.2
          </div>
          <span className="text-[7px] md:text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] italic">Intelligence Unit</span>
        </div>
      </div>

      {selectedCustomer && (
        <CustomerDetailModal 
          customer={selectedCustomer} 
          onClose={() => setSelectedCustomer(null)} 
          onUpdateField={onUpdateField} 
          messageTemplate={messageTemplate} 
        />
      )}
    </div>
  );
};

export default CustomerTable;
