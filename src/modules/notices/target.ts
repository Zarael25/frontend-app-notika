export type NoticeTarget = {notificationId:string; periodId:string};

export function parseTarget(data:unknown):NoticeTarget | null {
  const target=data as Partial<NoticeTarget> | null;
  const valid=(id:unknown):id is string=>typeof id==='string' && /^[a-f0-9]{24}$/.test(id);
  if(!valid(target?.notificationId) || !valid(target?.periodId))return null;
  return {notificationId:target.notificationId,periodId:target.periodId};
}

export function resolveTarget<T extends {id:string}>(target:NoticeTarget,period:string,items:T[]){
  return target.periodId===period ? items.find(item=>item.id===target.notificationId) : undefined;
}
