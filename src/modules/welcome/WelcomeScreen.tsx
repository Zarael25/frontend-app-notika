import { useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../shared/components/Button';
import { Card } from '../../shared/components/Card';
import { Logo } from '../../shared/components/Logo';
import { colors, spacing, typography } from '../../theme';

export function WelcomeScreen({ onLogin }: { onLogin: () => void }) {
  const [showHelp, setShowHelp] = useState(false);
  const closeHelp = () => setShowHelp(false);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Logo size={132} />
        <View style={styles.illustration}>
          <View style={styles.notebook}>
            <Image
              accessible={false}
              source={require('../../../assets/welcome.png')}
              resizeMode="contain"
              style={styles.image}
            />
          </View>
        </View>
        <View style={styles.copy}>
          <Text accessibilityRole="header" style={[typography.title, styles.title]}>
            Tus notas, al día
          </Text>
          <Text style={[typography.body, styles.description]}>
            Consulta las notas de tus prácticos y exámenes. Recibe avisos cuando tu profe publique novedades.
          </Text>
        </View>
        <View style={styles.action}>
          <Button label="Iniciar sesión" onPress={onLogin} />
          <Button label="Cómo ingresar" variant="secondary" onPress={() => setShowHelp(true)} />
        </View>
      </ScrollView>
      <Modal
        transparent
        animationType="fade"
        visible={showHelp}
        onRequestClose={closeHelp}
      >
        <SafeAreaView style={styles.overlay}>
          <ScrollView contentContainerStyle={styles.dialog}>
            <Card>
              <Text accessibilityRole="header" style={[typography.section, styles.title]}>
                Cómo ingresar
              </Text>
              <Text style={[typography.body, styles.instructions]}>
                Usa tu número de carnet de identidad y tu contraseña para entrar a Notika.
              </Text>
              <Text style={[typography.body, styles.instructions]}>
                Si todavía no tienes contraseña, pídele ayuda a tu profe.
              </Text>
              <Button label="Entendido" onPress={closeHelp} />
            </Card>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  illustration: {
    flexGrow: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  notebook: { width: '100%', maxWidth: 360, aspectRatio: 1.2 },
  image: { width: '100%', height: '100%' },
  copy: { gap: spacing.md, maxWidth: 340 },
  title: { color: colors.ink, textAlign: 'center' },
  description: { color: colors.muted, textAlign: 'center' },
  action: { width: '100%', marginTop: spacing.xl, gap: spacing.sm },
  overlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.55)' },
  dialog: {
    flexGrow: 1,
    justifyContent: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 480,
    padding: spacing.xl,
  },
  instructions: { color: colors.ink },
});
