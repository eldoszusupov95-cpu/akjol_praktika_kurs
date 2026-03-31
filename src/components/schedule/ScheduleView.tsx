import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, BookOpen, MapPin, ChevronRight, ChevronLeft } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const DAYS = ['Дүйшөмбү', 'Шейшембү', 'Шаршембү', 'Бейшембү', 'Жума', 'Ишембү'];

const SCHEDULE_DATA: Record<string, any[]> = {
  'Дүйшөмбү': [
    { time: '08:00 - 08:45', subject: 'Математика', teacher: 'Айбек Касымов', room: '302' },
    { time: '08:55 - 09:40', subject: 'Кыргыз тили', teacher: 'Гүлнара Мамытова', room: '205' },
    { time: '09:50 - 10:35', subject: 'Физика', teacher: 'Бакыт Токтосунов', room: '410' },
    { time: '10:55 - 11:40', subject: 'Тарых', teacher: 'Динара Осмонова', room: '101' },
  ],
  'Шейшембү': [
    { time: '08:00 - 08:45', subject: 'Англис тили', teacher: 'Лола Темирова', room: '208' },
    { time: '08:55 - 09:40', subject: 'Химия', teacher: 'Мирлан Абдыкадыров', room: '405' },
    { time: '09:50 - 10:35', subject: 'Биология', teacher: 'Нургүл Жумаева', room: '301' },
  ],
  // Add more if needed
};

export function ScheduleView() {
  const { t } = useLanguage();
  const [selectedDay, setSelectedDay] = useState('Дүйшөмбү');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Calendar size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Сабактардын жүгүртмөсү</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">2025-2026 окуу жылы</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {DAYS.map(day => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`px-6 py-3 rounded-2xl font-bold text-sm transition-all whitespace-nowrap ${
              selectedDay === day 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                : 'bg-white text-slate-500 border border-slate-100 hover:bg-slate-50'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {(SCHEDULE_DATA[selectedDay] || []).map((lesson, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 group hover:border-indigo-200 transition-all"
          >
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex flex-col items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
                <Clock size={20} className="mb-1" />
                <span className="text-[10px] font-black leading-tight text-center">{lesson.time.split(' - ')[0]}</span>
              </div>
              <div>
                <h4 className="text-lg font-black text-slate-800 group-hover:text-indigo-600 transition-colors">{lesson.subject}</h4>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                    <BookOpen size={14} />
                    <span>{lesson.teacher}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                    <MapPin size={14} />
                    <span>{lesson.room}-кабинет</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-slate-50 rounded-xl text-[10px] font-black text-slate-400 uppercase tracking-widest">
                45 мүнөт
              </div>
              <button className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <ChevronRight size={20} />
              </button>
            </div>
          </motion.div>
        ))}
        {(!SCHEDULE_DATA[selectedDay] || SCHEDULE_DATA[selectedDay].length === 0) && (
          <div className="py-20 text-center bg-white rounded-[2rem] border border-dashed border-slate-200 text-slate-400">
            Бул күнү сабактар жок
          </div>
        )}
      </div>
    </motion.div>
  );
}
