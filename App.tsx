
import React, { useState, useEffect, useMemo } from 'react';
import { Customer, CollectionStatus, TARGET_COUNT } from './types.ts';
import Dashboard from './components/Dashboard.tsx';
import CustomerTable from './components/CustomerTable.tsx';
import StatsCards from './components/StatsCards.tsx';
import Sidebar from './components/Sidebar.tsx';
import Header from './components/Header.tsx';
import MessageTemplateEditor from './components/MessageTemplateEditor.tsx';
import ImportModal from './components/ImportModal.tsx';
import EmployeeDashboard from './components/EmployeeDashboard.tsx';

const STORAGE_KEY = 'SMART_COLLECTOR_DATA_V4';

const toTripleName = (name: string): string => {
  if (!name) return '-';
  const parts = name.trim().split(/\s+/);
  return parts.length > 3 ? parts.slice(0, 3).join(' ') : name;
};

const RAW_EMPLOYEES = [
  "Rinad Fahad Abdulqader Baamer", "Hanin Omar Abdulaziz Basam", "Haitham Mohamed Abdulkhaleq Alsulaiman",
  "Mohammd Yaseen Hussain Sabi", "Jumanah Fawaz Mahmud Zaki", "Hala Saleh Ali Abdulhaq",
  "Muneer Nawar Snidah Almutairi", "LAMA SANAD A ALRASHDI", "Reem Khamis Ahmad Almalki",
  "Suhaib Salem ayash Almurad", "Abdullah Mohammed Fayez Alshamrani", "Majed Amer Raddad Alsufyani",
  "Hamoud Talal Hamoud Alonazi", "MOHAMMED IBRAHIM A ALMALKI", "Abdulaziz Fahad Hamd Alhazmi Alharbi",
  "YASMIN ABDULRHMAN M ALZAHRANI", "Feras Osama Mohammad Omar", "Ebtehal Mohammed Jubran Alsubyani",
  "Nawaf Abduallah Ebrahim Alsayd", "Mohammed Saleh Mohammed Alsawat", "Rahaf Talib Naif Alharbi",
  "Fatmah Mohammad Alshardi", "Arob Mohammad Zakria Asfour", "Mohammed Ahmed Ali Nabush",
  "Shahad Adel mohammad saeed Alghanmi", "Ahmed Yasser Seraj Rajkhan", "Fahad Hamoud Naser Alosaimi",
  "Sarah Ali A Alshamrani", "Sami Hamdan Hassan Almalki", "Shereen Mohammed Mahmoud Akhun",
  "Abdulrahman Ghaib Thaar Al-Harthi", "Aseel Khalid Saeed Jubair", "Yasser Ali Saeed Algamdi",
  "Lama Faisal Mohammed Alkhlel", "Morouj Wail Ahmed Alfarshoty", "FAWZIAH AHMED I ALSHAIKHI",
  "JOUD NAIF A ALHARBI", "Ahmed Salem Bakhetan Almutairi", "Bakr Abdullah Abakr Hassan",
  "Mohammed Marzoq Ghanem Alyhyawi", "Khalid Khalil Ibrahim Gharawi", "Athari Yahya Shliweh Almabedi",
  "SAUD SAAD H ALSULAMI", "Lama Mohammed Gormallah Alghamdi", "Shouq Abdullah S Alfarsi",
  "Zakaria Mohammed Alhattani", "RAWEEN KHALID A ALSAHAFI", "Nuzha Mohmmadnoor Hussain Alsulimani",
  "Atheer lutfi Al Harbi", "Hussain Hassan Hussain Alamri", "Naif Fawaz Hussain Alsarraj",
  "Lujain Sami Atiah Allah Alharbi", "Tariq Ashiq Jabal Alsulami", "NOUF ABDULRAHMAN A ALZAHRANI",
  "Tahani Ali Abdullah Alshehri", "NOUF BALKHAIR A ALSHAIKHI", "SAHAR AHMED A ALSAAB",
  "Yousef Kamal Mohammed Qaranbish", "WASAYF AHMED O ALBARIQI", "Abdulaziz Bakheet Abdullah Alzahrani",
  "Gadeer Abdulrahim Attiah Althaqafi", "Bakhish Ali Bakhish Alzahrani", "Hossam Bakheet Khedher Almalki",
  "Abdullah Khalid Abdullah BAJADER", "Rasha Ismail Mofdi Alshammari", "Noha Khalid Ali Bokhorji",
  "Abdulmajeed Abdulmutani Abdulhadi Almaghrabi", "NAWAL RUDDAH R ALMUTAANI", "Hashim Abdulelah dawwud Ghonaim",
  "Sultan Moshabab Al Gahtani", "Shifaa Awadh Ayed Alsulami", "Abdulkarim Abdullah Alqarni",
  "Mohammed Sahoud Saad Alqarni", "Razan Basha Ali Alharbi", "Shumukh Mohammed Jman Alghamdi",
  "ZOHOR ALI O ALAMRI", "Murayziq Nawaf Murayziq Alotabi", "ARYAM KHALID B ALQARNI",
  "Hasan Ali abdullah Alyafie", "Abdulrahman mahfouz Abduallah Alghamdi", "Norah Balqasim Madini Alsharif"
];

export const EMPLOYEES_LIST = RAW_EMPLOYEES.map(toTripleName);

const App: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'reports'>('dashboard');
  const [customerViewMode, setCustomerViewMode] = useState<'selection' | 'full' | 'employee'>('selection');
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isMessageEditorOpen, setIsMessageEditorOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [messageTemplate, setMessageTemplate] = useState(`السلام عليكم ورحمة الله
الأخ: {customerName}
معاك {collectorName} من قسم التحصيل - Smart Collector.
بخصوص منتج {product} بمبلغ {amount} ريال.
نحيطكم علماً بعرض التسوية المتاح: {settlementAmount} ريال.`);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCustomers(parsed);
      } catch (e) { console.error(e); }
    }
  }, []);

  const handleUpdateField = (id: string, field: keyof Customer, value: any) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const filtered = useMemo(() => {
    let result = customers;
    if (activeTab === 'customers' && customerViewMode === 'employee' && selectedEmployee) {
      result = result.filter(c => c.collectorName === selectedEmployee);
    }
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      result = result.filter(c => 
        c.name.includes(s) || 
        c.accountNumber.includes(s) || 
        c.idNumber.includes(s)
      );
    }
    return result;
  }, [customers, searchTerm, activeTab, customerViewMode, selectedEmployee]);

  const handleTabChange = (t: 'dashboard' | 'customers' | 'reports') => {
    setActiveTab(t);
    if (t === 'customers') setCustomerViewMode('selection');
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden" dir="rtl">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={handleTabChange} 
        onReset={() => {
          localStorage.removeItem(STORAGE_KEY);
          setCustomers([]);
        }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Header 
          searchTerm={searchTerm} 
          setSearchTerm={setSearchTerm} 
          onImportClick={() => setIsImportModalOpen(true)}
          onTemplateClick={() => setIsMessageEditorOpen(true)}
          onMenuClick={() => setIsSidebarOpen(true)}
        />
        
        <div className={`flex-1 overflow-y-auto overflow-x-hidden ${activeTab === 'customers' && customerViewMode !== 'selection' ? 'p-0' : 'p-3 md:p-4 space-y-4'}`}>
          {activeTab === 'dashboard' && (
            <>
              <StatsCards customers={filtered} />
              <Dashboard customers={filtered} onUpdateField={handleUpdateField} messageTemplate={messageTemplate} />
            </>
          )}
          
          {activeTab === 'customers' && (
            <div className="min-h-[calc(100vh-64px)] flex flex-col">
              {customerViewMode === 'selection' ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[500px] space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 p-4">
                  <div className="text-center">
                    <h2 className="text-2xl font-black text-slate-800 mb-2">إدارة مديونيات الأفراد</h2>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">SMART COLLECTOR • DEBT MANAGEMENT SYSTEM</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 w-full max-w-4xl">
                    <button 
                      onClick={() => setCustomerViewMode('full')}
                      className="group bg-white p-6 md:p-10 rounded-3xl md:rounded-[2.5rem] border border-slate-200 hover:border-teal-500 transition-all shadow-xl shadow-slate-200/50 hover:shadow-teal-500/10 flex flex-col items-center text-center relative overflow-hidden"
                    >
                      <div className="w-16 h-16 md:w-20 md:h-20 bg-teal-50 rounded-2xl md:rounded-3xl flex items-center justify-center text-3xl md:text-4xl mb-4 md:mb-6 group-hover:scale-110 transition-all">🌍</div>
                      <h3 className="text-base md:text-lg font-black text-slate-800 mb-2">محفظة التقرير الشامل</h3>
                      <p className="text-[10px] md:text-xs text-slate-400 font-bold leading-relaxed px-4">استعراض المحفظة المركزية بالكامل وإصدار التقارير الإجمالية.</p>
                    </button>

                    <button 
                      onClick={() => setCustomerViewMode('employee')}
                      className="group bg-white p-6 md:p-10 rounded-3xl md:rounded-[2.5rem] border border-slate-200 hover:border-blue-500 transition-all shadow-xl shadow-slate-200/50 hover:shadow-blue-500/10 flex flex-col items-center text-center relative overflow-hidden"
                    >
                      <div className="w-16 h-16 md:w-20 md:h-20 bg-blue-50 rounded-2xl md:rounded-3xl flex items-center justify-center text-3xl md:text-4xl mb-4 md:mb-6 group-hover:scale-110 transition-all">👤</div>
                      <h3 className="text-base md:text-lg font-black text-slate-800 mb-2">المحفظة الخاصة بالموظف</h3>
                      <p className="text-[10px] md:text-xs text-slate-400 font-bold leading-relaxed px-4">متابعة الأداء الفردي والتحصيل الذكي لكل مسؤول مديونية.</p>
                    </button>
                  </div>
                </div>
              ) : customerViewMode === 'employee' && !selectedEmployee ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[500px] space-y-6 animate-in fade-in duration-300 p-4">
                  <div className="bg-white p-6 md:p-10 rounded-3xl md:rounded-[2.5rem] shadow-2xl border border-slate-100 w-full max-w-lg">
                    <div className="flex items-center gap-4 mb-6 md:mb-8">
                       <button onClick={() => setCustomerViewMode('selection')} className="w-8 h-8 md:w-10 md:h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-800 transition-colors text-lg md:text-xl">←</button>
                       <h3 className="text-base md:text-lg font-black text-slate-800">تحديد الموظف المسؤول</h3>
                    </div>
                    <div className="space-y-4">
                      <div className="max-h-[300px] md:max-h-[350px] overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                        {EMPLOYEES_LIST.map((emp, idx) => (
                          <button 
                            key={idx}
                            onClick={() => setSelectedEmployee(emp)}
                            className="w-full text-right p-3 md:p-4 rounded-xl md:rounded-2xl bg-slate-50 border border-slate-100 hover:bg-teal-50 hover:border-teal-200 transition-all flex items-center justify-between group"
                          >
                            <span className="text-[10px] md:text-xs font-black text-slate-700 group-hover:text-teal-700">{emp}</span>
                            <span className="text-teal-300 opacity-0 group-hover:opacity-100 transition-all">👤</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col min-h-full">
                  <div className="bg-slate-950 p-3 flex justify-between items-center px-4 md:px-6 shrink-0 text-white sticky top-0 z-20">
                    <div className="flex items-center gap-2 md:gap-4">
                      <button 
                        onClick={() => { setCustomerViewMode('selection'); setSelectedEmployee(null); }}
                        className="bg-white/10 hover:bg-white/20 text-white px-2 md:px-4 py-1.5 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black transition-all"
                      >
                        🔄 تبديل
                      </button>
                      <div className="h-4 w-px bg-white/10"></div>
                      <h3 className="text-[10px] md:text-[11px] font-black tracking-tight uppercase truncate max-w-[150px] md:max-w-none">
                        {customerViewMode === 'full' ? 'محفظة التقرير الشامل' : `${selectedEmployee}`}
                      </h3>
                    </div>
                    <div className="text-[8px] md:text-[9px] text-teal-400 font-black uppercase tracking-widest">{filtered.length.toLocaleString()} سجل</div>
                  </div>
                  
                  <div className="flex-1 flex flex-col">
                    {customerViewMode === 'employee' && selectedEmployee && (
                      <>
                        <EmployeeDashboard customers={filtered} employeeName={selectedEmployee} />
                        <div className="bg-white px-4 md:px-6 py-2 border-b border-slate-200 flex items-center justify-between shrink-0 shadow-sm">
                          <h4 className="text-[9px] md:text-[10px] font-black text-slate-800 uppercase tracking-widest">
                            <span className="text-teal-600 ml-1">المحفظة الخاصة</span>
                            | السجلات التفصيلية
                          </h4>
                        </div>
                      </>
                    )}
                    <div className="flex-1 min-h-[400px]">
                      <CustomerTable customers={filtered} onUpdateField={handleUpdateField} messageTemplate={messageTemplate} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <ImportModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} onImport={(c) => {
        setCustomers(c);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(c)); } catch(e) {}
      }} />
      <MessageTemplateEditor isOpen={isMessageEditorOpen} onClose={() => setIsMessageEditorOpen(false)} template={messageTemplate} onSave={setMessageTemplate} />
    </div>
  );
};

export default App;
