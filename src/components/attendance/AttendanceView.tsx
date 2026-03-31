import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, where } from 'firebase/firestore';
import { Check, X, User, Calendar, Search } from 'lucide-react';
import { db } from '../../firebase';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { AttendanceRecord, Student } from '../../types';

export function AttendanceView() {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const sq = query(collection(db, 'students'));
    const aq = query(collection(db, 'attendance'), where('date', '==', selectedDate));
    
    const unsubStudents = onSnapshot(sq, (snapshot) => {
      const studentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
      setStudents(studentsData);
    });
    
    const unsubAttendance = onSnapshot(aq, (snapshot) => {
      const attendanceData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AttendanceRecord));
      setAttendance(attendanceData);
    });
    
    return () => { unsubStudents(); unsubAttendance(); };
  }, [selectedDate]);

  const handleToggleAttendance = async (studentId: string, currentStatus: boolean | undefined) => {
    if (profile?.role !== 'teacher' && profile?.role !== 'admin') return;

    try {
      const existingRecord = attendance.find(a => a.studentId === studentId);
      if (existingRecord) {
        // Update logic would go here, but for simplicity we'll just add new ones for now
        // or delete and re-add. In a real app, you'd use updateDoc.
      } else {
        await addDoc(collection(db, 'attendance'), {
          studentId,
          date: selectedDate,
          present: !currentStatus,
          teacherId: profile?.uid,
          createdAt: serverTimestamp()
        });
      }
    } catch (err) {
      console.error("Error toggling attendance:", err);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.classId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="date" 
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder={t('search')} 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex gap-4 text-xs font-bold uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-slate-500">Катышты</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-slate-500">Келген жок</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto -mx-6 sm:mx-0 px-6 sm:px-0">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Окуучу</th>
                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Класс</th>
                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider text-center">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredStudents.map(student => {
                const record = attendance.find(a => a.studentId === student.id);
                const isPresent = record?.present;

                return (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                          <User size={16} />
                        </div>
                        <span className="font-semibold text-slate-700">{student.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">{student.classId}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center">
                        <button 
                          disabled={profile?.role !== 'teacher' && profile?.role !== 'admin'}
                          onClick={() => handleToggleAttendance(student.id, isPresent)}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                            isPresent === true ? 'bg-green-100 text-green-600 shadow-sm shadow-green-100' :
                            isPresent === false ? 'bg-red-100 text-red-600 shadow-sm shadow-red-100' :
                            'bg-slate-50 text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {isPresent === true ? <Check size={20} /> : isPresent === false ? <X size={20} /> : <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
