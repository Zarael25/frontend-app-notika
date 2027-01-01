import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { parseTarget, type NoticeTarget } from './target';

let lastId:string | undefined;
export async function clearSessionNotices(){
  if(Platform.OS==='web' || Constants.executionEnvironment==='storeClient')return;
  const api=await import('expo-notifications');
  api.clearLastNotificationResponse();
  await api.dismissAllNotificationsAsync();
}
export function listenForNotices(open:(target:NoticeTarget|null)=>void, refresh:()=>void){
  if(Platform.OS==='web' || Constants.executionEnvironment==='storeClient')return;
  const api:typeof import('expo-notifications')=require('expo-notifications');
  api.setNotificationHandler({handleNotification:async()=>({
    shouldShowBanner:true,shouldShowList:true,shouldPlaySound:true,shouldSetBadge:false,
  })});
  function handle(response:import('expo-notifications').NotificationResponse){
    const request=response.notification.request;
    if(response.actionIdentifier!==api.DEFAULT_ACTION_IDENTIFIER || request.identifier===lastId)return;
    lastId=request.identifier;
    api.clearLastNotificationResponse();
    open(parseTarget(request.content.data));
  }
  const taps=api.addNotificationResponseReceivedListener(handle);
  const received=api.addNotificationReceivedListener(refresh);
  const pending=api.getLastNotificationResponse();
  if(pending)handle(pending);
  return ()=>{taps.remove();received.remove();api.setNotificationHandler(null);};
}
