import test from 'node:test';
import assert from 'node:assert/strict';
import { readContext } from '../src/modules/dashboard/academic.ts';
import { getTermData } from '../src/modules/dashboard/demo.ts';
import { inboxView,readMessages } from '../src/modules/notices/messages.ts';

test('grade alert requires the current seat, subject and term even after transfer',()=>{
  const row={id:'notice',kind:'grades',subject:'Arte',subjectId:'art',message:'Aviso',title:'Notas',
    deliveredAt:'2026-01-01T12:00:00Z',readAt:null};
  const seat={id:'seat',subjectId:'art'};
  const target={classEnrollmentId:'seat',periodId:'term'};
  const parse=(gradeTarget,subject=seat)=>readMessages({periodId:'term',periodUnreadCount:1,
    items:[{...row,gradeTarget}]},'term',3,[subject])[0];
  assert.equal(parse(target).gradeSeat,'seat');
  assert.equal(parse(target).read,false);
  assert.equal(parse(undefined).gradeSeat,undefined);
  assert.equal(parse(target,{...seat,id:'new'}).gradeSeat,undefined);
  assert.equal(parse(target,{...seat,subjectId:'other'}).gradeSeat,undefined);
  assert.equal(parse({...target,periodId:'past'}).gradeSeat,undefined);
  assert.equal(parse(undefined).message,'Aviso');
});

test('filtered reads keep other subjects and already read messages out of the selection',()=>{
  const items=['a','b','c','d','e'].map((id,i)=>({id,subjectId:i<3?'art':'math',read:id==='b'}));
  const view=inboxView(items,'art',new Set(['a','b','c','e']));
  assert.equal(view.periodUnread,4);
  assert.equal(view.visible.length,3);
  assert.deepEqual(view.selected.map(n=>n.id),['a','c']);
  for(const row of view.selected)row.read=true;
  const after=inboxView(items,'art',new Set(['a','c']));
  assert.equal(after.selected.length,0);
  assert.equal(after.unread.length,0);
  assert.equal(after.periodUnread,2);
  assert.equal(inboxView(items,null,new Set()).visible.length,5);
});

test('messages preserve unread history and reject stale or inconsistent periods',()=>{
  const item={id:'a',kind:'announcement',subject:'Arte',subjectId:'art',title:'Título',
    message:'Texto',deliveredAt:'2026-01-01T12:00:00Z',readAt:null};
  const page={periodId:'one',periodUnreadCount:1,items:[item]};
  const parse=value=>readMessages(value,'one',1,[{subjectId:'art',id:'seat'}]);
  const [notice]=parse(page);
  assert.equal(notice.subjectId,'seat');
  assert.equal(notice.read,false);
  assert.equal(notice.message,'Texto');
  assert.equal(readMessages(page,'one',1,[])[0].subjectName,'Arte');
  assert.throws(()=>parse({...page,periodId:'two'}));
  assert.throws(()=>parse({...page,items:[item,item]}));
  assert.throws(()=>parse({...page,periodUnreadCount:0}));
});

const data = {
  institution: { name: 'Ejemplo' }, academicYear: 2026,
  periods: [1, 2, 3].map(ordinal => ({ id: String(ordinal), ordinal, available: ordinal <= 2 })),
  currentPeriodId: '2', selectedPeriodId: '2', enrollments: [],
};

test('empty enrollments and empty classes never create sample subjects', () => {
  assert.deepEqual(readContext(data).subjects, []);
  assert.deepEqual(readContext({ ...data, enrollments: [{ course: {}, classes: [] }] }).subjects, []);
});

test('previous periods are selectable and a future selection is rejected', () => {
  assert.equal(readContext(data).term, 2);
  assert.equal(readContext({ ...data, selectedPeriodId: '1' }).term, 1);
  assert.throws(() => readContext({ ...data, selectedPeriodId: '3' }));
  assert.throws(() => readContext({ ...data, periods: [] }));
});

test('only registered classes appear, with period-specific limits and visibility', () => {
  const classes = [{
    classEnrollmentId: 'seat', subject: { name: 'Diseño' },
    categories: [
      { code: 'practice', maxPoints: 40, averageVisible: false },
      { code: 'exam', maxPoints: 45, averageVisible: true },
    ],
  }];
  const { subjects, term } = readContext({ ...data, enrollments: [{ course: { section: 'B' }, classes }] });
  assert.deepEqual(subjects.map(s => s.name), ['Diseño']);
  assert.equal(subjects[0].course.section, 'B');
  const page={classEnrollmentId:'seat',periodId:'2',categories:subjects[0].categories.map(c=>({...c,activities:[]}))};
  const view = getTermData(term, subjects[0], '2', page);
  assert.deepEqual(view.categories.map(c => c.maximum), [40, 45]);
  assert.equal(view.categories[0].points, null);
  assert.equal(view.subtotal, null);
  assert.deepEqual(view.activities,[]);
  assert.deepEqual(view.notices,[]);
});

test('only published averages contribute, and only when both are visible',()=>{
  const categories=[{code:'practice',maxPoints:40,averageVisible:true},{code:'exam',maxPoints:45,averageVisible:true}];
  const subject={id:'seat',categories};
  const page={classEnrollmentId:'seat',periodId:'term',categories:categories.map((c,i)=>({
    ...c,average:i?38:36,activities:[{id:String(i),code:i?'E1':'P1',title:'Ejemplo',score:i?38:36,
      maxScore:c.maxPoints,publishedAt:'2026-01-0'+(i+1)+'T12:00:00Z'}]
  }))};
  const read=()=>getTermData(1,subject,'term',page);
  assert.equal(read().subtotal,74);
  assert.deepEqual(read().grades.map(a=>a.id),['1','0']);
  categories[0].averageVisible=false;
  assert.equal(read().categories[0].points,null);
  assert.equal(read().activities.length,2);
  assert.equal(read().subtotal,null);
  categories[0].averageVisible=true;
  delete page.categories[0].average;
  assert.equal(read().subtotal,null);
  assert.throws(()=>getTermData(1,subject,'different',page));
  assert.throws(()=>getTermData(1,{...subject,id:'another'},'term',page));
  page.categories[1].activities[0].score=46;
  assert.throws(read);
});
