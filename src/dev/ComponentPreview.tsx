import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../shared/components/Button';
import { Card } from '../shared/components/Card';
import { Field } from '../shared/components/Field';
import { Logo } from '../shared/components/Logo';
import { colors, radius, spacing, typography } from '../theme';

const initialExample = { title: 'Composición visual', score: '36' };
const maximum = 40;

export default function ComponentPreview() {
  const [example, setExample] = useState(initialExample);
  const [title, setTitle] = useState(example.title);
  const [score, setScore] = useState(example.score);
  const [status, setStatus] = useState<'initial' | 'invalid' | 'applied'>('initial');
  const normalizedScore = score.trim().replace(',', '.');
  const validScore = /^\d+(\.\d+)?$/.test(normalizedScore) && Number(normalizedScore) <= maximum;
  const showErrors = status === 'invalid';
  const applied = status === 'applied' && title === example.title && score === example.score;
  const pristine = status === 'initial' && title === initialExample.title && score === initialExample.score;

  function apply() {
    if (!title.trim() || !validScore) {
      setStatus('invalid');
      return;
    }
    Keyboard.dismiss();
    const next = { title: title.trim(), score: normalizedScore.replace('.', ',') };
    setExample(next);
    setTitle(next.title);
    setScore(next.score);
    setStatus('applied');
  }

  function reset() {
    Keyboard.dismiss();
    setTitle(initialExample.title);
    setScore(initialExample.score);
    setExample(initialExample);
    setStatus('initial');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <View style={styles.header}>
          <Logo size={108} />
          <Text style={[typography.navigation, styles.caption]}>VISTA DE DESARROLLO</Text>
        </View>
        <Text style={[typography.title, styles.heading]}>Componentes</Text>
        <Card tone="dark" style={styles.example}>
          <View style={styles.details} accessibilityLiveRegion="polite">
            <Text style={[typography.navigation, styles.category]}>PRÁCTICO</Text>
            <Text style={[typography.subtitle, styles.name]}>{example.title}</Text>
            <Text style={[typography.score, styles.score]}>
              {example.score}<Text style={[typography.body, styles.name]}> / {maximum}</Text>
            </Text>
          </View>
          <View accessible={false} style={styles.art}>
            <View style={[styles.sheet, styles.back]} />
            <View style={[styles.sheet, styles.front]}>
              <View style={styles.check} />
            </View>
          </View>
        </Card>
        <Card>
          <Text style={[typography.subtitle, styles.heading]}>Editar ejemplo</Text>
          <Field
            label="Actividad"
            placeholder="Nombre del práctico"
            value={title}
            onChangeText={setTitle}
            error={showErrors && !title.trim() ? 'Escribe el nombre de la actividad.' : undefined}
          />
          <Field
            label="Puntos"
            placeholder="Ej. 32,5"
            keyboardType="decimal-pad"
            value={score}
            onChangeText={setScore}
            onSubmitEditing={apply}
            hint="Datos ficticios. Los cambios solo se ven aquí."
            error={showErrors && !validScore ? 'Ingresa un valor entre 0 y 40.' : undefined}
          />
          <Button
            label={applied ? 'Tarjeta actualizada' : 'Actualizar tarjeta'}
            onPress={apply}
            disabled={applied}
          />
          <Button label="Restablecer" variant="secondary" onPress={reset} disabled={pristine} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl,
    alignSelf: 'center', width: '100%', maxWidth: 540, gap: spacing.lg,
  },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
  heading: { color: colors.ink },
  caption: { color: colors.muted, letterSpacing: 1 },
  example: { flexDirection: 'row', alignItems: 'center' },
  details: { flex: 1, gap: spacing.xs },
  category: { color: colors.cyan, letterSpacing: 1.5 },
  name: { color: colors.surface },
  score: { color: colors.lime, marginTop: spacing.sm },
  art: { width: 80, height: 80, alignItems: 'center', justifyContent: 'center' },
  sheet: { width: 55, height: 68, borderRadius: radius.field, position: 'absolute' },
  back: { backgroundColor: colors.cyan, transform: [{ translateX: -8 }, { rotate: '-13deg' }] },
  front: {
    backgroundColor: colors.violet, transform: [{ translateX: 8 }, { rotate: '12deg' }],
    alignItems: 'center', justifyContent: 'center',
  },
  check: {
    width: 28, height: 16, borderBottomWidth: 6, borderLeftWidth: 6,
    borderColor: colors.ink, transform: [{ translateY: -3 }, { rotate: '-45deg' }],
  },
});
