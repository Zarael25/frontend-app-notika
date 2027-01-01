import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTarget,resolveTarget} from '../src/modules/notices/target.ts';

const notificationId='a'.repeat(24),periodId='b'.repeat(24);
const target={notificationId,periodId};
test('legacy or malformed taps cannot select a message',()=>{
  for(const data of [null,{},'url',{notificationId,periodId:'../other'},{notificationId:[],periodId}]){
    assert.equal(parseTarget(data),null);
  }
});
test('only identifiers survive the push and only the authenticated inbox supplies text',()=>{
  const parsed=parseTarget({...target,message:'ignored',url:'ignored'});
  assert.deepEqual(parsed,target);
  const items=[{id:'other'},{id:notificationId,message:'from API'}];
  assert.equal(resolveTarget(parsed,periodId,items),items[1]);
  assert.equal(resolveTarget(parsed,periodId,[items[0]]),undefined);
  assert.equal(resolveTarget(parsed,'other',items),undefined);
});
