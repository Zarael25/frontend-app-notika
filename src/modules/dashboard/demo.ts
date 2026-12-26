export type Term = 1 | 2 | 3;
export type Category = {
  code: 'practice' | 'exam'; maxPoints: number; averageVisible: boolean;
};
export type Course = { grade: number; section: string; shift: string };
export type Subject = {
  id: string; name: string; course: Course; categories: Category[];
  icon: 'book-outline' | 'desktop-outline' | 'hardware-chip-outline' | 'color-palette-outline';
  color: 'cyan' | 'violet' | 'lime';
};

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

export type Notice = {
  term: Term;
  id: string;
  subjectId: Subject['id'];
  kind: 'grade' | 'update' | 'average' | 'announcement';
  title: string;
  date: string;
  read?: boolean;
};


// Temporary samples for M04.08.1. Never infer publication or calculate real grades here.
export function getTermData(term: Term, subject: Subject, subjects: Subject[]) {
  const activities: Activity[] = [];
  const categories = subject.categories.map(category => {
    const practice = category.code === 'practice';
    const maximum = category.maxPoints;
    const score = Math.max(1, Math.round(maximum * (0.65 + term * 0.07)));
    const type = practice ? 'Práctico' : 'Examen';
    activities.push({
      term, id: subject.id + term + category.code, type,
      title: type + ' de ejemplo', date: 'Simulación', maximum, score,
    });
    return {
      type, label: practice ? 'Prácticos' : 'Exámenes', maximum,
      points: category.averageVisible ? score : null,
    };
  });
  const notices: Notice[] = subjects.map(item => ({
    term, id: item.id + ':' + term, subjectId: item.id, kind: item.categories.length ? 'grade' : 'announcement',
    title: 'Aviso de ejemplo del trimestre ' + term, date: 'Simulación',
  }));
  const subtotal = categories.length === 2 && categories.every(c => c.points !== null)
    ? categories.reduce((sum, c) => sum + (c.points ?? 0), 0) : null;
  return { term, subject, activities, grades: activities.filter(a => a.score !== null), notices, categories, subtotal };
}
export type TermData = ReturnType<typeof getTermData>;
