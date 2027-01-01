import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../shared/components/Card';
import { colors, radius, spacing, typography } from '../../theme';
import { defaults, type Preferences } from './preferences';

export type SettingsProps = {
  phone?:React.ReactNode;
  preferences: Preferences;
  onChange: (value: Preferences) => void;
};

function Option({ title, description, value, onChange }: {
  title: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text style={[typography.label, styles.ink]}>{title}</Text>
        <Text style={[typography.helper, styles.muted]}>{description}</Text>
      </View>
      <Switch accessibilityLabel={title} accessibilityHint={description} value={value}
        onValueChange={onChange} trackColor={{ true: colors.lime, false: colors.border }}
        thumbColor={value ? colors.ink : colors.surface} />
    </View>
  );
}

export function Settings({ preferences, onChange, onClose,phone }: SettingsProps & { onClose: () => void }) {
  function reset() {
    Alert.alert('¿Restablecer preferencias?', 'Se volverán a mostrar las calificaciones y el último aviso en Inicio, y el contador de Avisos.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Restablecer', onPress: () => onChange(defaults) },
    ]);
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.row}>
            <Pressable accessibilityRole="button" accessibilityLabel="Volver a mi perfil"
              onPress={onClose} style={styles.back}>
              <Ionicons name="arrow-back" size={24} color={colors.ink} />
            </Pressable>
            <Text accessibilityRole="header" style={[typography.title, styles.ink]}>Configuración</Text>
          </View>
          <Text style={[typography.cell, styles.muted]}>Estos ajustes de pantalla se aplican a todas las cuentas de este dispositivo.</Text>
          <Card style={styles.card}>
            <View style={styles.row}>
              <Ionicons name="home-outline" size={22} color={colors.ink} />
              <Text style={[typography.subtitle, styles.ink]}>Inicio</Text>
            </View>
            <Option title="Mostrar calificaciones" description="Incluye notas recientes, promedios publicados y subtotal."
              value={preferences.showGrades} onChange={showGrades => onChange({ ...preferences, showGrades })} />
            <View style={styles.line} />
            <Option title="Mostrar el último aviso" description="Ver el mensaje más reciente del trimestre."
              value={preferences.showNotice} onChange={showNotice => onChange({ ...preferences, showNotice })} />
          </Card>
          <Card style={styles.card}>
            <View style={styles.row}>
              <Ionicons name="notifications-outline" size={22} color={colors.ink} />
              <Text style={[typography.subtitle, styles.ink]}>Avisos</Text>
            </View>
            <Option title="Contador de avisos sin leer" description="Mostrar el número en Inicio y en la barra inferior."
              value={preferences.showBadge} onChange={showBadge => onChange({ ...preferences, showBadge })} />
            <View style={styles.line} />
            <View style={styles.copy}>
              <Text style={[typography.label, styles.ink]}>Notificaciones del teléfono</Text>
              <Text style={[typography.helper, styles.muted]}>Los avisos del teléfono dependen de tu sesión. La bandeja siempre está disponible.</Text>
              {phone ?? <Text style={typography.helper}>Esta instalación no permite activar notificaciones.</Text>}
            </View>
          </Card>
          <Pressable onPress={reset} accessibilityRole="button" style={styles.reset}>
            <Ionicons name="refresh-outline" size={18} color={colors.muted} />
            <Text style={[typography.label, styles.muted]}>Restablecer preferencias</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.lg, maxWidth: 600, width: '100%', alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: { padding: spacing.md, borderRadius: radius.pill, backgroundColor: colors.disabled },
  card: { padding: spacing.lg },
  copy: { flexGrow: 1, flexShrink: 1, gap: spacing.xs },
  ink: { color: colors.ink, flexShrink: 1 },
  muted: { color: colors.muted },
  line: { height: 1, backgroundColor: colors.disabled },
  reset: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
});
