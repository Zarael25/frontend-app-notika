import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { BackHandler, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../shared/components/Button';
import { Logo } from '../shared/components/Logo';
import { colors, radius, spacing, typography } from '../theme';

const tabs = [
  { id: 'home', label: 'Inicio', icon: 'home', outline: 'home-outline' },
  { id: 'grades', label: 'Notas', icon: 'book', outline: 'book-outline' },
  { id: 'alerts', label: 'Avisos', icon: 'notifications', outline: 'notifications-outline' },
  { id: 'profile', label: 'Perfil', icon: 'person', outline: 'person-outline' },
] as const;

type TabId = typeof tabs[number]['id'];

const sections = {
  grades: {
    title: 'Aún no tienes notas',
    description: 'Aquí verás las calificaciones de tus prácticos y exámenes cuando tu profe las publique.',
    color: colors.cyan,
  },
  alerts: {
    title: 'Estás al día',
    description: 'Aquí encontrarás los avisos que te envíe tu profe.',
    color: colors.violet,
  },
  profile: {
    title: 'Estudiante de prueba',
    description: 'Sesión de demostración',
    color: colors.lime,
  },
};

export function StudentTabs({ onLogout }: { onLogout: () => void }) {
  const [active, setActive] = useState<TabId>('home');

  useEffect(() => {
    if (active === 'home') return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      setActive('home');
      return true;
    });
    return () => listener.remove();
  }, [active]);

  const current = tabs.find(tab => tab.id === active)!;
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView key={active} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Logo symbolOnly size={64} />
          <Text accessibilityRole="header" style={[typography.title, styles.ink]}>
            {current.label}
          </Text>
        </View>
        {active === 'home' ? (
          <View style={styles.home}>
            <View style={styles.hero}>
              <View style={styles.greeting}>
                <Text style={[typography.section, styles.white]}>¡Hola!</Text>
                <Text style={[typography.body, styles.white]}>¿Qué quieres consultar?</Text>
              </View>
              <Image
                accessible={false}
                source={require('../../assets/welcome.png')}
                resizeMode="contain"
                style={styles.notebook}
              />
            </View>
            {tabs.map(({ id, label, outline }) => {
              if (id !== 'grades' && id !== 'alerts') return null;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  onPress={() => setActive(id)}
                  style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
                >
                  <View style={[styles.icon, { backgroundColor: sections[id].color }]}>
                    <Ionicons name={outline} size={24} color={colors.ink} />
                  </View>
                  <Text style={[typography.subtitle, styles.shortcutLabel]}>{label}</Text>
                  <Ionicons name="chevron-forward" size={22} color={colors.muted} />
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.center}>
            <View style={[styles.badge, { backgroundColor: sections[active].color }]}>
              <Ionicons name={current.outline} size={40} color={colors.ink} />
            </View>
            <Text style={[typography.section, styles.centerTitle]}>{sections[active].title}</Text>
            <Text style={[typography.body, styles.description]}>{sections[active].description}</Text>
          </View>
        )}
        {active === 'profile' && <Button label="Cerrar sesión" onPress={onLogout} />}
      </ScrollView>
      <View style={styles.bar} accessibilityRole="tablist">
        {tabs.map(({ id, label, icon, outline }) => {
          const selected = active === id;
          const color = selected ? colors.ink : colors.surface;
          return (
            <Pressable
              key={id}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected }}
              onPress={() => setActive(id)}
              style={({ pressed }) => [styles.tab, selected && styles.selected, pressed && styles.pressed]}
            >
              <Ionicons name={selected ? icon : outline} size={23} color={color} />
              <Text style={[typography.navigation, styles.tabLabel, { color }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 600,
    padding: spacing.xl,
    gap: spacing.xl,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  ink: { color: colors.ink, flexShrink: 1 },
  home: { gap: spacing.md },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.ink,
    borderRadius: radius.card,
    padding: spacing.xl,
    marginBottom: spacing.md,
  },
  greeting: { flex: 1, gap: spacing.xs },
  white: { color: colors.surface },
  notebook: { width: '45%', height: 124 },
  shortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.disabled,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  shortcutLabel: { flex: 1, color: colors.ink },
  icon: { padding: spacing.md, borderRadius: radius.field },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  badge: { padding: spacing.xl, borderRadius: radius.pill, marginBottom: spacing.sm },
  centerTitle: { color: colors.ink, textAlign: 'center' },
  description: { color: colors.muted, textAlign: 'center', maxWidth: 320 },
  bar: {
    flexDirection: 'row',
    alignSelf: 'center',
    width: '92%',
    maxWidth: 560,
    marginVertical: spacing.md,
    borderRadius: 30,
    padding: spacing.sm,
    backgroundColor: colors.ink,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  tabLabel: { textAlign: 'center' },
  selected: { backgroundColor: colors.lime },
  pressed: { opacity: 0.75 },
});
