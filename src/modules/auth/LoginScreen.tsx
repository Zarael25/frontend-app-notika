import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Alert, BackHandler, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../shared/components/Button';
import { Field } from '../../shared/components/Field';
import { Logo } from '../../shared/components/Logo';
import { colors, spacing, typography } from '../../theme';

import { loginEnvironment, signIn, type StudentSession } from './mobileSession';


function showHelp() {
  Alert.alert(
    '¿Olvidaste tu contraseña?',
    'Pide a tu profe que te ayude a recuperar el acceso a tu cuenta.',
    [{ text: 'Entendido' }],
  );
}

type LoginScreenProps = {
  onBack: () => void;
  onLogin: (session: StudentSession) => void;
};

export function LoginScreen({ onBack, onLogin }: LoginScreenProps) {
  const passwordField = useRef<ComponentRef<typeof TextInput>>(null);
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [invalid, setInvalid] = useState(false);

  const [busy,setBusy] = useState(false);
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!busy) onBack();
      return true;
    });
    return () => listener.remove();
  }, [onBack,busy]);


  async function submit() {
    if (busy) return;
    Keyboard.dismiss();
    setSubmitted(true);
    if (!identity.trim() || !password.trim()) return;
    setBusy(true);
    setInvalid(false);
    try {
      const session = await signIn(identity.trim(), password);
      if (session) onLogin(session);
      else setInvalid(true);
    } catch {
      Alert.alert('No se pudo iniciar sesión', 'Comprueba tu conexión y vuelve a intentarlo.');
    } finally { setBusy(false); }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
      >
        <Pressable accessibilityRole="button" disabled={busy} onPress={onBack} style={styles.back}>
          <Text style={[typography.label, styles.ink]}>‹  Volver</Text>
        </Pressable>
        <View style={styles.brand}>
          <Logo size={176} />
        </View>
        <View style={styles.form}>
          <View style={styles.intro}>
            <Text accessibilityRole="header" style={[typography.title, styles.ink]}>¡Hola de nuevo!</Text>
            <Text style={[typography.body, styles.muted]}>Ingresa para consultar tus notas y avisos.</Text>
            {loginEnvironment && <Text style={[typography.label, styles.ink]}>{loginEnvironment}</Text>}
          </View>
          <Field
            label="Carnet de identidad"
            placeholder="Ej. 1234567"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!busy} autoComplete="username"
            value={identity}
            onChangeText={value => {
              setIdentity(value);
              setInvalid(false);
            }}
            returnKeyType="next"
            onSubmitEditing={() => passwordField.current?.focus()}
            error={submitted && !identity.trim() ? 'Escribe tu carnet de identidad.' : undefined}
          />
          <Field
            ref={passwordField}
            label="Contraseña"
            labelAction={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                hitSlop={8}
                onPress={() => setVisible(!visible)}
              >
                <Text style={[typography.label, styles.muted]}>{visible ? 'Ocultar' : 'Mostrar'}</Text>
              </Pressable>
            }
            placeholder="Tu contraseña"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!busy} autoComplete="current-password"
            secureTextEntry={!visible}
            value={password}
            onChangeText={value => {
              setPassword(value);
              setInvalid(false);
            }}
            returnKeyType="go"
            onSubmitEditing={submit}
            error={submitted && !password.trim() ? 'Escribe tu contraseña.' : undefined}
          />
          {invalid && (
            <Text accessibilityRole="alert" style={[typography.label, styles.error]}>
              Revisa el carnet y la contraseña.
            </Text>
          )}
          <Pressable accessibilityRole="button" onPress={showHelp} hitSlop={8} style={styles.help}>
            <Text style={[typography.label, styles.ink]}>¿Olvidaste tu contraseña?</Text>
          </Pressable>
        </View>
        <View style={styles.footer}>
          <Text style={[typography.helper, styles.demo]}>
            Consulta tus notas publicadas y avisos.
          </Text>
          <Button loading={busy} label="Iniciar sesión" onPress={submit} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 480,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  back: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  brand: { alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
  form: { gap: spacing.xl },
  intro: { gap: spacing.sm },
  ink: { color: colors.ink },
  muted: { color: colors.muted },
  error: { color: colors.error },
  help: { alignSelf: 'flex-start', paddingVertical: spacing.xs },
  footer: { flexGrow: 1, justifyContent: 'flex-end', paddingTop: spacing.xl, gap: spacing.lg },
  demo: { color: colors.muted, textAlign: 'center' },
});
