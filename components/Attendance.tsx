import React, { useState, useEffect, useRef } from 'react';
import { AppState, AttendanceRecord, AttendanceStatus, ClassGroup, Student } from '../types';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Camera, CheckSquare, Save, Search, RefreshCw, X, Check } from 'lucide-react';

interface AttendanceProps {
  state: AppState;
  onSave: (records: AttendanceRecord[]) => void;
}

const Attendance: React.FC<AttendanceProps> = ({ state, onSave }) => {
  const [activeTab, setActiveTab] = useState<'manual' | 'qr'>('manual');
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  // Staging for manual entry
  const [tempRecords, setTempRecords] = useState<Record<string, AttendanceStatus>>({});
  
  // QR State
  const [lastScanned, setLastScanned] = useState<{nisn: string, name: string, status: string} | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [isScannerRunning, setIsScannerRunning] = useState(false);

  useEffect(() => {
    if (state.classes.length > 0 && !selectedClassId) {
      setSelectedClassId(state.classes[0].id);
    }
  }, [state.classes]);

  useEffect(() => {
    // Initialize current attendance if exists
    if (!selectedClassId) return;
    
    const studentsInClass = state.students.filter(s => s.classId === selectedClassId);
    const existingRecords = state.attendance.filter(r => r.date === date && studentsInClass.some(s => s.id === r.studentId));
    
    const newTemp: Record<string, AttendanceStatus> = {};
    studentsInClass.forEach(s => {
        const record = existingRecords.find(r => r.studentId === s.id);
        newTemp[s.id] = record ? record.status : AttendanceStatus.PRESENT; // Default to Present
    });
    setTempRecords(newTemp);
  }, [selectedClassId, date, state.attendance, state.students]);

  // QR Logic
  useEffect(() => {
    if (activeTab === 'qr' && selectedClassId && !scannerRef.current) {
        // Delay to ensure DOM is ready
        const timeout = setTimeout(() => {
            const scanner = new Html5QrcodeScanner(
                "reader",
                { fps: 10, qrbox: { width: 250, height: 250 } },
                false
            );
            scanner.render(onScanSuccess, onScanFailure);
            scannerRef.current = scanner;
            setIsScannerRunning(true);
        }, 500);
        return () => clearTimeout(timeout);
    }

    return () => {
        if (scannerRef.current) {
            scannerRef.current.clear().catch(console.error);
            scannerRef.current = null;
            setIsScannerRunning(false);
        }
    };
  }, [activeTab]);

  const onScanSuccess = (decodedText: string, decodedResult: any) => {
    // Assuming QR contains just the NISN
    const student = state.students.find(s => s.nisn === decodedText);
    
    if (student) {
        if (student.classId !== selectedClassId) {
            setLastScanned({ nisn: decodedText, name: student.name, status: 'Salah Kelas!' });
            return;
        }

        // Auto mark as Present
        handleStatusChange(student.id, AttendanceStatus.PRESENT);
        setLastScanned({ nisn: decodedText, name: student.name, status: 'Berhasil: Hadir' });
        
        // Auto save immediately for QR mode
        onSave([{
            id: `${date}-${student.id}`,
            studentId: student.id,
            date: date,
            status: AttendanceStatus.PRESENT,
            timestamp: Date.now()
        }]);

    } else {
        setLastScanned({ nisn: decodedText, name: 'Tidak Dikenal', status: 'Data Siswa Tidak Ditemukan' });
    }
  };

  const onScanFailure = (error: any) => {
    // console.warn(`Code scan error = ${error}`);
  };

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setTempRecords(prev => ({ ...prev, [studentId]: status }));
  };

  const handleManualSave = () => {
    const recordsToSave: AttendanceRecord[] = Object.entries(tempRecords).map(([studentId, status]) => ({
        id: `${date}-${studentId}`,
        studentId,
        date,
        status,
        timestamp: Date.now()
    }));
    onSave(recordsToSave);
    alert('Data absensi berhasil disimpan!');
  };

  const currentClassStudents = state.students.filter(s => s.classId === selectedClassId);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 min-h-[600px] flex flex-col">
      {/* Header Controls */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h2 className="text-xl font-bold text-slate-800">Input Absensi</h2>
            <p className="text-sm text-slate-500">Pilih kelas dan mode input.</p>
        </div>
        <div className="flex flex-wrap gap-3">
             <select 
                className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
            >
                {state.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input 
                type="date"
                className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5"
                value={date}
                onChange={(e) => setDate(e.target.value)}
            />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100">
        <button 
            className={`flex-1 p-4 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'manual' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50' : 'text-slate-500 hover:text-indigo-600'}`}
            onClick={() => setActiveTab('manual')}
        >
            <CheckSquare size={18} /> Mode Manual
        </button>
        <button 
            className={`flex-1 p-4 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'qr' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50' : 'text-slate-500 hover:text-indigo-600'}`}
            onClick={() => setActiveTab('qr')}
        >
            <Camera size={18} /> Mode Scan QR
        </button>
      </div>

      {/* Content */}
      <div className="p-6 flex-1">
        {activeTab === 'manual' ? (
            <div className="space-y-4">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-4 py-3">NISN</th>
                                <th className="px-4 py-3">Nama Siswa</th>
                                <th className="px-4 py-3 text-center">Status Kehadiran</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentClassStudents.map(student => (
                                <tr key={student.id} className="bg-white border-b hover:bg-slate-50">
                                    <td className="px-4 py-3">{student.nisn}</td>
                                    <td className="px-4 py-3 font-medium text-slate-900">{student.name}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-center gap-1">
                                            {Object.values(AttendanceStatus).map(status => (
                                                <button
                                                    key={status}
                                                    onClick={() => handleStatusChange(student.id, status)}
                                                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors
                                                        ${tempRecords[student.id] === status 
                                                            ? 'bg-indigo-600 text-white shadow-md' 
                                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                                >
                                                    {status}
                                                </button>
                                            ))}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {currentClassStudents.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="px-4 py-8 text-center text-slate-400">
                                        Tidak ada siswa di kelas ini. Silakan tambah data siswa.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {currentClassStudents.length > 0 && (
                    <div className="flex justify-end mt-4">
                        <button 
                            onClick={handleManualSave}
                            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg shadow transition-all font-medium"
                        >
                            <Save size={18} /> Simpan Absensi
                        </button>
                    </div>
                )}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center space-y-6">
                <div className="w-full max-w-md bg-black rounded-lg overflow-hidden shadow-lg relative">
                    <div id="reader" className="w-full"></div>
                    {!isScannerRunning && <div className="p-8 text-white text-center">Memuat Kamera...</div>}
                </div>
                
                {lastScanned && (
                    <div className={`w-full max-w-md p-4 rounded-lg border-l-4 ${lastScanned.status.includes('Berhasil') ? 'bg-green-50 border-green-500 text-green-700' : 'bg-red-50 border-red-500 text-red-700'}`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-bold">{lastScanned.name}</p>
                                <p className="text-sm">{lastScanned.nisn}</p>
                            </div>
                            <div className="font-bold text-sm">
                                {lastScanned.status}
                            </div>
                        </div>
                    </div>
                )}
                
                <p className="text-sm text-slate-500 text-center max-w-md">
                    Arahkan kamera ke QR Code Kartu Siswa. Sistem akan otomatis mencatat kehadiran sebagai "Hadir".
                </p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;