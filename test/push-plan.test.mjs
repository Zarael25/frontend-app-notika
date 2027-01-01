import test from 'node:test';
import assert from 'node:assert/strict';
import {registrationPlan} from '../src/modules/auth/pushPlan.ts';

test('M16.07 · device permission alone never opts a new account in',()=>{
  assert.equal(registrationPlan('check',false,true),'idle');
  assert.equal(registrationPlan('renew',false,true),'idle');
  assert.equal(registrationPlan('enable',false,true),'register');
  assert.equal(registrationPlan('renew',true,true),'register');
  assert.equal(registrationPlan('check',true,true),'idle');
});
test('M16.07 · revocation wins over renewal and disabling never registers a token',()=>{
  for(const action of ['check','enable','renew','disable'])
    assert.equal(registrationPlan(action,true,false),'remove');
  assert.equal(registrationPlan('enable',false,false),'idle');
  assert.equal(registrationPlan('disable',true,true),'remove');
});
