import Ionicons from '@expo/vector-icons/Ionicons';
import { useContext, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { expo } from '../../../app.json';
import { Button } from '../../shared/components/Button';
import { Card } from '../../shared/components/Card';
import { colors, radius, spacing, typography } from '../../theme';
import { StudentName } from '../auth/StudentName';
import { useAcademic } from '../dashboard/academic';

import { Settings, type SettingsProps } from '../settings/Settings';

function Fact({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.fact} accessible>
      <Text style={[typography.helper, styles.muted]}>{label}</Text>
      <Text style={[typography.label, styles.ink]}>{value}</Text>
    </View>
  );
}

export function Profile({ onLogout, ...settings }: SettingsProps & { onLogout: () => void }) {
  const name = useContext(StudentName);
  const [configuring, setConfiguring] = useState(false);
  const { institution, academicYear, enrollments, subjects } = useAcademic();
  const shifts: Record<string, string> = { morning: 'Mañana', afternoon: 'Tarde', evening: 'Noche', night: 'Noche' };

  function confirmLogout() {
    Alert.alert('¿Cerrar sesión?', 'Tendrás que volver a ingresar para consultar tus notas.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: onLogout },
    ], { cancelable: true });
  }

  return (
    <>
      <Card tone="dark" style={styles.hero}>
        <View style={styles.avatar} accessible={false}>
          <Text style={[typography.section, styles.ink]}>{name[0]}</Text>
        </View>
        <View style={styles.identity}>
          <Text style={[typography.section, styles.white]}>{name}</Text>
          <Text style={[typography.cell, styles.soft]}>Estudiante · Gestión {academicYear}</Text>
        </View>
      </Card>
      <Card style={styles.card}>
        <View style={styles.heading}>
          <Ionicons name="school-outline" size={22} color={colors.ink} />
          <Text style={[typography.subtitle, styles.ink]}>Datos académicos</Text>
        </View>
        <View style={styles.grid}>
          <Fact label="Unidad educativa" value={institution.name} />
          <Fact label="Materias inscritas" value={subjects.length} />
        </View>
        {enrollments.map(({ course }, index) => (
          <View key={index} style={styles.grid}>
            <Fact label="Curso" value={course.grade + '.º'} />
            <Fact label="Paralelo" value={course.section} />
            <Fact label="Turno" value={shifts[course.shift] ?? course.shift} />
          </View>
        ))}
      </Card>
      <Card style={styles.options}>
        <Pressable accessibilityRole="button" onPress={() => Alert.alert('Contraseña', 'Pide a tu docente que restablezca tu contraseña.')}
          style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
          <Ionicons name="lock-closed-outline" size={20} color={colors.ink} />
          <Text style={[typography.label, styles.identity]}>Ayuda con la contraseña</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setConfiguring(true)}
          style={({ pressed }) => [styles.option, styles.divider, pressed && styles.pressed]}>
          <Ionicons name="settings-outline" size={20} color={colors.ink} />
          <Text style={[typography.label, styles.identity]}>Configuración</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>
      </Card>
      <Button label="Cerrar sesión" variant="secondary" onPress={confirmLogout} />
      <Text style={[typography.helper, styles.muted, styles.version]}>Notika v{expo.version} · Demostración</Text>

      {configuring && <Settings {...settings} onClose={() => setConfiguring(false)} />}
    </>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', padding: spacing.lg, alignItems: 'center' },
  avatar: {
    width: 64, height: 64, backgroundColor: colors.lime, borderRadius: radius.pill,
    justifyContent: 'center', alignItems: 'center',
  },
  identity: { flex: 1, gap: spacing.xs, color: colors.ink },
  white: { color: colors.surface },
  soft: { color: colors.border },
  ink: { color: colors.ink, flexShrink: 1 },
  muted: { color: colors.muted },
  card: { padding: spacing.lg, gap: spacing.md },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  fact: { flex: 1, minWidth: 70, gap: spacing.xs },
  options: { padding: 0, paddingHorizontal: spacing.lg, gap: 0 },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 54 },
  divider: { borderTopWidth: 1, borderColor: colors.disabled },
  pressed: { opacity: 0.65 },
  version: { textAlign: 'center' },
});
