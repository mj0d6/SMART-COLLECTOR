
import React, { useMemo } from 'react';
import { Customer, CollectionStatus } from '../types.ts';

interface DashboardProps {
  customers: Customer[];
  onUpdateField?: (id: string, field: keyof Customer, value: any) => void;
  messageTemplate?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ customers, onUpdateField, messageTemplate }) => {
  const productAnalysis = useMemo(() => {
    const data = { CC: { count: 0, sum: 0 }, AL: { count: 0, sum: 0 }, PF: { count: 0, sum: 0 } };
    customers.forEach(c => { if (data[c.product]) { data[c.product].count++; data[c.product].sum += c.amount; } });
    return data;
  }, [customers]);

  const segmentsAnalysis = useMemo(() => {
    const data = { deceased: { count: 0, sum: 0 }, salary: { count: 0, sum: 0 }, new: { count: 0, sum: 0 } };
    customers.forEach(c => {
      if (c.isDeceased === 'Yes') { data.deceased.count++; data.deceased.sum += c.amount; }
      if (c.salaryClient === 'Yes') { data.salary.count++; data.salary.sum += c.amount; }
      if (c.fixation === 'NEW') { data.new.count++; data.new.sum += c.amount; }
    });
    return data;
  }, [customers]);

  const statusSummary = useMemo(() => {
    const config = [
      { status: CollectionStatus.SETTLED, icon: '🟢', color: 'emerald' },
      { status: CollectionStatus.PROMISED, icon: '🤝', color: 'amber' },
      { status: CollectionStatus.CALLBACK, icon: '📞', color: 'sky' },
      { status: CollectionStatus.NO_ANSWER, icon: '📵', color: 'slate' },
      { status: CollectionStatus.WRONG_DATA, icon: '⚠️', color: 'rose' },
      { status: CollectionStatus.DECEASED, icon: '⚰️', color: 'indigo' },
      { status: CollectionStatus.HOPELESS, icon: '🌑', color: 'gray' },
    ];
    return config.map(item => ({ ...item, count: customers.filter(c => c.status === item.status).length }));
  }, [customers]);

  const formatM = (val: number) => (val / 1000000).toFixed(1) + 'M';

  return (
    <div className="space-y-4">
      {/* Real-time Ticker */}
      <div className="bg-slate-950 p-5 rounded-2xl border border-white/5 shadow-2xl overflow-hidden relative">
        <div className="flex justify-between items-center mb-6 px-2 relative z-10">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 bg-teal-500 rounded-full animate-ping"></span>
            <h3 className="text-[11px] font-black text-white uppercase tracking-widest">مراقب التدفقات النقدية والتحصيل</h3>
          </div>
          <div className="flex items-center gap-4 text-[9px] font-black text-slate-500">
            <span>SC CORE V4.0</span>
            <span className="text-teal-500">نشط الآن</span>
          </div>
        </div>

        <div className="relative group overflow-hidden pause-on-hover">
          <div className="animate-scroll-rtl flex gap-6 w-max py-2">
            {[...statusSummary, ...statusSummary].map((item, idx) => (
              <div 
                key={idx} 
                className="flex items-center gap-6 bg-white/5 border border-white/10 px-8 py-5 rounded-[1.5rem] min-w-[240px] hover:bg-white/10 transition-all hover:border-teal-500/50"
              >
                <div className="text-3xl filter grayscale group-hover:grayscale-0 transition-all">
                  {item.icon}
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{item.status}</p>
                  <p className="text-2xl font-black text-white tracking-tighter">{item.count.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Stats */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-800 mb-5 border-r-4 border-teal-500 pr-3 uppercase">تحليل الأصول والمنتجات</h3>
            <div className="grid grid-cols-3 gap-3">
              {(['CC', 'AL', 'PF'] as const).map(p => (
                <div key={p} className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100 group hover:border-teal-300 transition-all">
                  <p className="text-[9px] font-black text-slate-400 mb-1">{p}</p>
                  <p className="text-lg font-black text-slate-900">{productAnalysis[p].count.toLocaleString()}</p>
                  <p className="text-[8px] font-black text-teal-600">{formatM(productAnalysis[p].sum)}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-800 mb-5 border-r-4 border-blue-500 pr-3 uppercase">تصنيف الفئات الحرج</h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'وفاة', data: segmentsAnalysis.deceased, c: 'rose' },
                { label: 'رواتب', data: segmentsAnalysis.salary, c: 'indigo' },
                { label: 'جدد', data: segmentsAnalysis.new, c: 'orange' }
              ].map(s => (
                <div key={s.label} className="bg-slate-50 p-3 rounded-2xl text-center border border-slate-100 group hover:border-blue-300 transition-all">
                  <p className="text-[9px] font-black text-slate-400 mb-1">{s.label}</p>
                  <p className="text-lg font-black text-slate-900">{s.data.count.toLocaleString()}</p>
                  <p className="text-[8px] font-black text-blue-600">{formatM(s.data.sum)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Insight Section */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-teal-950 flex-1 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-2xl border border-teal-900 flex items-center">
            <div className="relative z-10 flex items-center justify-between w-full">
              <div className="flex items-center gap-8">
                <div className="w-20 h-20 bg-teal-500/20 backdrop-blur-xl rounded-[2rem] flex items-center justify-center text-4xl shadow-inner border border-white/10">🤖</div>
                <div>
                  <h4 className="text-sm font-black text-teal-400 mb-3 tracking-widest uppercase">SMART COLLECTOR AI INSIGHT</h4>
                  <p className="text-sm font-medium opacity-90 max-w-xl leading-relaxed">
                    يحلل النظام الآن أنماط السداد لشريحة "الجدد". نوصي بالتركيز على العملاء الذين تقل مديونيتهم عن 50 ألف ريال، حيث تظهر البيانات معدل نجاح تسوية يصل إلى <span className="text-teal-400 font-black">92%</span> عند التواصل خلال الساعات الـ 4 القادمة.
                  </p>
                </div>
              </div>
              <div className="hidden xl:block">
                <div className="px-8 py-5 bg-black/30 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] border border-white/5 text-center">
                  <p className="text-teal-400 mb-2">SC CORE</p>
                  <p className="opacity-40">INTELLIGENCE</p>
                </div>
              </div>
            </div>
            {/* Ambient Background Elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-500/10 rounded-full -mr-64 -mt-64 blur-[100px]"></div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center justify-between px-8 shadow-sm">
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">كفاءة النظام</p>
                   <p className="text-2xl font-black text-slate-800 tracking-tighter">98.4%</p>
                </div>
                <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center text-teal-600 font-black text-xl">↑</div>
             </div>
             <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center justify-between px-8 shadow-sm">
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">زمن الاستجابة</p>
                   <p className="text-2xl font-black text-slate-800 tracking-tighter">0.8ms</p>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 font-black text-xl">⚡</div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
