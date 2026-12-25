import { useFonts } from 'expo-font';
import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { WelcomeScreen } from './src/modules/welcome/WelcomeScreen';
import { Logo } from './src/shared/components/Logo';
import { colors, fonts } from './src/theme';

const MainScreen = __DEV__ && process.env.EXPO_PUBLIC_SHOW_COMPONENTS === '1'
  ? require('./src/dev/ComponentPreview').default
  : WelcomeScreen;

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
