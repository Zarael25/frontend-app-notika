export type Term = 1 | 2 | 3;
export type Category = {
  code: 'practice' | 'exam'; maxPoints: number; averageVisible: boolean;
};
export type Course = { grade: number; section: string; shift: string };
export type Subject = {
  subjectId?:string;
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
  publishedAt?:number;
  maximum: number;
} & (
  | { status: 'pending'; score: null }
  | { status?: 'published' | 'new' | 'updated'; score: number }
);

export type Notice = {
  gradeSeat?:string;
  message?:string;
  subjectName?:string;
  term: Term;
  id: string;
  subjectId: Subject['id'];
  kind: 'grade' | 'update' | 'average' | 'announcement';
  title: string;
  date: string;
  publishedAt?:number;
  read?: boolean;
};


type PublishedCategory = {
  code:string; maxPoints:number; average?:number;
  activities:{id:string;code:string;title:string;maxScore:number;score:number;publishedAt:string}[];
};
const dates=new Intl.DateTimeFormat('es-BO',{timeZone:'America/La_Paz',dateStyle:'medium'});

export function getTermData(term:Term,subject:Subject,periodId:string,value:unknown) {
  const page=value as {classEnrollmentId:string;periodId:string;categories:PublishedCategory[]};
  if(page?.classEnrollmentId!==subject.id || page.periodId!==periodId ||
    !Array.isArray(page.categories) || page.categories.length!==subject.categories.length)
    throw Error('Consulta de notas incompatible');
  const activities:Activity[]=[];
  const ids=new Set<string>();
  const categories=subject.categories.map(category=>{
    const rows=page.categories.filter(row=>row.code===category.code);
    const row=rows[0];
    const maximum=category.maxPoints;
    if(rows.length!==1 || row.maxPoints!==maximum || !Number.isFinite(maximum) || maximum<=0 ||
      !Array.isArray(row.activities))throw Error('Categoría incompatible');
    const practice=category.code==='practice';
    const type=practice?'Práctico':'Examen';
    for(const item of [...row.activities].sort((a,b)=>a.code.localeCompare(b.code,'es',{numeric:true}))){
      if(!item.id || ids.has(item.id) || !item.code || !item.title || !Number.isFinite(item.score) ||
        !Number.isFinite(item.maxScore) || item.score<1 || item.score>item.maxScore ||
        !Number.isFinite(Date.parse(item.publishedAt)))throw Error('Nota publicada inválida');
      ids.add(item.id);
      activities.push({term,id:item.id,type,title:item.code+' · '+item.title,
        date:dates.format(new Date(item.publishedAt)),maximum:item.maxScore,score:item.score,
        publishedAt:Date.parse(item.publishedAt)});
    }
    const average=row.average;
    const points=category.averageVisible===true && row.activities.length>0 &&
      typeof average==='number' && Number.isFinite(average) && average>=1 && average<=maximum ? average:null;
    return {type,label:practice?'Prácticos':'Exámenes',maximum,points};
  });
  const subtotal=categories.length===2 && new Set(categories.map(c=>c.type)).size===2 &&
    categories.every(c=>c.points!==null) ? categories.reduce((sum,c)=>sum+(c.points??0),0):null;
  const grades=[...activities].sort((a,b)=>(b.publishedAt??0)-(a.publishedAt??0));
  return {term,subject,activities,grades,notices:[] as Notice[],categories,subtotal};
}
export type TermData=ReturnType<typeof getTermData>;
