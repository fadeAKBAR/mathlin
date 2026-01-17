import React, { useState, useEffect } from 'react';
import { 
    LayoutDashboard, 
    Users, 
    CalendarCheck, 
    FileBarChart, 
    Settings as SettingsIcon, 
    QrCode, 
    Menu,
    LogOut,
    GraduationCap
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';

// Components
import Dashboard from './components/Dashboard';
import Attendance from './components/Attendance';
import DataMaster from './components/DataMaster';
import Reports from './components/Reports';
import Settings from './components/Settings';

// Types & Services
import { AppState, PageView, AppSettings } from './types';

// Mock Initial State
const INITIAL_STATE: AppState = {
    classes: [{ id: '1', name: 'X MIPA 1' }],
    students: [
        { id: 's1', nisn: '1234567890', name: 'Andi Saputra', classId: '1' },
        { id: 's2', nisn: '0987654321', name: 'Budi Santoso', classId: '1' }
    ],
    attendance: [],
    schedules: [],
    settings: {
        gasUrl: '',
        teacherName: 'Marlina, S.Pd',
        schoolName: 'SMAN 7 SOPPENG'
    }
};

const App: React.FC = () => {
    const [state, setState] = useState<AppState>(() => {
        const saved = localStorage.getItem('schoolAppData');
        return saved ? JSON.parse(saved) : INITIAL_STATE;
    });
    
    const [currentPage, setCurrentPage] = useState<PageView>('dashboard');
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    // Persist to LocalStorage whenever state changes
    useEffect(() => {
        localStorage.setItem('schoolAppData', JSON.stringify(state));
    }, [state]);

    // Simple Sync Function (Placeholder for real implementation)
    const syncToCloud = async () => {
        if (!state.settings.gasUrl) {
            alert("URL Google Apps Script belum diatur.");
            return;
        }
        try {
            await fetch(state.settings.gasUrl, {
                method: 'POST',
                body: JSON.stringify(state),
                mode: 'no-cors' // Use no-cors for simple opaque post, or handle CORS properly in GAS
            });
            alert("Sinkronisasi dimulai (Cek Spreadsheet).");
        } catch (e) {
            alert("Gagal sinkronisasi.");
        }
    };

    const updateState = (newState: Partial<AppState>) => {
        setState(prev => ({ ...prev, ...newState }));
    };

    const handleAttendanceSave = (newRecords: any[]) => {
        // Remove existing records for same student/date to overwrite
        const newIds = newRecords.map(r => r.id);
        const filtered = state.attendance.filter(r => !newIds.includes(r.id));
        updateState({ attendance: [...filtered, ...newRecords] });
    };

    // Render Page Content
    const renderContent = () => {
        switch (currentPage) {
            case 'dashboard': return <Dashboard state={state} />;
            case 'attendance': return <Attendance state={state} onSave={handleAttendanceSave} />;
            case 'data-master': return <DataMaster state={state} updateState={updateState} />;
            case 'reports': return <Reports state={state} />;
            case 'settings': return <Settings settings={state.settings} onSave={(s) => updateState({settings: s})} onSync={syncToCloud} />;
            case 'qr-gallery': return (
                <div className="bg-white p-8 rounded-xl shadow-sm">
                    <h2 className="text-2xl font-bold mb-6 no-print">Galeri QR Code Siswa</h2>
                    <button onClick={() => window.print()} className="mb-6 bg-indigo-600 text-white px-4 py-2 rounded no-print">Cetak PDF</button>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 print:grid-cols-4">
                        {state.students.map(student => (
                            <div key={student.id} className="border p-4 rounded-lg flex flex-col items-center text-center page-break-inside-avoid">
                                <QRCodeCanvas value={student.nisn} size={128} />
                                <p className="mt-2 font-bold text-sm">{student.name}</p>
                                <p className="text-xs text-slate-500">{student.nisn}</p>
                                <p className="text-xs font-semibold text-indigo-600">{state.classes.find(c => c.id === student.classId)?.name}</p>
                            </div>
                        ))}
                    </div>
                </div>
            );
            default: return <Dashboard state={state} />;
        }
    };

    const NavItem = ({ page, icon: Icon, label }: { page: PageView, icon: any, label: string }) => (
        <button
            onClick={() => { setCurrentPage(page); setSidebarOpen(false); }}
            className={`w-full flex items-center space-x-3 px-6 py-3 transition-colors ${
                currentPage === page 
                ? 'bg-indigo-700 text-white border-r-4 border-indigo-300' 
                : 'text-indigo-100 hover:bg-indigo-700 hover:text-white'
            }`}
        >
            <Icon size={20} />
            <span className="font-medium">{label}</span>
        </button>
    );

    return (
        <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden">
            {/* Sidebar Mobile Overlay */}
            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed lg:static inset-y-0 left-0 z-30 w-64 bg-indigo-800 text-white transform transition-transform duration-200 ease-in-out
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="p-6 border-b border-indigo-700 flex items-center space-x-3">
                    <div className="bg-white p-2 rounded-lg">
                        <GraduationCap className="text-indigo-800" size={24} />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg leading-tight">Absensi Mat.</h1>
                        <p className="text-indigo-300 text-xs">SMAN 7 SOPPENG</p>
                    </div>
                </div>

                <div className="py-6 space-y-1">
                    <NavItem page="dashboard" icon={LayoutDashboard} label="Dashboard" />
                    <NavItem page="attendance" icon={CalendarCheck} label="Absensi" />
                    <NavItem page="data-master" icon={Users} label="Data Master" />
                    <NavItem page="qr-gallery" icon={QrCode} label="Galeri QR" />
                    <NavItem page="reports" icon={FileBarChart} label="Laporan & AI" />
                    <NavItem page="settings" icon={SettingsIcon} label="Pengaturan" />
                </div>

                <div className="absolute bottom-0 w-full p-6 border-t border-indigo-700">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
                            M
                        </div>
                        <div>
                            <p className="text-sm font-medium">Marlina, S.Pd</p>
                            <p className="text-xs text-indigo-300">Guru Matematika</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                {/* Header */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 lg:px-10">
                    <button 
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden text-slate-500 hover:text-indigo-600"
                    >
                        <Menu size={24} />
                    </button>
                    
                    <h2 className="text-lg font-bold text-slate-800 lg:ml-0 ml-4 capitalize">
                        {currentPage.replace('-', ' ')}
                    </h2>

                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-slate-500 hidden md:inline-block">
                            {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                    </div>
                </header>

                {/* Content Body */}
                <div className="flex-1 overflow-auto p-4 lg:p-8">
                    {renderContent()}
                </div>
            </main>
        </div>
    );
};

export default App;