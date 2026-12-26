import { useState } from 'react';
import { Alert, Keyboard, Modal, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../shared/components/Button';
import { Field } from '../../shared/components/Field';
import { colors, spacing, typography } from '../../theme';
import { demoAccount } from '../auth/demoAccount';

const inputProps = {
  autoCapitalize: 'none', autoComplete: 'off', autoCorrect: false,
  secureTextEntry: true, importantForAutofill: 'no',
} as const;

export function PasswordPreview({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const currentError = current !== demoAccount.password ? 'Usa la contraseña de la cuenta de prueba.' : undefined;
  const nextError = !next.trim() ? 'Escribe una contraseña ficticia.' :
    next === current ? 'Elige una contraseña diferente.' : undefined;
  const repeatError = repeat !== next ? 'Las contraseñas no coinciden.' : undefined;

  function validate() {
    Keyboard.dismiss();
    setSubmitted(true);
    if (currentError || nextError || repeatError) return;
    Alert.alert('Prueba completada', 'Los datos coinciden. La contraseña de la cuenta de prueba sigue igual.',
      [{ text: 'Volver a mi perfil', onPress: onClose }]);
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={[typography.title, styles.ink]}>Cambiar contraseña</Text>
          <Text style={[typography.cell, styles.muted]}>
            Usa solo datos ficticios. Esta demostración comprueba el formulario sin guardar cambios.
          </Text>
          <Field {...inputProps} label="Contraseña actual" value={current} onChangeText={setCurrent}
            error={submitted ? currentError : undefined} />
          <Field {...inputProps} label="Nueva contraseña" value={next} onChangeText={setNext}
            error={submitted ? nextError : undefined} />
          <Field {...inputProps} label="Repetir nueva contraseña" value={repeat} onChangeText={setRepeat}
            error={submitted ? repeatError : undefined} onSubmitEditing={validate} />
          <Button label="Probar cambio" onPress={validate} />
          <Button label="Cancelar" variant="secondary" onPress={onClose} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.lg, maxWidth: 600, width: '100%', alignSelf: 'center' },
  ink: { color: colors.ink },
  muted: { color: colors.muted },
});
