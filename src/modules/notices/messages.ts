import type {Notice,Subject,Term} from '../dashboard/demo';

type Row={id:string;kind:'grades'|'announcement';subjectId?:string;subject:string;
  gradeTarget?:{periodId:string;classEnrollmentId:string};
  title:string;message:string;deliveredAt:string;readAt:string|null};
const dates=new Intl.DateTimeFormat('es-BO',{timeZone:'America/La_Paz',dateStyle:'short',timeStyle:'short'});
export function readMessages(value:unknown,periodId:string,term:Term,subjects:Subject[]):Notice[]{
  const data=value as {periodId:string;items:Row[];periodUnreadCount:number};
  if(data?.periodId!==periodId || !Array.isArray(data.items))throw Error('Trimestre incorrecto');
  const seen=new Set<string>();
  const notices=data.items.map((row):Notice=>{
    if(!row.id || seen.has(row.id) || !['announcement','grades'].includes(row.kind) ||
      typeof row.message!=='string' || !row.message || typeof row.title!=='string' ||
      typeof row.subject!=='string' || !Number.isFinite(Date.parse(row.deliveredAt)))throw Error('Aviso no válido');
    seen.add(row.id);
    const destination=row.gradeTarget;
    const seat=row.kind==='grades' && destination?.periodId===periodId ?
      subjects.find(s=>s.id===destination.classEnrollmentId && !!s.subjectId && s.subjectId===row.subjectId):undefined;
    return {id:row.id,term,title:row.title,message:row.message,read:!!row.readAt,
      gradeSeat:seat?.id,
      kind:row.kind==='announcement'?'announcement':'grade',subjectName:row.subject,
      subjectId:subjects.find(s=>s.subjectId && s.subjectId===row.subjectId)?.id ?? 'history:'+(row.subjectId||row.subject),
      date:dates.format(new Date(row.deliveredAt))};
  });
  if(notices.filter(n=>!n.read).length!==data.periodUnreadCount)throw Error('Conteo inconsistente');
  return notices;
}

export function inboxView(items:Notice[],subjectId:string|null,checked:ReadonlySet<string>){
  const visible=items.filter(item=>!subjectId || item.subjectId===subjectId);
  const unread=visible.filter(item=>!item.read);
  return {visible,unread,selected:unread.filter(item=>checked.has(item.id)),
    periodUnread:items.filter(item=>!item.read).length};
}
