import { createContext, useContext } from 'react';
import type { Category, Course, Subject, Term } from './demo';

type ResponseData = {
  institution: { name: string };
  academicYear: number;
  selectedPeriodId: string;
  currentPeriodId: string;
  periods: { id: string; ordinal: Term; available: boolean }[];
  enrollments: {
    course: Course;
    classes: { classEnrollmentId: string; subject: { id:string; name: string }; categories: Category[] }[];
  }[];
};

export function readContext(value: unknown) {
  const data = value as ResponseData;
  const selected = data.periods.find(p => p.id === data.selectedPeriodId);
  const current = data.periods.find(p => p.id === data.currentPeriodId);
  if (!current || !selected?.available || !data.institution.name || !data.academicYear ||
      data.periods.length !== 3 || data.periods.some((p, i) =>
        p.ordinal !== i + 1 || p.available !== (p.ordinal <= current.ordinal)))
    throw new Error('Contexto incompleto');
  const subjects = data.enrollments.flatMap(({ course, classes }) =>
    classes.map(({ classEnrollmentId, subject, categories }): Subject => {
      const name = subject.name;
      const design = /diseño/i.test(name);
      const systems = /sistemas/i.test(name);
      const electronics = /electrónica/i.test(name);
      return {
        id: classEnrollmentId, subjectId:subject.id, course, categories, name,
        icon: design ? 'color-palette-outline' : systems ? 'desktop-outline' :
          electronics ? 'hardware-chip-outline' : 'book-outline',
        color: design ? 'violet' : electronics ? 'lime' : 'cyan',
      };
    }));
  return { ...data, subjects, term: selected.ordinal };
}

export type Academic = ReturnType<typeof readContext>;
export const AcademicContext = createContext<Academic | null>(null);
export function useAcademic() {
  const context = useContext(AcademicContext);
  if (!context) throw new Error('Falta el contexto académico');
  return context;
}
