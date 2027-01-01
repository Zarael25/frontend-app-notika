import { useFonts } from 'expo-font';
import { resume, signOut, type StudentSession } from './src/modules/auth/mobileSession';
import { StudentName } from './src/modules/auth/StudentName';
import { confirmLogout } from './src/modules/auth/confirmLogout';
import { clearSessionNotices, listenForNotices } from './src/modules/notices/responses';
import type { NoticeTarget } from './src/modules/notices/target';

import { Button } from './src/shared/components/Button';
import { useCallback, useEffect, useState } from 'react';
import { Alert, AppState, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoginScreen } from './src/modules/auth/LoginScreen';
import { StudentTabs } from './src/navigation/StudentTabs';
import { WelcomeScreen } from './src/modules/welcome/WelcomeScreen';
import { Logo } from './src/shared/components/Logo';
import { colors, fonts } from './src/theme';

const Preview = __DEV__ && process.env.EXPO_PUBLIC_SHOW_COMPONENTS === '1'
  ? require('./src/dev/ComponentPreview').default
  : null;

function MainScreen() {
  const [screen, setScreen] = useState<'checking' | 'retry' | 'welcome' | 'login' | 'student' | 'closing'>('checking');
  const [session, setSession] = useState<StudentSession | null>(null);
  const [destination,setDestination]=useState<NoticeTarget|null>();
  const consumeDestination=useCallback(()=>setDestination(undefined),[]);
  const [arrival,setArrival]=useState(0);
  const [covered,cover]=useState(false);
  const [validation,validate]=useState(0);
  useEffect(()=> {
    if(Preview)return;
    return listenForNotices(target=>{
      setDestination(target);
      setSession(null);
      setScreen('checking');
    },()=>setArrival(n=>n+1));
  },[]);

  function enter(student: StudentSession) {
    cover(false);
    setSession(student);
    setScreen('student');
  }

  useEffect(() => {
    if (Preview || (screen !== 'checking' && screen !== 'student')) return;
    let active = true;
    let checking = false;
    let returning=false;
    async function check() {
      if (checking) return;
      checking = true;
      try {
        const current = await resume();
        if (!active) return;
        if (current) {
          if(returning)validate(n=>n+1);
          enter(current);
          if(AppState.currentState==='background')cover(true);
        }
        else {
          if(session)void clearSessionNotices().catch(()=>{});
          setSession(null);
          setScreen('welcome');
        }
      } catch {
        if (active) setScreen('retry');
      } finally { checking = false; }
    }
    if (screen === 'checking') void check();
    const remaining = session ? session.expiresAt - Date.now() : 0;
    // The final access token can end at the absolute refresh deadline.
    const delay = remaining > 30000 ? remaining - 25000 : Math.max(1000, remaining);
    const timer = session && screen === 'student' ? setTimeout(() => {
      if (AppState.currentState === 'active') void check();
    }, delay) : undefined;
    const listener = AppState.addEventListener('change', state => {
      if(state==='background' && screen==='student')cover(true);
      if(state==='active')returning=true;
      if (state === 'active') void check();
    });
    return () => { active = false; clearTimeout(timer); listener.remove(); };
  }, [screen, session]);

  const logout = useCallback(async () => {
    setDestination(undefined);
    setScreen('closing');
    setSession(null);
    try { await signOut(); }
    catch { Alert.alert('No se pudo confirmar el cierre de sesión en el servidor.'); }
    await clearSessionNotices().catch(()=>Alert.alert('No se pudieron quitar los avisos de Android.'));
    setScreen('welcome');
  }, []);
  if (Preview) return <Preview />;
  if (screen === 'retry') return (
    <View style={[styles.screen,{gap:20,padding:24}]}>
      <Logo size={176} />
      <Text style={{color:colors.ink,textAlign:'center'}}>No se pudo verificar tu sesión. Comprueba la conexión y vuelve a intentar.</Text>
      <Button label="Reintentar conexión" onPress={() => setScreen('checking')} />
      <Button label="Cerrar sesión" variant="secondary" onPress={()=>confirmLogout(logout)} />
    </View>
  );
  if (screen === 'checking' || screen === 'closing') return <View style={styles.screen}><Logo size={240} /></View>;
  if (screen === 'student' && session) {
    return <StudentName.Provider value={session.displayName}>
      {covered && <View style={styles.screen}><Logo size={176}/></View>}
      <View style={{flex:1,display:covered?'none':'flex'}}>
        <StudentTabs validation={validation} destination={destination} onConsumed={consumeDestination} arrival={arrival} onLogout={logout} />
      </View>
    </StudentName.Provider>;
  }
  if (screen === 'login') {
    return <LoginScreen onBack={() => setScreen('welcome')} onLogin={enter} />;
  }
  return <WelcomeScreen onLogin={() => setScreen('login')} />;
}

export default function App() {
  const [ready, error] = useFonts(fonts);
  if (error && __DEV__) throw error;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {ready || error ? (
        <MainScreen />
      ) : (
        <View style={styles.screen}>
          <Logo size={240} />
        </View>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
