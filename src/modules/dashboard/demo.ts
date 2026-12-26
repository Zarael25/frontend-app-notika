import settings from './demo-admin.json';

export const terms = [1, 2, 3] as const;
export type Term = typeof terms[number];
export const currentTerm = terms.find(term => term === settings.currentTerm) ?? 1;

export const student = {
  name: 'Sofía',
  surname: 'Fernández',
  email: 'sofia@colegio.example',
  school: 'San José',
  course: '5.º',
  section: 'A',
  shift: 'Mañana',
  year: 2026,
};

export const subjects = [
  { id: 'computing', name: 'Informática', icon: 'desktop-outline', color: 'cyan' },
  { id: 'math', name: 'Matemáticas', icon: 'calculator-outline', color: 'violet' },
  { id: 'language', name: 'Lenguaje', icon: 'book-outline', color: 'lime' },
  { id: 'science', name: 'Ciencias Naturales', icon: 'leaf-outline', color: 'disabled' },
] as const;
export type Subject = typeof subjects[number];
// Sample category results are independent of the scale of each activity.
const results = {
  1: { practice: 32, exam: 36, practiceMax: 40, examMax: 45 },
  2: { practice: 34, exam: 39, practiceMax: 40, examMax: 45 },
  3: { practice: 38, exam: 42, practiceMax: 40, examMax: 45 },
};

// Newest publications first. Notices are sent separately by the teacher.
export type Activity = {
  id: string;
  term: Term;
  title: string;
  type: 'Práctico' | 'Examen';
  date: string;
  maximum: number;
} & (
  | { status: 'pending'; score: null }
  | { status?: 'published' | 'new' | 'updated'; score: number }
);

const computingGrades: Activity[] = [
  { term: 3, id: 'e3', title: 'Proyecto final', type: 'Examen', date: '20 nov', score: 42, maximum: 45 },
  { term: 3, id: 'p4', title: 'Sitio web', type: 'Práctico', date: '15 nov', score: 38, maximum: 40 },
  { term: 2, id: 'e2', title: 'Bases de datos', type: 'Examen', date: '14 ago', score: 39, maximum: 45 },
  { term: 2, id: 'p3', title: 'Modelo de datos', type: 'Práctico', date: '12 ago', score: 34, maximum: 40 },
  { term: 1, id: 'p5', title: 'Programación básica', type: 'Práctico', date: '26 mar', status: 'pending', score: null, maximum: 40 },
  { term: 1, id: 'p2', title: 'Diseño de interfaces', type: 'Práctico', date: '24 mar', status: 'new', score: 36, maximum: 40 },
  { term: 1, id: 'e1', title: 'Lógica de programación', type: 'Examen', date: '21 mar', status: 'updated', score: 36, maximum: 45 },
  { term: 1, id: 'p1', title: 'Diagramas de flujo', type: 'Práctico', date: '18 mar', score: 28, maximum: 40 },
];

const activitiesBySubject: Record<Subject['id'], Activity[]> = {
  computing: computingGrades,
  math: [
    { term: 1, id: 'm2', title: 'Ecuaciones lineales', type: 'Examen', date: '23 mar', status: 'updated', score: 41, maximum: 45 },
    { term: 1, id: 'm1', title: 'Expresiones algebraicas', type: 'Práctico', date: '14 mar', score: 37, maximum: 40 },
    { term: 2, id: 'm3', title: 'Sistemas de ecuaciones', type: 'Práctico', date: '10 ago', score: 35, maximum: 40 },
  ],
  language: [
    { term: 1, id: 'l1', title: 'Comprensión lectora', type: 'Práctico', date: '20 mar', score: 0, maximum: 40 },
  ],
  science: [],
};

export type Notice = {
  term: Term;
  id: string;
  subjectId: Subject['id'];
  kind: 'grade' | 'update' | 'average' | 'announcement';
  title: string;
  date: string;
  read?: boolean;
};

// These are independent deliveries, not events inferred from changes to grades.
const deliveries: Notice[] = [
  { term: 3, id: 'n4', subjectId: 'computing', kind: 'grade', title: 'Se publicó la nota del proyecto final.', date: '21 nov' },
  { term: 2, id: 'n3', subjectId: 'computing', kind: 'grade', title: 'Ya puedes revisar el examen de Bases de datos.', date: '15 ago' },
  { term: 1, id: 'n2', subjectId: 'computing', kind: 'grade', title: 'Ya puedes consultar tu nota de Diseño de interfaces.', date: '25 mar' },
  { term: 1, id: 'n5', subjectId: 'math', kind: 'update', title: 'Se actualizó tu nota de Ecuaciones lineales.', date: '24 mar' },
  { term: 1, id: 'n6', subjectId: 'language', kind: 'announcement', title: 'Trae tu libro de lectura a la próxima clase.', date: '23 mar' },
  { term: 1, id: 'n1', subjectId: 'computing', kind: 'grade', title: 'Se publicó el resultado de Lógica de programación.', date: '22 mar', read: true },
];

if (settings.firstPracticeNoticeSent && settings.terms[1].publishPractice) {
  deliveries.unshift({ term: 1, id: 'n7', subjectId: 'computing', kind: 'average',
    title: 'Ya puedes consultar tu promedio de prácticos.', date: '27 mar' });
}

export function getTermData(term: Term, subject: Subject = subjects[0]) {
  if (term > currentTerm) throw new RangeError('Trimestre no habilitado');
  // Only the computing class has demo averages configured.
  const policy = subject.id === 'computing' ? settings.terms[term] : null;
  const result = results[term];
  const practice = policy?.publishPractice ? result.practice : null;
  const exam = policy?.publishExam ? result.exam : null;
  const activities = activitiesBySubject[subject.id].filter(activity => activity.term === term);
  return {
    term,
    subject,
    activities,
    grades: activities.filter(activity => activity.score !== null),
    notices: deliveries.filter(notice => notice.term === term),
    categories: [
      { label: 'Prácticos', type: 'Práctico', points: practice, maximum: result.practiceMax },
      { label: 'Exámenes', type: 'Examen', points: exam, maximum: result.examMax },
    ],
    subtotal: practice !== null && exam !== null ? practice + exam : null,
  };
}

export type TermData = ReturnType<typeof getTermData>;
