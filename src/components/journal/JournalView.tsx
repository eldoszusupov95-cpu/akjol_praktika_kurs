import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { collection, query, onSnapshot, where, orderBy, addDoc, serverTimestamp, writeBatch, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Grade, Student, UserProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Plus, Search, Calendar, BookOpen, User, ChevronRight, ChevronLeft } from 'lucide-react';

export function JournalView() {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [selectedClass, setSelectedClass] = useState('11-А');
  const [selectedSubject, setSelectedSubject] = useState('Математика');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [newScore, setNewScore] = useState(5);
  const [comment, setComment] = useState('');

  // Generate class list 1-11 A, B
  const classes = [];
  for (let i = 1; i <= 11; i++) {
    classes.push(`${i}-А`, `${i}-Б`);
  }

  const [attendance, setAttendance] = useState<any[]>([]);

  useEffect(() => {
    setLoading(true);
    const sq = query(collection(db, 'students'), where('classId', '==', selectedClass));
    const gq = query(collection(db, 'grades'), where('subject', '==', selectedSubject), orderBy('date', 'desc'));
    const aq = query(collection(db, 'attendance'), where('classId', '==', selectedClass));

    const unsubStudents = onSnapshot(sq, (snapshot) => {
      const studentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
      setStudents(studentsData);
      setLoading(false);
    });

    const unsubGrades = onSnapshot(gq, (snapshot) => {
      const gradesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Grade));
      setGrades(gradesData);
    });

    const unsubAttendance = onSnapshot(aq, (snapshot) => {
      const attendanceData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAttendance(attendanceData);
    });

    return () => { unsubStudents(); unsubGrades(); unsubAttendance(); };
  }, [selectedClass, selectedSubject]);

  const getStudentAttendance = (studentId: string) => {
    return attendance.filter(a => a.studentId === studentId);
  };

  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceStatus, setAttendanceStatus] = useState<Record<string, 'present' | 'absent'>>({});

  const handleMarkAttendance = async () => {
    setLoading(true);
    try {
      const batch = writeBatch(db);
      students.forEach(student => {
        const status = attendanceStatus[student.id] || 'present';
        const attRef = doc(collection(db, 'attendance'));
        batch.set(attRef, {
          studentId: student.id,
          classId: selectedClass,
          date: attendanceDate,
          status,
          createdAt: serverTimestamp()
        });
      });
      await batch.commit();
      setIsAttendanceModalOpen(false);
      setAttendanceStatus({});
    } catch (error) {
      console.error("Error marking attendance:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    try {
      await addDoc(collection(db, 'grades'), {
        studentId: selectedStudent.id,
        subject: selectedSubject,
        score: newScore,
        comment,
        date: new Date().toISOString(),
        teacherId: profile?.uid,
        createdAt: serverTimestamp()
      });
      setIsModalOpen(false);
      setComment('');
    } catch (err) {
      console.error("Error adding grade:", err);
    }
  };

  const getStudentGrades = (studentId: string) => {
    return grades.filter(g => g.studentId === studentId);
  };

  const calculateAverage = (studentId: string) => {
    const studentGrades = getStudentGrades(studentId);
    if (studentGrades.length === 0) return 0;
    const sum = studentGrades.reduce((acc, g) => acc + g.score, 0);
    return (sum / studentGrades.length).toFixed(1);
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <BookOpen size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{t('journal')}</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{selectedSubject} • {selectedClass}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => setIsAttendanceModalOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-all"
          >
            <Calendar size={16} />
            Катышуу
          </button>
          <select 
            className="px-4 py-2 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-600 focus:ring-2 focus:ring-indigo-500"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            {classes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select 
            className="px-4 py-2 bg-slate-50 border-none rounded-xl text-sm font-bold text-slate-600 focus:ring-2 focus:ring-indigo-500"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="Математика">Математика</option>
            <option value="Кыргыз тили">Кыргыз тили</option>
            <option value="Англис тили">Англис тили</option>
            <option value="Тарых">Тарых</option>
            <option value="Физика">Физика</option>
            <option value="Химия">Химия</option>
            <option value="Биология">Биология</option>
          </select>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder={t('search')}
              className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-bottom border-slate-100">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">№</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('fullName')}</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('average')}</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Катышуу</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Акыркы баалар</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Аракет</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredStudents.length > 0 ? filteredStudents.map((student, index) => (
                <tr key={student.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-6 py-4 text-sm text-slate-400 font-mono">{index + 1}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 text-xs font-bold">
                        {student.name.charAt(0)}
                      </div>
                      <span className="font-bold text-slate-700">{student.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-xs font-bold ${
                      Number(calculateAverage(student.id)) >= 4 ? 'bg-green-50 text-green-600' :
                      Number(calculateAverage(student.id)) >= 3 ? 'bg-amber-50 text-amber-600' :
                      'bg-red-50 text-red-600'
                    }`}>
                      {calculateAverage(student.id)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      {getStudentAttendance(student.id).slice(-5).map((att, i) => (
                        <div 
                          key={i}
                          title={att.date}
                          className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black ${
                            att.status === 'present' ? 'bg-green-100 text-green-600' : 'bg-rose-100 text-rose-600'
                          }`}
                        >
                          {att.status === 'present' ? '+' : 'Н'}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {getStudentGrades(student.id).slice(0, 5).map(grade => (
                        <div 
                          key={grade.id}
                          title={grade.comment}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border ${
                            grade.score >= 4 ? 'bg-green-50 text-green-600 border-green-100' :
                            grade.score === 3 ? 'bg-amber-50 text-amber-600 border-amber-100' :
                            'bg-red-50 text-red-600 border-red-100'
                          }`}
                        >
                          {grade.score}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => { setSelectedStudent(student); setIsModalOpen(true); }}
                      className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                      <Plus size={18} />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <User size={48} className="mb-4 opacity-20" />
                      <p className="text-sm font-bold uppercase tracking-widest">Бул класста окуучулар табылган жок</p>
                      <p className="text-xs mt-2">Админ панелден маалыматтарды кошуңуз же класс тандаңыз</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-md p-8 rounded-3xl shadow-2xl"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                <User size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold">{selectedStudent.name}</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{selectedSubject} • {selectedClass}</p>
              </div>
            </div>

            <form onSubmit={handleAddGrade} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Баа тандаңыз</label>
                <div className="flex gap-2">
                  {[2, 3, 4, 5].map(num => (
                    <button 
                      key={num}
                      type="button"
                      onClick={() => setNewScore(num)}
                      className={`flex-1 py-4 rounded-xl font-bold transition-all ${
                        newScore === num 
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                          : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Комментарий</label>
                <textarea 
                  className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 min-h-[100px] text-sm"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Кошумча маалымат..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                >
                  {t('cancel')}
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {isAttendanceModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2.5rem] p-8 w-full max-w-2xl shadow-2xl"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black text-slate-800 italic uppercase tracking-tighter">Катышууну белгилөө: {selectedClass}</h3>
              <button onClick={() => setIsAttendanceModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                <Plus size={24} className="rotate-45 text-slate-400" />
              </button>
            </div>

            <div className="mb-6">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Күнү</label>
              <input 
                type="date" 
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="max-h-[400px] overflow-y-auto space-y-2 mb-8 pr-2 custom-scrollbar">
              {students.map(student => (
                <div key={student.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <span className="font-bold text-slate-700">{student.name}</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setAttendanceStatus(prev => ({ ...prev, [student.id]: 'present' }))}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        (attendanceStatus[student.id] || 'present') === 'present' 
                          ? 'bg-green-600 text-white shadow-lg shadow-green-100' 
                          : 'bg-white text-slate-400 border border-slate-100'
                      }`}
                    >
                      Келди
                    </button>
                    <button 
                      onClick={() => setAttendanceStatus(prev => ({ ...prev, [student.id]: 'absent' }))}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        attendanceStatus[student.id] === 'absent' 
                          ? 'bg-rose-600 text-white shadow-lg shadow-rose-100' 
                          : 'bg-white text-slate-400 border border-slate-100'
                      }`}
                    >
                      Келген жок
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={handleMarkAttendance}
              disabled={loading}
              className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black italic uppercase tracking-tighter hover:shadow-xl hover:shadow-indigo-100 transition-all disabled:opacity-50"
            >
              {loading ? 'Жүктөлүүдө...' : 'Сактоо'}
            </button>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
