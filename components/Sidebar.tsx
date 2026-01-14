
import React from 'react';

interface SidebarProps {
  activeTab: 'dashboard' | 'customers' | 'reports';
  setActiveTab: (tab: 'dashboard' | 'customers' | 'reports') => void;
  onReset?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onReset, isOpen, onClose }) => {
  const menuItems = [
    { id: 'dashboard', label: 'لوحة التحكم العامة', icon: '📊' },
    { id: 'customers', label: 'محافظ التحصيل', icon: '📁' },
    { id: 'reports', label: 'تحليل الأداء الإجمالي', icon: '📈' },
  ] as const;

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[45] md:hidden"
          onClick={onClose}
        ></div>
      )}

      <aside className={`
        fixed md:relative inset-y-0 right-0 z-[50] w-64 bg-slate-950 text-white flex flex-col border-l border-slate-800 shrink-0 transition-transform duration-300 transform
        ${isOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
      `}>
        {/* Smart Collector Logo Container & Close Button */}
        <div className="p-6 flex flex-col gap-4 border-b border-white/5 bg-gradient-to-b from-slate-900 to-slate-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_8px_rgba(20,184,166,0.5)]">
                  <defs>
                    <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#14b8a6" />
                      <stop offset="100%" stopColor="#0f766e" />
                    </linearGradient>
                  </defs>
                  <circle cx="50" cy="50" r="45" fill="none" stroke="url(#logoGrad)" strokeWidth="8" strokeDasharray="200 60" />
                  <path d="M35 50 L45 60 L65 40" stroke="url(#logoGrad)" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-teal-500 rounded-full animate-ping opacity-75"></div>
              </div>
              <div>
                <h1 className="text-sm font-black tracking-tighter text-white">SMART COLLECTOR</h1>
                <p className="text-[8px] text-teal-400 font-bold uppercase tracking-[0.2em]">Intelligent Assets</p>
              </div>
            </div>
            
            <button 
              onClick={onClose}
              className="md:hidden w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors"
            >
              <span className="text-slate-400 text-lg">&times;</span>
            </button>
          </div>
        </div>
        
        <nav className="p-4 space-y-2 mt-4 flex-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative overflow-hidden group ${
                activeTab === item.id 
                  ? 'bg-teal-600 text-white shadow-[0_4px_20px_rgba(20,184,166,0.3)]' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
              <span className="font-bold text-xs">{item.label}</span>
              {activeTab === item.id && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-white"></div>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-3">
          <button 
            onClick={onReset}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all text-[9px] font-bold"
          >
            <span>🗑️</span>
            <span>إعادة ضبط قاعدة البيانات</span>
          </button>
        </div>

        <div className="p-5 border-t border-white/5 bg-black/20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-[10px] font-black border border-slate-700">SC</div>
            <div>
              <p className="text-[10px] font-black text-slate-100">بوابة الموظف</p>
              <p className="text-[7px] font-bold text-teal-500 uppercase">اتصال آمن نشط</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
