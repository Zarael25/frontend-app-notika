import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { AppState, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Dashboard, GradesScreen, NoticeList, SubjectList, TermSelector } from '../modules/dashboard/Dashboard';
import { currentTerm, getTermData, student, subjects, type Subject, type Term } from '../modules/dashboard/demo';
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

export function StudentTabs({ onLogout }: { onLogout: () => void }) {
  const [active, setActive] = useState<TabId>('home');
  const [selectedTerm, setSelectedTerm] = useState<Term | null>(null);
  const [subject, setSubject] = useState<Subject>(subjects[0]);
  const [showGrades, setShowGrades] = useState(false);
  const data = getTermData(selectedTerm && selectedTerm <= currentTerm ? selectedTerm : currentTerm, subject);
  const inDetail = active === 'grades' && showGrades;

  function openTab(tab: TabId) {
    setShowGrades(false);
    setActive(tab);
  }

  useEffect(() => {
    let backgrounded = AppState.currentState === 'background';
    const listener = AppState.addEventListener('change', state => {
      if (state === 'background') backgrounded = true;
      if (state === 'active' && backgrounded) {
        backgrounded = false;
        setSelectedTerm(null);
        setActive('home');
      }
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (active === 'home') return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (inDetail) setShowGrades(false);
      else setActive('home');
      return true;
    });
    return () => listener.remove();
  }, [active, inDetail]);

  const current = tabs.find(tab => tab.id === active)!;
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView key={active + data.term + inDetail} contentContainerStyle={styles.content}>
        {active === 'home' ? (
          <Dashboard data={data} onSelect={setSelectedTerm} onSubjects={() => openTab('grades')}
            onOpen={tab => {
              setShowGrades(tab === 'grades');
              setActive(tab);
            }} />
        ) : (
          <View style={styles.header}>
            {inDetail ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Volver a materias"
                onPress={() => setShowGrades(false)} style={styles.back}>
                <Ionicons name="arrow-back" size={24} color={colors.ink} />
              </Pressable>
            ) : <Logo symbolOnly size={64} />}
            <Text accessibilityRole="header" style={[typography.title, styles.ink]}>
              {active === 'grades' && !inDetail ? 'Mis materias' : current.label}
            </Text>
          </View>
        )}
        {active === 'grades' && !inDetail && (
          <SubjectList data={data} onSelect={setSelectedTerm} onSubject={item => {
            setSubject(item);
            setShowGrades(true);
          }} />
        )}
        {inDetail && <GradesScreen data={data} onSelect={setSelectedTerm} />}
        {active === 'alerts' && (
          <>
            <TermSelector data={data} onSelect={setSelectedTerm} />
            <NoticeList notices={data.notices} />
          </>
        )}
        {active === 'profile' && (
          <>
            <View style={styles.center}>
              <View style={styles.badge}>
                <Ionicons name={current.outline} size={40} color={colors.ink} />
              </View>
              <Text style={[typography.section, styles.centerTitle]}>{student.name}</Text>
              <Text style={[typography.body, styles.description]}>Sesión de demostración</Text>
            </View>
            <Button label="Cerrar sesión" onPress={onLogout} />
          </>
        )}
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
              onPress={() => openTab(id)}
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
  back: { padding: spacing.md, borderRadius: radius.pill, backgroundColor: colors.disabled },
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 600,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  ink: { color: colors.ink, flexShrink: 1 },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  badge: { backgroundColor: colors.lime, padding: spacing.xl, borderRadius: radius.pill, marginBottom: spacing.sm },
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
