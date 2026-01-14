
import React from 'react';
import { Customer, CollectionStatus } from '../types';

interface StatsCardsProps {
  customers: Customer[];
}

const StatsCards: React.FC<StatsCardsProps> = ({ customers }) => {
  const totalDebt = customers.reduce((acc, c) => acc + c.amount, 0);
  const totalCollected = customers.reduce((acc, c) => c.status === CollectionStatus.SETTLED ? acc + (c.paymentAmount || 0) : acc, 0);
  const target = totalDebt * 0.12;
  const progress = (totalCollected / target) * 100;

  const format = (v: number) => v >= 1000000 ? (v/1000000).toFixed(1) + 'M' : (v/1000).toFixed(0) + 'K';

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-center">
        <p className="text-[8px] font-black text-slate-400 uppercase mb-1">إجمالي المحفظة</p>
        <p className="text-sm font-black text-slate-800">{format(totalDebt)} <span className="text-[8px]">ر.س</span></p>
      </div>
      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-center">
        <p className="text-[8px] font-black text-slate-400 uppercase mb-1">المحصل الفعلي</p>
        <p className="text-sm font-black text-green-600">{format(totalCollected)} <span className="text-[8px]">ر.س</span></p>
      </div>
      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-center">
        <p className="text-[8px] font-black text-slate-400 uppercase mb-1">نسبة الإنجاز</p>
        <div className="flex items-center gap-2">
           <p className="text-sm font-black text-blue-600">{progress.toFixed(1)}%</p>
           <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
             <div className="bg-blue-600 h-full transition-all duration-500" style={{width: `${Math.min(progress, 100)}%`}} />
           </div>
        </div>
      </div>
      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-center">
        <p className="text-[8px] font-black text-slate-400 uppercase mb-1">سجلات المديونية</p>
        <p className="text-sm font-black text-slate-800">{customers.length.toLocaleString()}</p>
      </div>
    </div>
  );
};

export default StatsCards;
