import Constants from 'expo-constants';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Button, Linking, Platform, Text, View } from 'react-native';
import { androidStatus, localAndroid, registerAndroid } from './mobileSession';
import { registrationPlan, type PushAction } from './pushPlan';

const supported=localAndroid && Platform.OS==='android' && Constants.executionEnvironment!=='storeClient';
type NativeToken=import('expo-notifications').DevicePushToken;

export function useAndroidPush(){
  const [state,setState]=useState({enabled:false,blocked:false,busy:true,error:''});
  const generation=useRef(0);
  const queue=useRef(Promise.resolve());
  const run=useCallback((action:PushAction,native?:NativeToken)=>{
    const current=generation.current;
    const live=()=>current===generation.current;
    queue.current=queue.current.then(async()=>{
      if(!live())return;
      setState(s=>({...s,busy:true,error:''}));
      try{
        const api=await import('expo-notifications');
        const registered=await androidStatus();
        if(!live())return;
        if(action==='enable')await api.setNotificationChannelAsync('notika',{
          name:'Avisos de Notika',importance:api.AndroidImportance.HIGH,
        });
        const permission=action==='enable'?await api.requestPermissionsAsync():await api.getPermissionsAsync();
        const channel=await api.getNotificationChannelAsync('notika');
        const muted=channel?.importance===api.AndroidImportance.NONE;
        const allowed=permission.granted && !muted;
        const blocked=muted || (!permission.granted && !permission.canAskAgain);
        const plan=registrationPlan(action,registered,allowed);
        let enabled=registered;
        if(!live())return;
        if(plan==='remove'){
          if(!await registerAndroid(null))throw Error();
          enabled=false;
        }else if(plan==='register'){
          const projectId=Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
          if(!projectId)throw Error();
          const token=await api.getExpoPushTokenAsync({projectId,...(native?{devicePushToken:native}:{})});
          if(!live())return;
          if(!await registerAndroid(token.data))throw Error();
          enabled=true;
        }
        if(live())setState({enabled,blocked,busy:false,error:''});
      }catch{
        if(live())setState(s=>({...s,busy:false,error:'No se pudo confirmar el registro. Revisa tu conexión y vuelve a intentar.'}));
      }
    });
  },[]);
  useEffect(()=>{
    if(!supported)return;
    const api:typeof import('expo-notifications')=require('expo-notifications');
    run('check');
    const token=api.addPushTokenListener(value=>run('renew',value));
    const focus=AppState.addEventListener('change',value=>{if(value==='active')run('check');});
    return ()=>{generation.current++;token.remove();focus.remove();};
  },[run]);
  if(!supported)return null;
  const {enabled,blocked,busy,error}=state;
  return <View style={{gap:8}}>
    <Text accessibilityLiveRegion="polite">{busy?'Comprobando avisos…':error ||
      (blocked?'Android bloquea los avisos. Revisa los permisos y el canal Avisos de Notika.':
        enabled?'Avisos de Android activados':'Avisos de Android desactivados')}</Text>
    {blocked?<Button title="Abrir ajustes de Android" onPress={()=>void Linking.openSettings()}/>:
      <Button disabled={busy} title={enabled?'Renovar registro':'Activar avisos en Android'} onPress={()=>run('enable')}/>}
    {(enabled || !!error) && <Button disabled={busy} title="Desactivar avisos en Android" onPress={()=>run('disable')}/>}
    {!!error && <Button disabled={busy} title="Comprobar registro" onPress={()=>run('check')}/>}
  </View>;
}
