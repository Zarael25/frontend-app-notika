import { useFonts } from 'expo-font';
import { useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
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
  const [screen, setScreen] = useState<'welcome' | 'login' | 'student'>('welcome');
  if (Preview) return <Preview />;
  if (screen === 'student') {
    return <StudentTabs onLogout={() => setScreen('welcome')} />;
  }
  if (screen === 'login') {
    return <LoginScreen onBack={() => setScreen('welcome')} onLogin={() => setScreen('student')} />;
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
