import type { Subject, TermData } from './demo';

export type Results=Record<string,TermData|null|undefined>;

export function homeGrades(subjects:Subject[],results:Results,term:number){
  const pages=subjects.map(s=>results[s.id]);
  const published=pages.flatMap((page,i)=>page?.term===term && page.subject.id===subjects[i].id
    ?page.grades.map(grade=>({...grade,subject:page.subject})):[]);
  return {
    loading:pages.some(page=>page===undefined),
    failed:pages.some(page=>page===null),
    recent:published.sort((a,b)=>(b.publishedAt??0)-(a.publishedAt??0)).slice(0,3),
  };
}
