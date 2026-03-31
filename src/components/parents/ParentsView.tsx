import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { Student, Grade, AttendanceRecord } from '../../types';
import { User, BookOpen, Calendar, TrendingUp, Award, Clock, AlertCircle } from 'lucide-react';

export function ParentsView() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.classId) return;

    // In a real app, we'd link parents to specific student IDs.
    // For now, we show all students in the parent's registered class.
    const q = query(collection(db, 'users'), where('classId', '==', profile.classId), where('role', '==', 'student'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const studentData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
      setStudents(studentData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile?.classId]);

  useEffect(() => {
    if (students.length === 0) return;

    const studentIds = students.map(s => s.id);
    const gradesQ = query(collection(db, 'grades'), where('studentId', 'in', studentIds), orderBy('createdAt', 'desc'));
    const unsubscribeGrades = onSnapshot(gradesQ, (snapshot) => {
      setGrades(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Grade)));
    });

    const attendanceQ = query(collection(db, 'attendance'), where('studentId', 'in', studentIds), orderBy('date', 'desc'));
    const unsubscribeAttendance = onSnapshot(attendanceQ, (snapshot) => {
      setAttendance(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AttendanceRecord)));
    });

    return () => {
      unsubscribeGrades();
      unsubscribeAttendance();
    };
  }, [students]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-200">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center">
            <Award size={40} />
          </div>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">{t('parentView')}</h2>
            <p className="text-indigo-100 font-medium mt-1">{profile?.classId} классынын ата-энеси</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-100 border border-slate-100">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <TrendingUp size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-800">{t('childProgress')}</h3>
              </div>
            </div>

            <div className="space-y-6">
              {students.map(student => (
                <div key={student.id} className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-indigo-200 transition-all group">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-indigo-600 font-bold text-xl shadow-sm group-hover:shadow-md transition-all">
                      {student.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-slate-800">{student.fullName || student.name}</h4>
                      <div className="flex gap-4 mt-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                          <BookOpen size={14} className="text-indigo-600" />
                          Орточо балл: <span className="text-indigo-600">{(grades.filter(g => g.studentId === student.id).reduce((acc, curr) => acc + curr.value, 0) / (grades.filter(g => g.studentId === student.id).length || 1)).toFixed(1)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                          <Calendar size={14} className="text-indigo-600" />
                          Катышуу: <span className="text-indigo-600">{((attendance.filter(a => a.studentId === student.id && a.status === 'present').length / (attendance.filter(a => a.studentId === student.id).length || 1)) * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-100 border border-slate-100">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                <Clock size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Акыркы баалар</h3>
            </div>

            <div className="space-y-4">
              {grades.slice(0, 5).map(grade => (
                <div key={grade.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                      grade.value >= 4 ? 'bg-green-100 text-green-600' : 
                      grade.value === 3 ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'
                    }`}>
                      {grade.value}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{grade.subject}</p>
                      <p className="text-xs text-slate-400 font-medium">{new Date(grade.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  {grade.comment && (
                    <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-lg text-[10px] font-bold text-slate-500 border border-slate-100">
                      <AlertCircle size={12} />
                      {grade.comment}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-100 border border-slate-100">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Катышуу календары</h3>
            <div className="space-y-3">
              {attendance.slice(0, 10).map(record => (
                <div key={record.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${record.status === 'present' ? 'bg-green-500' : 'bg-rose-500'}`} />
                    <p className="text-xs font-bold text-slate-700">{new Date(record.date).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${
                    record.status === 'present' ? 'bg-green-100 text-green-600' : 'bg-rose-100 text-rose-600'
                  }`}>
                    {record.status === 'present' ? 'Келди' : 'Келген жок'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
