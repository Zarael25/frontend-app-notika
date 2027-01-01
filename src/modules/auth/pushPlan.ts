export type PushAction='check'|'enable'|'disable'|'renew';
export function registrationPlan(action:PushAction,registered:boolean,allowed:boolean){
  if(action==='disable' || !allowed)return registered || action==='disable'?'remove':'idle';
  if(action==='enable' || (registered && action==='renew'))return 'register';
  return 'idle';
}
