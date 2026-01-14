
import React, { useState, useRef } from 'react';
import { Customer, CollectionStatus, TARGET_COUNT } from '../types.ts';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (customers: Customer[]) => void;
}

const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<{ count: number; totalAmount: number } | null>(null);
  const [tempCustomers, setTempCustomers] = useState<Customer[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const toTripleName = (name: string): string => {
    if (!name) return '-';
    const parts = name.trim().split(/\s+/);
    return parts.length > 3 ? parts.slice(0, 3).join(' ') : name;
  };

  const normalize = (str: string) => {
    if (!str) return '';
    return str.trim().replace(/[.\s\-_]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').toLowerCase();
  };

  const normalizeMobile = (val: string) => {
    let cleaned = val.replace(/[^0-9]/g, '');
    if (cleaned.startsWith('00966')) cleaned = cleaned.substring(2);
    else if (cleaned.startsWith('05') && cleaned.length === 10) cleaned = '966' + cleaned.substring(1);
    else if (cleaned.startsWith('5') && cleaned.length === 9) cleaned = '966' + cleaned;
    else if (cleaned.startsWith('0') && !cleaned.startsWith('05') && cleaned.length > 5) cleaned = '966' + cleaned.substring(1);
    return cleaned;
  };

  const findKey = (row: any, keywords: string[]): string | undefined => {
    const keys = Object.keys(row);
    const normalizedKeywords = keywords.map(normalize);
    return keys.find(k => {
      const normalizedK = normalize(k);
      return normalizedKeywords.some(kw => normalizedK.includes(kw));
    });
  };

  const parseCSV = (text: string): any[] => {
    const cleanText = text.replace(/^\uFEFF/, '').trim();
    const lines = cleanText.split(/\r?\n/);
    if (lines.length < 2) return [];
    let separator = lines[0].includes(';') ? ';' : lines[0].includes('\t') ? '\t' : ',';
    const headers = lines[0].split(separator).map(h => h.trim().replace(/"/g, ''));
    const results = [];
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const regex = new RegExp(`${separator}(?=(?:(?:[^"]*"){2})*[^"]*$)`);
      const currentLine = lines[i].split(regex).map(v => v.trim().replace(/"/g, ''));
      const obj: any = {};
      headers.forEach((header, index) => { obj[header] = currentLine[index]; });
      results.push(obj);
    }
    return results;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement> | React.DragEvent) => {
    let file: File | undefined;
    if ('files' in e.target && e.target.files) file = e.target.files[0];
    else if ('dataTransfer' in e && e.dataTransfer.files) { file = e.dataTransfer.files[0]; e.preventDefault(); }
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const rawData = parseCSV(text);
        if (rawData.length === 0) throw new Error("الملف فارغ");
        const mapped: Customer[] = [];
        const total = rawData.length;
        for (let i = 0; i < total; i++) {
          const row = rawData[i];
          const getValue = (keywords: string[]) => { const key = findKey(row, keywords); return key ? String(row[key] || '').trim() : ''; };
          const accNo = getValue(['حساب', 'account']);
          const rawAmount = getValue(['مبلغ', 'amount', 'balance']);
          if (!accNo && !rawAmount) continue;
          const amount = parseFloat(String(rawAmount).replace(/[^0-9.]/g, '')) || 0;
          const discRate = parseFloat(getValue(['خصم', 'discount'])) || 25;
          mapped.push({
            id: `IMP-${Date.now()}-${i}`,
            accountNumber: accNo || `ACC-${i}`,
            amount: amount,
            fixation: (getValue(['تثبيت', 'fixation']) || 'NEW') as any,
            status: CollectionStatus.NO_ANSWER,
            name: getValue(['اسم', 'name', 'customer']) || 'عميل غير معروف',
            idNumber: getValue(['هوية', 'national', 'id', 'سجل']) || '-',
            mobile: normalizeMobile(getValue(['جوال', 'mobile', 'phone'])),
            collectorName: toTripleName(getValue(['محصل', 'collector', 'agent']) || 'غير معين'),
            supervisorName: toTripleName(getValue(['مشرف', 'supervisor']) || '-'),
            product: (getValue(['منتج', 'product']) || 'PF') as any,
            debtAge: getValue(['عمر', 'bucket']) || '-',
            businessEvaluation: (getValue(['تقييم', 'evaluation']) || 'No') as any,
            freezeDate: getValue(['تجميد', 'freeze']) || '-',
            ageOver60: (getValue(['60', 'over']) || 'No') as any,
            salaryClient: (getValue(['رواتب', 'salary']) || 'No') as any,
            isDeceased: (getValue(['متوفي', 'deceased']) || 'No') as any,
            unarchivedBond: (getValue(['سند', 'bond']) || 'No') as any,
            caseNumber: getValue(['قضية', 'case']) || '-',
            executiveReferenceNumber: getValue(['مرجع', 'executive']) || '-',
            courtName: getValue(['محكمة', 'court']) || '-',
            sabilOrderNumber: getValue(['سبل', 'sabil']) || '-',
            orderNotes: getValue(['ملاحظات', 'notes']) || '',
            discountRate: discRate,
            settlementAmount: amount * (1 - discRate/100),
            paymentAmount: 0
          });
          if (i % 1000 === 0) { setProgress(Math.floor((i / total) * 100)); await new Promise(r => setTimeout(r, 0)); }
        }
        setTempCustomers(mapped);
        setPreviewData({ count: mapped.length, totalAmount: mapped.reduce((s, c) => s + c.amount, 0) });
        setIsProcessing(false);
      } catch (err: any) { setError(err.message); setIsProcessing(false); }
    };
    reader.readAsText(file);
  };

  const confirmImport = () => { onImport(tempCustomers); onClose(); };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4">
      <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-slate-50 p-6 border-b border-slate-200 flex justify-between items-center text-right">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center text-xl">📥</div>
             <div>
               <h2 className="text-sm font-black text-slate-800">استيراد محفظة تحصيل الأفراد للديون المعدومة</h2>
               <p className="text-[10px] text-slate-400 font-bold uppercase">المطابقة الرقمية المتطورة للديون</p>
             </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-rose-500 text-2xl">&times;</button>
        </div>
        
        <div className="p-8">
          {isProcessing ? (
             <div className="text-center py-8">
               <div className="w-14 h-14 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
               <h3 className="text-sm font-black text-slate-800 mb-1">جاري معالجة مديونيات الأفراد...</h3>
               <p className="text-[10px] text-slate-500 font-bold">اكتمال {progress}% من العملية</p>
             </div>
          ) : previewData ? (
             <div className="text-center animate-in zoom-in-95">
               <div className="bg-teal-50 p-6 rounded-3xl mb-8 border border-teal-100">
                 <div className="flex justify-around mb-4">
                    <div>
                      <p className="text-[9px] font-black text-teal-600 uppercase tracking-widest">عدد المدينين</p>
                      <p className="text-2xl font-black text-slate-800">{previewData.count.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-teal-600 uppercase tracking-widest">إجمالي المبلغ المعدوم</p>
                      <p className="text-2xl font-black text-slate-800">{(previewData.totalAmount / 1000000).toFixed(1)}M</p>
                    </div>
                 </div>
               </div>
               <div className="flex gap-3">
                 <button onClick={() => setPreviewData(null)} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs">تغيير الملف</button>
                 <button onClick={confirmImport} className="flex-[2] py-3 bg-teal-600 text-white rounded-2xl font-black text-xs shadow-lg">إرسال للمحفظة</button>
               </div>
             </div>
          ) : (
             <div 
               className="border-3 border-dashed border-slate-200 rounded-[2.5rem] p-16 text-center hover:border-teal-400 hover:bg-teal-50/30 transition-all cursor-pointer group"
               onDragOver={(e) => { e.preventDefault(); }}
               onDrop={handleFileUpload}
               onClick={() => fileInputRef.current?.click()}
             >
               <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileUpload} />
               <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-6">📄</div>
               <h3 className="text-sm font-black text-slate-800 mb-2">رفع ملف مديونيات الأفراد المعدومة</h3>
               <p className="text-[10px] text-slate-400 font-bold max-w-xs mx-auto leading-relaxed uppercase tracking-tighter">
                 يدعم الصيغ القياسية للمصارف (CSV, TXT) مع معالجة الأرقام الدولية تلقائياً.
               </p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
