import { collection, writeBatch, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const KYRGYZ_FIRST_NAMES_MALE = [
  'Азамат', 'Бакыт', 'Нурлан', 'Эрмек', 'Данияр', 'Айбек', 'Улан', 'Мирлан', 'Талант', 'Руслан',
  'Канат', 'Адилет', 'Тилек', 'Элдар', 'Максат', 'Арген', 'Бексултан', 'Ислам', 'Алишер', 'Санжар'
];

const KYRGYZ_FIRST_NAMES_FEMALE = [
  'Айнура', 'Гүлнара', 'Динара', 'Нургүл', 'Чолпон', 'Айпери', 'Мээрим', 'Жылдыз', 'Бактыгүл', 'Элмира',
  'Каныкей', 'Айжамал', 'Сайкал', 'Бегимай', 'Айдай', 'Нурайым', 'Айбике', 'Сезим', 'Малика', 'Арууке'
];

const KYRGYZ_LAST_NAMES = [
  'Абдыкадыров', 'Исмаилов', 'Касымов', 'Мамытов', 'Токтосунов', 'Осмонов', 'Жумаев', 'Темиров', 'Садыков', 'Бакиров',
  'Асанов', 'Усенов', 'Султанов', 'Рахимов', 'Алиев', 'Ибраимов', 'Курманов', 'Ташматов', 'Эргешов', 'Маматов'
];

const SUBJECTS = [
  'Математика', 'Кыргыз тили', 'Англис тили', 'Тарых', 'Физика', 'Химия', 'Биология', 
  'География', 'Информатика', 'Дене тарбия', 'Сүрөт', 'Музыка'
];

const CLASSES = ['11-А', '11-Б', '10-А', '10-Б', '9-А', '9-Б'];

function generateName(isMale: boolean) {
  const firstName = isMale 
    ? KYRGYZ_FIRST_NAMES_MALE[Math.floor(Math.random() * KYRGYZ_FIRST_NAMES_MALE.length)]
    : KYRGYZ_FIRST_NAMES_FEMALE[Math.floor(Math.random() * KYRGYZ_FIRST_NAMES_FEMALE.length)];
  
  let lastName = KYRGYZ_LAST_NAMES[Math.floor(Math.random() * KYRGYZ_LAST_NAMES.length)];
  
  if (!isMale) {
    if (lastName.endsWith('ов')) lastName = lastName.replace('ов', 'ова');
    if (lastName.endsWith('ев')) lastName = lastName.replace('ев', 'ева');
  }
  
  return `${lastName} ${firstName}`;
}

export async function seedDatabase() {
  const batch = writeBatch(db);
  
  // 1. Seed Teachers (40 teachers)
  for (let i = 1; i <= 40; i++) {
    const isMale = Math.random() > 0.7; // More female teachers usually
    const name = generateName(isMale);
    const login = `teacher_${i}`;
    const userId = `t_${i}_${Math.random().toString(36).substr(2, 9)}`;
    
    const userRef = doc(db, 'users', userId);
    batch.set(userRef, {
      uid: userId,
      name,
      email: `${login}@school.kg`,
      role: 'teacher',
      phone: `+996 555 ${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: serverTimestamp()
    });
    
    const teacherRef = doc(db, 'teachers', userId);
    batch.set(teacherRef, {
      id: userId,
      name,
      subjects: [SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)]],
      experience: Math.floor(2 + Math.random() * 25),
      email: `${login}@school.kg`
    });
  }

  // 2. Seed Students (15 per class, 6 classes = 90 students)
  let studentCounter = 1;
  for (const className of CLASSES) {
    for (let i = 1; i <= 15; i++) {
      const isMale = Math.random() > 0.5;
      const name = generateName(isMale);
      const login = `student_${studentCounter}`;
      const userId = `s_${studentCounter}_${Math.random().toString(36).substr(2, 9)}`;
      
      const userRef = doc(db, 'users', userId);
      batch.set(userRef, {
        uid: userId,
        name,
        email: `${login}@school.kg`,
        role: 'student',
        phone: `+996 700 ${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: serverTimestamp()
      });
      
      const studentRef = doc(db, 'students', userId);
      batch.set(studentRef, {
        id: userId,
        name,
        classId: className,
        parentName: generateName(Math.random() > 0.5),
        parentPhone: `+996 777 ${Math.floor(100000 + Math.random() * 900000)}`,
        address: 'Бишкек ш., Чуй пр. ' + Math.floor(1 + Math.random() * 200)
      });
      
      studentCounter++;
      
      // 3. Seed some random grades and attendance for each student
      for (let j = 0; j < 5; j++) {
        const gradeRef = doc(collection(db, 'grades'));
        batch.set(gradeRef, {
          studentId: userId,
          subject: SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)],
          score: Math.floor(Math.random() * 4) + 2, // 2 to 5
          comment: 'Жакшы',
          date: new Date(Date.now() - Math.random() * 1000000000).toISOString(),
          teacherId: 'system',
          createdAt: serverTimestamp()
        });
      }

      for (let k = 0; k < 10; k++) {
        const attendanceRef = doc(collection(db, 'attendance'));
        batch.set(attendanceRef, {
          studentId: userId,
          classId: className,
          date: new Date(Date.now() - k * 86400000).toISOString().split('T')[0],
          status: Math.random() > 0.1 ? 'present' : 'absent',
          teacherId: 'system',
          createdAt: serverTimestamp()
        });
      }
    }
  }

  await batch.commit();
  console.log('Database seeded successfully!');
}
