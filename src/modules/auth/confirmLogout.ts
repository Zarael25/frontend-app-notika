import { Alert } from 'react-native';

export function confirmLogout(logout:()=>void){
  Alert.alert('¿Cerrar sesión?', 'Tendrás que ingresar de nuevo y volver a activar los avisos del teléfono.', [
    {text:'Cancelar',style:'cancel'},
    {text:'Cerrar sesión',style:'destructive',onPress:logout},
  ],{cancelable:true});
}
