import { useFonts } from 'expo-font';
import { resume, signOut, type StudentSession } from './src/modules/auth/mobileSession';
import { StudentName } from './src/modules/auth/StudentName';
import { Button } from './src/shared/components/Button';
import { useCallback, useEffect, useState } from 'react';
import { Alert, AppState, StatusBar, StyleSheet, View } from 'react-native';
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

  function enter(student: StudentSession) {
    setSession(student);
    setScreen('student');
  }

  useEffect(() => {
    if (Preview || (screen !== 'checking' && screen !== 'student')) return;
    let active = true;
    let checking = false;
    async function check() {
      if (checking) return;
      checking = true;
      try {
        const current = await resume();
        if (!active) return;
        if (current) enter(current);
        else {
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
      if (state === 'active') void check();
    });
    return () => { active = false; clearTimeout(timer); listener.remove(); };
  }, [screen, session]);

  const logout = useCallback(async () => {
    setScreen('closing');
    setSession(null);
    try { await signOut(); }
    catch { Alert.alert('No se pudo confirmar el cierre de sesión en el servidor.'); }
    setScreen('welcome');
  }, []);
  if (Preview) return <Preview />;
  if (screen === 'retry') return (
    <View style={styles.screen}>
      <Logo size={176} />
      <Button label="Reintentar conexión" onPress={() => setScreen('checking')} />
      <Button label="Cerrar sesión" variant="secondary" onPress={logout} />
    </View>
  );
  if (screen === 'checking' || screen === 'closing') return <View style={styles.screen}><Logo size={240} /></View>;
  if (screen === 'student' && session) {
    return <StudentName.Provider value={session.displayName}><StudentTabs onLogout={logout} /></StudentName.Provider>;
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
