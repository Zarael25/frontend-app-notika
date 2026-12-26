import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Alert, AppState, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { loadPreferences, savePreferences, type Preferences } from '../modules/settings/preferences';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Dashboard, GradesScreen, SubjectList, TermSelector } from '../modules/dashboard/Dashboard';
import { Inbox, type InboxActions } from '../modules/notices/Inbox';
import { currentTerm, getTermData, subjects, type Subject, type Term } from '../modules/dashboard/demo';
import { Profile } from '../modules/profile/Profile';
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
  const [preferences, setPreferences] = useState(loadPreferences);

  function updatePreferences(next: Preferences) {
    try {
      savePreferences(next);
      setPreferences(next);
    } catch {
      Alert.alert('No se guardó el cambio', 'Revisa el espacio disponible y vuelve a intentarlo.');
    }
  }
  const [selectedTerm, setSelectedTerm] = useState<Term | null>(null);
  const [subject, setSubject] = useState<Subject>(subjects[0]);
  const [showGrades, setShowGrades] = useState(false);
  const [filter, setFilter] = useState<Subject | null>(null);
  const [readIds, setReadIds] = useState(() => new Set<string>());
  const [fromInbox, setFromInbox] = useState(false);
  const termData = getTermData(selectedTerm && selectedTerm <= currentTerm ? selectedTerm : currentTerm, subject);
  const notices = termData.notices.map(item => ({ ...item, read: item.read || readIds.has(item.id) }));
  const data = { ...termData, notices };
  const unread = notices.filter(item => !item.read).length;
  const inDetail = active === 'grades' && showGrades;
  const inbox: InboxActions = {
    onRead: items => setReadIds(previous => new Set([...previous, ...items.map(item => item.id)])),
    onGrades: item => {
      setFromInbox(active === 'alerts');
      setSubject(item);
      setShowGrades(true);
      setActive('grades');
    },
  };

  function openTab(tab: TabId) {
    setFromInbox(false);
    if (tab === 'alerts') setFilter(null);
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
      if (inDetail) {
        setShowGrades(false);
        if (fromInbox) setActive('alerts');
      }
      else setActive('home');
      return true;
    });
    return () => listener.remove();
  }, [active, inDetail, fromInbox]);

  const current = tabs.find(tab => tab.id === active)!;
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView key={active + data.term + inDetail} contentContainerStyle={styles.content}>
        {active === 'home' ? (
          <Dashboard data={data} preferences={preferences} inbox={inbox} onSelect={setSelectedTerm} onSubjects={() => openTab('grades')}
            onOpen={tab => {
              setFromInbox(false);
              setFilter(null);
              setShowGrades(tab === 'grades');
              setActive(tab);
            }} />
        ) : (
          <View style={styles.header}>
            {inDetail ? (
              <Pressable accessibilityRole="button" accessibilityLabel={fromInbox ? 'Volver a avisos' : 'Volver a materias'}
                onPress={() => {
                  setShowGrades(false);
                  if (fromInbox) setActive('alerts');
                }} style={styles.back}>
                <Ionicons name="arrow-back" size={24} color={colors.ink} />
              </Pressable>
            ) : <Logo symbolOnly size={64} />}
            <Text accessibilityRole="header" style={[typography.title, styles.ink]}>
              {active === 'profile' ? 'Mi perfil' : active === 'grades' && !inDetail ? 'Mis materias' : current.label}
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
            <Inbox items={notices} filter={filter} onFilter={setFilter} {...inbox} />
          </>
        )}
        {active === 'profile' && <Profile preferences={preferences} onChange={updatePreferences} onLogout={onLogout} />}
      </ScrollView>
      <View style={styles.bar} accessibilityRole="tablist">
        {tabs.map(({ id, label, icon, outline }) => {
          const selected = active === id;
          const color = selected ? colors.ink : colors.surface;
          return (
            <Pressable
              key={id}
              accessibilityRole="tab"
              accessibilityLabel={id === 'alerts' && preferences.showBadge ? `Avisos, ${unread} sin leer` : label}
              accessibilityState={{ selected }}
              onPress={() => openTab(id)}
              style={({ pressed }) => [styles.tab, selected && styles.selected, pressed && styles.pressed]}
            >
              <View>
                <Ionicons name={selected ? icon : outline} size={23} color={color} />
                {id === 'alerts' && preferences.showBadge && unread > 0 && (
                  <View style={styles.counter}>
                    <Text style={[typography.navigation, styles.ink]}>{unread > 99 ? '99+' : unread}</Text>
                  </View>
                )}
              </View>
              <Text style={[typography.navigation, styles.tabLabel, { color }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  counter: {
    position: 'absolute', top: -5, left: 16, minWidth: 18, paddingHorizontal: 4,
    alignItems: 'center', backgroundColor: colors.cyan, borderRadius: radius.pill,
  },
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
