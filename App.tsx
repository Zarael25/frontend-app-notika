import { useFonts } from 'expo-font';
import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Logo } from './src/shared/components/Logo';
import { colors, fonts } from './src/theme';

const Preview = __DEV__ ? require('./src/dev/ComponentPreview').default : null;

export default function App() {
  const [ready, error] = useFonts(fonts);
  if (error && __DEV__) throw error;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {ready && Preview ? (
        <Preview />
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
