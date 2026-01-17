import React, { useState } from 'react';
import { AppState, AttendanceStatus } from '../types';
import * as XLSX from 'xlsx';
import { generateClassEvaluation } from '../services/geminiService';
import { Download, Sparkles, Filter } from 'lucide-react';

interface ReportsProps {
  state: AppState;
}

const Reports: React.FC<ReportsProps> = ({ state }) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(state.classes[0]?.id || '');
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  const filteredRecords = state.attendance.filter(r => {
    return r.date.startsWith(selectedMonth) && 
           state.students.find(s => s.id === r.studentId)?.classId === selectedClassId;
  });

  const studentsInClass = state.students.filter(s => s.classId === selectedClassId);

  const getStudentStats = (studentId: string) => {
    const records = filteredRecords.filter(r => r.studentId === studentId);
    return {
        H: records.filter(r => r.status === AttendanceStatus.PRESENT).length,
        S: records.filter(r => r.status === AttendanceStatus.SICK).length,
        I: records.filter(r => r.status === AttendanceStatus.PERMISSION).length,
        A: records.filter(r => r.status === AttendanceStatus.ABSENT).length,
        T: records.filter(r => r.status === AttendanceStatus.LATE).length,
    };
  };

  const handleExportExcel = () => {
    const data = studentsInClass.map(s => {
        const stats = getStudentStats(s.id);
        return {
            NISN: s.nisn,
            Nama: s.name,
            Hadir: stats.H,
            Sakit: stats.S,
            Izin: stats.I,
            Alpa: stats.A,
            Terlambat: stats.T,
        };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    const className = state.classes.find(c => c.id === selectedClassId)?.name || 'Unknown';
    XLSX.utils.book_append_sheet(workbook, worksheet, "Absensi");
    XLSX.writeFile(workbook, `Rekap_Absensi_${className}_${selectedMonth}.xlsx`);
  };

  const handleAiAnalysis = async () => {
    setIsLoadingAi(true);
    const className = state.classes.find(c => c.id === selectedClassId)?.name || 'Unknown';
    const result = await generateClassEvaluation(className, selectedMonth, filteredRecords, studentsInClass);
    setAiAnalysis(result);
    setIsLoadingAi(false);
  };

  return (
    <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
             <div className="flex flex-col md:flex-row gap-4 mb-6">
                 <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Pilih Kelas</label>
                        <select 
                            className="w-full border border-slate-300 rounded-lg p-2.5"
                            value={selectedClassId}
                            onChange={(e) => setSelectedClassId(e.target.value)}
                        >
                            {state.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                     </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Pilih Bulan</label>
                        <input 
                            type="month" 
                            className="w-full border border-slate-300 rounded-lg p-2.5"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                        />
                     </div>
                 </div>
                 <div className="flex items-end gap-2">
                     <button 
                        onClick={handleExportExcel}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 font-medium"
                     >
                        <Download size={18} /> Ekspor Excel
                     </button>
                 </div>
             </div>

             <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-left text-slate-600">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                        <tr>
                            <th className="px-4 py-3">Nama Siswa</th>
                            <th className="px-2 py-3 text-center bg-green-50">H</th>
                            <th className="px-2 py-3 text-center bg-blue-50">S</th>
                            <th className="px-2 py-3 text-center bg-yellow-50">I</th>
                            <th className="px-2 py-3 text-center bg-red-50">A</th>
                            <th className="px-2 py-3 text-center bg-amber-50">T</th>
                        </tr>
                    </thead>
                    <tbody>
                        {studentsInClass.map(s => {
                            const stats = getStudentStats(s.id);
                            return (
                                <tr key={s.id} className="border-t hover:bg-slate-50">
                                    <td className="px-4 py-2 font-medium text-slate-900">{s.name}</td>
                                    <td className="px-2 py-2 text-center">{stats.H}</td>
                                    <td className="px-2 py-2 text-center">{stats.S}</td>
                                    <td className="px-2 py-2 text-center">{stats.I}</td>
                                    <td className="px-2 py-2 text-center">{stats.A}</td>
                                    <td className="px-2 py-2 text-center">{stats.T}</td>
                                </tr>
                            );
                        })}
                        {studentsInClass.length === 0 && (
                            <tr><td colSpan={6} className="text-center p-4">Tidak ada data.</td></tr>
                        )}
                    </tbody>
                </table>
             </div>
        </div>

        {/* AI Section */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-indigo-900 flex items-center gap-2">
                    <Sparkles className="text-indigo-600" /> Analisis Disiplin (AI Gemini)
                </h3>
                <button 
                    onClick={handleAiAnalysis}
                    disabled={isLoadingAi || !process.env.API_KEY}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
                >
                    {isLoadingAi ? 'Sedang Menganalisis...' : 'Mulai Analisis'}
                </button>
            </div>
            
            {aiAnalysis ? (
                <div className="bg-white p-4 rounded-lg border border-indigo-100 text-slate-700 leading-relaxed shadow-sm">
                    {aiAnalysis.split('\n').map((line, i) => <p key={i} className="mb-2">{line}</p>)}
                </div>
            ) : (
                <p className="text-slate-500 italic text-sm">
                   Klik tombol di atas untuk mendapatkan evaluasi otomatis kedisiplinan kelas bulan ini.
                   {!process.env.API_KEY && <span className="block text-red-500 mt-1 font-semibold">*API Key belum diset.</span>}
                </p>
            )}
        </div>
    </div>
  );
};

export default Reports;