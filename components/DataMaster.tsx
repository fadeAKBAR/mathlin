import React, { useState } from 'react';
import { AppState, ClassGroup, Student, TeachingSchedule } from '../types';
import { Plus, Trash2, Edit2, Save, X, ChevronRight, ChevronDown } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid'; // We'll implement a simple ID generator helper instead of importing uuid to save size if needed, but assuming env supports it or we use Date.now()

interface DataMasterProps {
  state: AppState;
  updateState: (newState: Partial<AppState>) => void;
}

const DataMaster: React.FC<DataMasterProps> = ({ state, updateState }) => {
  const [activeSection, setActiveSection] = useState<'classes' | 'students' | 'schedule'>('classes');
  
  // Local state for forms
  const [newClassName, setNewClassName] = useState('');
  const [newStudent, setNewStudent] = useState({ name: '', nisn: '', classId: '' });
  const [newSchedule, setNewSchedule] = useState<Partial<TeachingSchedule>>({ day: 'Senin', startTime: '07:30', endTime: '09:00', classId: '' });

  // --- Handlers ---

  const addClass = () => {
    if (!newClassName.trim()) return;
    const newClass: ClassGroup = { id: Date.now().toString(), name: newClassName };
    updateState({ classes: [...state.classes, newClass] });
    setNewClassName('');
  };

  const deleteClass = (id: string) => {
    if (window.confirm('Hapus kelas ini? Semua siswa di dalamnya juga akan terhapus.')) {
        const remainingClasses = state.classes.filter(c => c.id !== id);
        const remainingStudents = state.students.filter(s => s.classId !== id);
        updateState({ classes: remainingClasses, students: remainingStudents });
    }
  };

  const addStudent = () => {
    if (!newStudent.name || !newStudent.nisn || !newStudent.classId) return;
    const student: Student = { 
        id: Date.now().toString(), 
        name: newStudent.name, 
        nisn: newStudent.nisn, 
        classId: newStudent.classId 
    };
    updateState({ students: [...state.students, student] });
    setNewStudent({ ...newStudent, name: '', nisn: '' }); // Keep class selected
  };

  const deleteStudent = (id: string) => {
    if (window.confirm('Hapus siswa ini?')) {
        updateState({ students: state.students.filter(s => s.id !== id) });
    }
  };

  const addSchedule = () => {
    if (!newSchedule.classId || !newSchedule.day || !newSchedule.startTime || !newSchedule.endTime) return;
    const schedule: TeachingSchedule = {
        id: Date.now().toString(),
        day: newSchedule.day!,
        startTime: newSchedule.startTime!,
        endTime: newSchedule.endTime!,
        classId: newSchedule.classId!
    };
    updateState({ schedules: [...state.schedules, schedule] });
  };

  const deleteSchedule = (id: string) => {
    updateState({ schedules: state.schedules.filter(s => s.id !== id) });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Mini */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 h-fit">
            <h3 className="font-bold text-slate-800 mb-4 px-2">Data Master</h3>
            <nav className="space-y-1">
                {[
                    { id: 'classes', label: 'Data Kelas' },
                    { id: 'students', label: 'Data Siswa' },
                    { id: 'schedule', label: 'Jadwal Mengajar' }
                ].map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveSection(item.id as any)}
                        className={`w-full text-left px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeSection === item.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        {item.label}
                    </button>
                ))}
            </nav>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            {activeSection === 'classes' && (
                <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Kelola Kelas</h3>
                    <div className="flex gap-2 mb-6">
                        <input 
                            type="text" 
                            placeholder="Nama Kelas (Misal: X MIPA 1)" 
                            className="flex-1 border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newClassName}
                            onChange={e => setNewClassName(e.target.value)}
                        />
                        <button onClick={addClass} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-medium flex items-center gap-2">
                            <Plus size={18} /> Tambah
                        </button>
                    </div>
                    <ul className="space-y-2">
                        {state.classes.map(c => (
                            <li key={c.id} className="flex justify-between items-center p-3 border border-slate-200 rounded-lg hover:bg-slate-50">
                                <span className="font-medium text-slate-700">{c.name}</span>
                                <button onClick={() => deleteClass(c.id)} className="text-red-500 hover:text-red-700 p-2"><Trash2 size={18}/></button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {activeSection === 'students' && (
                <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Kelola Siswa</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-6 bg-slate-50 p-4 rounded-lg">
                        <input 
                            type="text" 
                            placeholder="NISN" 
                            className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newStudent.nisn}
                            onChange={e => setNewStudent({...newStudent, nisn: e.target.value})}
                        />
                        <input 
                            type="text" 
                            placeholder="Nama Lengkap" 
                            className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newStudent.name}
                            onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                        />
                        <div className="flex gap-2">
                             <select 
                                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={newStudent.classId}
                                onChange={e => setNewStudent({...newStudent, classId: e.target.value})}
                            >
                                <option value="">Pilih Kelas</option>
                                {state.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <button onClick={addStudent} className="bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700">
                                <Plus size={20} />
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-500">
                            <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                                <tr>
                                    <th className="px-4 py-3">NISN</th>
                                    <th className="px-4 py-3">Nama</th>
                                    <th className="px-4 py-3">Kelas</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {state.students.map(s => (
                                    <tr key={s.id} className="border-b hover:bg-slate-50">
                                        <td className="px-4 py-3">{s.nisn}</td>
                                        <td className="px-4 py-3 font-medium text-slate-900">{s.name}</td>
                                        <td className="px-4 py-3">{state.classes.find(c => c.id === s.classId)?.name}</td>
                                        <td className="px-4 py-3 text-right">
                                            <button onClick={() => deleteStudent(s.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16}/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeSection === 'schedule' && (
                <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Jadwal Mengajar</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-6 bg-slate-50 p-4 rounded-lg">
                        <select 
                             className="border border-slate-300 rounded-lg px-3 py-2"
                             value={newSchedule.day}
                             onChange={e => setNewSchedule({...newSchedule, day: e.target.value})}
                        >
                            {['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'].map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <input type="time" className="border border-slate-300 rounded-lg px-3 py-2" value={newSchedule.startTime} onChange={e => setNewSchedule({...newSchedule, startTime: e.target.value})} />
                        <input type="time" className="border border-slate-300 rounded-lg px-3 py-2" value={newSchedule.endTime} onChange={e => setNewSchedule({...newSchedule, endTime: e.target.value})} />
                         <div className="flex gap-2">
                             <select 
                                className="flex-1 border border-slate-300 rounded-lg px-3 py-2"
                                value={newSchedule.classId}
                                onChange={e => setNewSchedule({...newSchedule, classId: e.target.value})}
                            >
                                <option value="">Pilih Kelas</option>
                                {state.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <button onClick={addSchedule} className="bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700">
                                <Plus size={20} />
                            </button>
                        </div>
                    </div>
                     <ul className="space-y-2">
                        {state.schedules.map(s => (
                            <li key={s.id} className="flex justify-between items-center p-3 border border-slate-200 rounded-lg hover:bg-slate-50">
                                <div>
                                    <span className="font-bold text-indigo-700 mr-2">{s.day}</span>
                                    <span className="text-slate-600 text-sm mr-2">{s.startTime} - {s.endTime}</span>
                                    <span className="bg-slate-200 text-slate-700 text-xs px-2 py-1 rounded">{state.classes.find(c => c.id === s.classId)?.name}</span>
                                </div>
                                <button onClick={() => deleteSchedule(s.id)} className="text-red-500 hover:text-red-700 p-2"><Trash2 size={18}/></button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    </div>
  );
};

export default DataMaster;