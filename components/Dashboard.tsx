import React, { useMemo } from 'react';
import { AppState, AttendanceStatus } from '../types';
import { Users, BookOpen, Clock, Calendar, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  state: AppState;
}

const Dashboard: React.FC<DashboardProps> = ({ state }) => {
  const today = new Date().toISOString().split('T')[0];

  const todayStats = useMemo(() => {
    const recordsToday = state.attendance.filter(r => r.date === today);
    const totalRecords = recordsToday.length;
    const present = recordsToday.filter(r => r.status === AttendanceStatus.PRESENT).length;
    const late = recordsToday.filter(r => r.status === AttendanceStatus.LATE).length;
    const absent = recordsToday.filter(r => r.status === AttendanceStatus.ABSENT).length;
    
    const percentage = totalRecords > 0 ? Math.round(((present + late) / totalRecords) * 100) : 0;

    return { total: totalRecords, present, late, absent, percentage };
  }, [state.attendance, today]);

  const upcomingSchedule = useMemo(() => {
    // Simple logic to find next schedule based on Day index (0-6)
    // Note: Real implementation would require complex date-fns logic mapping localized day names
    return state.schedules.slice(0, 3); 
  }, [state.schedules]);

  const classPerformanceData = useMemo(() => {
    return state.classes.map(cls => {
      const clsStudents = state.students.filter(s => s.classId === cls.id).map(s => s.id);
      const clsRecords = state.attendance.filter(r => clsStudents.includes(r.studentId));
      const present = clsRecords.filter(r => r.status === AttendanceStatus.PRESENT).length;
      return {
        name: cls.name,
        hadir: present,
      };
    });
  }, [state.classes, state.students, state.attendance]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat Cards */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-indigo-100 rounded-lg text-indigo-600">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Siswa</p>
            <h3 className="text-2xl font-bold text-slate-800">{state.students.length}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-emerald-100 rounded-lg text-emerald-600">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Hadir Hari Ini</p>
            <h3 className="text-2xl font-bold text-slate-800">{todayStats.percentage}%</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-amber-100 rounded-lg text-amber-600">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Terlambat Hari Ini</p>
            <h3 className="text-2xl font-bold text-slate-800">{todayStats.late}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Kelas</p>
            <h3 className="text-2xl font-bold text-slate-800">{state.classes.length}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Kehadiran per Kelas (Total)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classPerformanceData}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                    cursor={{fill: '#f1f5f9'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="hadir" radius={[4, 4, 0, 0]}>
                    {classPerformanceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="#4f46e5" />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Schedule */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <Calendar className="mr-2" size={20} /> Jadwal Mengajar
          </h3>
          <div className="space-y-4">
            {state.schedules.length === 0 ? (
                <p className="text-slate-500 text-sm italic">Belum ada jadwal diatur.</p>
            ) : (
                state.schedules.map((sch) => {
                    const clsName = state.classes.find(c => c.id === sch.classId)?.name || 'Unknown';
                    return (
                        <div key={sch.id} className="p-3 border-l-4 border-indigo-500 bg-slate-50 rounded-r-md">
                            <p className="font-semibold text-slate-800">{sch.day}</p>
                            <p className="text-sm text-slate-600">{sch.startTime} - {sch.endTime}</p>
                            <p className="text-xs font-medium text-indigo-600 mt-1">{clsName}</p>
                        </div>
                    );
                })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;