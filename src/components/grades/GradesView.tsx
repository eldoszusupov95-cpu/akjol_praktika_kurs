import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, where } from 'firebase/firestore';
import { Plus, BookOpen, User, Calendar } from 'lucide-react';
import { db } from '../../firebase';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Grade, Student } from '../../types';

export function GradesView() {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('Математика');
  const [selectedScore, setSelectedScore] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (profile?.role === 'student') {
      const q = query(collection(db, 'grades'), where('studentId', '==', profile.uid));
      return onSnapshot(q, (snapshot) => {
        const gradesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Grade));
        setGrades(gradesData);
      });
    } else {
      const q = query(collection(db, 'grades'));
      const sq = query(collection(db, 'students'));
      
      const unsubGrades = onSnapshot(q, (snapshot) => {
        const gradesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Grade));
        setGrades(gradesData);
      });
      
      const unsubStudents = onSnapshot(sq, (snapshot) => {
        const studentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
        setStudents(studentsData);
      });
      
      return () => { unsubGrades(); unsubStudents(); };
    }
  }, [profile]);

  const handleAddGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'grades'), {
        studentId: selectedStudent,
        subject: selectedSubject,
        score: selectedScore,
        comment,
        date: new Date().toISOString(),
        teacherId: profile?.uid,
        createdAt: serverTimestamp()
      });
      setIsGradeModalOpen(false);
      setComment('');
    } catch (err) {
      console.error("Error adding grade:", err);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-slate-800">{t('grades')}</h3>
        {(profile?.role === 'teacher' || profile?.role === 'admin') && (
          <button 
            onClick={() => setIsGradeModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            <Plus size={18} />
            Баа коюу
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {grades.length > 0 ? grades.map(grade => (
          <div key={grade.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-indigo-200 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                <BookOpen size={20} />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">{grade.subject}</h4>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(grade.date).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              {grade.comment && (
                <p className="hidden md:block text-sm text-slate-400 italic">"{grade.comment}"</p>
              )}
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold shadow-sm ${
                grade.score >= 4 ? 'bg-green-50 text-green-600 border border-green-100' :
                grade.score === 3 ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                'bg-red-50 text-red-600 border border-red-100'
              }`}>
                {grade.score}
              </div>
            </div>
          </div>
        )) : (
          <div className="text-center py-20 text-slate-400 bg-white rounded-3xl border border-dashed border-slate-200">
            Баалар азырынча жок...
          </div>
        )}
      </div>

      {isGradeModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-md p-8 rounded-3xl shadow-2xl"
          >
            <h3 className="text-xl font-bold mb-6">Баа коюу</h3>
            <form onSubmit={handleAddGrade} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Окуучу</label>
                <select 
                  required
                  className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                >
                  <option value="">Окуучуну тандаңыз</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.classId})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Предмет</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                >
                  <option value="Математика">Математика</option>
                  <option value="Кыргыз тили">Кыргыз тили</option>
                  <option value="Англис тили">Англис тили</option>
                  <option value="Тарых">Тарых</option>
                  <option value="Физика">Физика</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Баа</label>
                <div className="flex gap-2">
                  {[2, 3, 4, 5].map(num => (
                    <button 
                      key={num}
                      type="button"
                      onClick={() => setSelectedScore(num)}
                      className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                        selectedScore === num 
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
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Комментарий</label>
                <textarea 
                  className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 min-h-[100px]"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Кошумча маалымат..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsGradeModalOpen(false)}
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
    </motion.div>
  );
}
