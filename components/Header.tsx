
import React from 'react';

interface HeaderProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onImportClick: () => void;
  onTemplateClick: () => void;
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  searchTerm, 
  setSearchTerm, 
  onImportClick, 
  onTemplateClick,
  onMenuClick
}) => {
  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-3 md:px-6 flex items-center justify-between sticky top-0 z-30 shrink-0">
      <div className="flex items-center gap-2 md:gap-4 flex-1">
        <button 
          onClick={onMenuClick}
          className="md:hidden p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 text-xl"
        >
          ☰
        </button>
        
        <div className="relative group flex-1 max-w-xs md:max-w-sm">
          <input
            type="text"
            placeholder="بحث في المحفظة (اسم، حساب، هوية)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-100 border-none rounded-xl py-2 pr-9 pl-4 focus:ring-2 focus:ring-teal-500/20 focus:bg-white transition-all outline-none text-right text-[11px] font-bold"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 border-r border-slate-200 pr-4">
          <button 
            onClick={onTemplateClick}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors text-sm"
            title="تعديل قالب الرسائل"
          >
            💬
          </button>
          <button 
            onClick={onImportClick}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all text-[11px] font-black shadow-lg shadow-slate-900/10"
          >
            <span className="hidden sm:inline">استيراد محفظة تحصيل الأفراد للديون المعدومة</span>
            <span>📥</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
