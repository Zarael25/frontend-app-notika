import { Image, StatusBar, StyleSheet, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <Image
        source={require('./assets/splash-icon.png')}
        accessibilityLabel="Notika"
        resizeMode="contain"
        style={styles.logo}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  logo: {
    width: 240,
    height: 240,
    maxWidth: '90%',
    maxHeight: '90%',
  },
});
