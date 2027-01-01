import test from 'node:test';
import assert from 'node:assert/strict';
import { homeGrades } from '../src/modules/dashboard/home.ts';

const subjects=[{id:'art'},{id:'math'}];
const page=(subject,dates,term=3)=>({subject,term,grades:dates.map(publishedAt=>({publishedAt}))});

test('M16.09 · three latest publications keep their own subject, independent of load order',()=>{
  const results={math:page(subjects[1],[4,1]),art:page(subjects[0],[2,3])};
  const view=homeGrades(subjects,results,3);
  assert.deepEqual(view.recent.map(g=>[g.publishedAt,g.subject.id]),[[4,'math'],[3,'art'],[2,'art']]);
  assert.equal(view.loading,false);
  assert.equal(view.failed,false);
});

test('M16.09 · partial failure, loading, no subjects and no results are distinct',()=>{
  assert.deepEqual(homeGrades([],{},1),{recent:[],loading:false,failed:false});
  assert.equal(homeGrades(subjects,{},1).loading,true);
  const partial=homeGrades(subjects,{art:page(subjects[0],[1]),math:null},3);
  assert.equal(partial.failed,true);
  assert.equal(partial.recent.length,1);
  assert.deepEqual(homeGrades(subjects,{art:page(subjects[0],[]),math:page(subjects[1],[])},3),
    {recent:[],failed:false,loading:false});
});

test('M16.09 · never include another enrollment or period in recent publications',()=>{
  assert.deepEqual(homeGrades(subjects,{art:page(subjects[1],[1]),math:page(subjects[1],[2],1)},3).recent,[]);
});
