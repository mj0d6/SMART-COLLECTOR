
import React, { useMemo } from 'react';
import { Customer } from '../types.ts';

interface EmployeeDashboardProps {
  customers: Customer[];
  employeeName: string;
}

const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ customers, employeeName }) => {
  const stats = useMemo(() => {
    const s = {
      totalSum: 0,
      pfCount: 0, pfSum: 0,
      alCount: 0, alSum: 0,
      ccCount: 0, ccSum: 0,
      salaryCount: 0, salarySum: 0,
      deceasedCount: 0, deceasedSum: 0,
      newCount: 0, newSum: 0,
      businessEvalCount: 0
    };

    customers.forEach(c => {
      const amount = Number(c.amount) || 0;
      s.totalSum += amount;
      if (c.product === 'PF') { s.pfCount++; s.pfSum += amount; }
      if (c.product === 'AL') { s.alCount++; s.alSum += amount; }
      if (c.product === 'CC') { s.ccCount++; s.ccSum += amount; }
      if (c.salaryClient === 'Yes') { s.salaryCount++; s.salarySum += amount; }
      if (c.isDeceased === 'Yes') { s.deceasedCount++; s.deceasedSum += amount; }
      if (c.fixation === 'NEW') { s.newCount++; s.newSum += amount; }
      if (c.businessEvaluation === 'Yes') { s.businessEvalCount++; }
    });
    return s;
  }, [customers]);

  const Card: React.FC<{ label: string, count: number, sum?: number, color?: string }> = ({ 
    label, 
    count, 
    sum, 
    color = 'slate' 
  }) => (
    <div className={`bg-white p-3 md:p-4 rounded-xl md:rounded-2xl border-b-4 shadow-sm transition-all hover:translate-y-[-2px] hover:shadow-lg group relative overflow-hidden min-w-[150px] md:min-w-[180px] ${
      color === 'teal' ? 'border-teal-500' :
      color === 'blue' ? 'border-blue-500' :
      color === 'amber' ? 'border-amber-500' :
      color === 'rose' ? 'border-rose-500' :
      'border-slate-300'
    }`}>
      <div className="relative z-10">
        <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-0.5 md:mb-1 group-hover:text-slate-600 transition-colors whitespace-nowrap">{label}</p>
        <div className="flex items-baseline gap-1 md:gap-2">
          <span className="text-lg md:text-xl font-black text-slate-900 group-hover:scale-105 transition-transform inline-block">{count.toLocaleString()}</span>
          <span className="text-[8px] md:text-[9px] font-bold text-slate-400">حساب</span>
        </div>
        {sum !== undefined && (
          <p className="text-[10px] md:text-[11px] font-black text-teal-600 mt-0.5 md:mt-1 whitespace-nowrap">
            {sum.toLocaleString()} <span className="text-[7px] md:text-[8px] text-slate-400">ر.س</span>
          </p>
        )}
      </div>
    </div>
  );

  const cardsData = [
    { label: "حسابات PF", count: stats.pfCount, sum: stats.pfSum, color: "teal" },
    { label: "حسابات AL", count: stats.alCount, sum: stats.alSum, color: "blue" },
    { label: "حسابات CC", count: stats.ccCount, sum: stats.ccSum, color: "amber" },
    { label: "عملاء الرواتب", count: stats.salaryCount, sum: stats.salarySum, color: "blue" },
    { label: "العملاء المتوفين", count: stats.deceasedCount, sum: stats.deceasedSum, color: "rose" },
    { label: "العملاء الجدد NEW", count: stats.newCount, sum: stats.newSum, color: "teal" },
    { label: "تقييم الأعمال", count: stats.businessEvalCount, sum: undefined, color: "slate" },
  ];

  return (
    <div className="bg-slate-50 p-3 md:p-6 border-b border-slate-200 space-y-3 md:space-y-6 relative overflow-hidden shrink-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 md:gap-4 relative z-10">
        <div>
           <div className="flex items-center gap-2 md:gap-3 mb-0.5 md:mb-1">
             <div className="w-6 h-6 md:w-8 md:h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white text-[10px] md:text-sm shadow-lg">👤</div>
             <h2 className="text-sm md:text-lg font-black text-slate-800">تحليل المحفظة: <span className="text-teal-600">{employeeName}</span></h2>
           </div>
           <p className="text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-widest mr-8 md:mr-11">موجز مؤشرات الأداء اللحظي • REAL-TIME SUMMARY</p>
        </div>
        <div className="w-full md:w-auto text-left bg-gradient-to-br from-teal-900 to-slate-950 text-white px-6 md:px-10 py-2 md:py-4 rounded-2xl md:rounded-3xl shadow-xl border border-teal-800/50 flex flex-col items-end">
           <p className="text-[8px] md:text-[9px] font-black text-teal-400 uppercase mb-0.5 md:mb-1 tracking-widest">إجمالي رصيد المحفظة</p>
           <p className="text-xl md:text-2xl font-black tracking-tighter tabular-nums">{stats.totalSum.toLocaleString()} <span className="text-[8px] md:text-[10px] opacity-40 font-bold">ر.س</span></p>
        </div>
      </div>

      <div className="relative group overflow-hidden pause-on-hover">
        <div className="animate-scroll-rtl flex gap-3 md:gap-4 w-max py-1 md:py-2">
          {[...cardsData, ...cardsData].map((card, idx) => (
            <Card 
              key={`${idx}-${card.label}`}
              label={card.label}
              count={card.count}
              sum={card.sum}
              color={card.color}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
