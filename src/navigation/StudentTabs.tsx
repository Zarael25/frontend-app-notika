import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Alert, AppState, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { loadPreferences, savePreferences, type Preferences } from '../modules/settings/preferences';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Dashboard, GradesScreen, SubjectList, TermSelector } from '../modules/dashboard/Dashboard';
import { Inbox, type InboxActions } from '../modules/notices/Inbox';
import { Button } from '../shared/components/Button';
import { academicContext } from '../modules/auth/mobileSession';
import { AcademicContext, readContext, type Academic } from '../modules/dashboard/academic';
import { getTermData, type Subject, type Term } from '../modules/dashboard/demo';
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
  const [context, setContext] = useState<Academic | null>(null);
  const [selection, select] = useState<{ periodId?: string }>({});
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [subjectId, setSubjectId] = useState('');
  function setSubject(subject: Subject) { setSubjectId(subject.id); }
  function setSelectedTerm(term: Term) {
    const period = context?.periods.find(p => p.ordinal === term && p.available);
    if (period && period.id !== context?.selectedPeriodId) select({ periodId: period.id });
  }

  useEffect(() => {
    let live = true;
    setStatus('loading');
    academicContext(selection.periodId).then(value => {
      if (!live) return;
      if (!value) { onLogout(); return; }
      setContext(readContext(value));
      setStatus('ready');
    }).catch(() => { if (live) setStatus('error'); });
    return () => { live = false; };
  }, [selection, onLogout]);

  const [showGrades, setShowGrades] = useState(false);
  const [filter, setFilter] = useState<Subject | null>(null);
  const [readIds, setReadIds] = useState(() => new Set<string>());
  const [fromInbox, setFromInbox] = useState(false);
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
        select({});
        setFilter(null);
        setShowGrades(false);
        setFromInbox(false);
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

  const subject = context?.subjects.find(s => s.id === subjectId) ?? context?.subjects[0];
  if (status !== 'ready' || !context || !subject) {
    const empty = status === 'ready' && context;
    return (
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={[styles.content, { justifyContent: 'center' }]}>
          <Logo size={168} />
          <Text style={[typography.subtitle, styles.ink]} accessibilityLiveRegion="polite">
            {status === 'loading' ? 'Consultando tu información académica…' : empty ?
              context.enrollments.length ? 'Todavía no tienes materias asignadas.' : 'No tienes una inscripción activa.' :
              'No se pudo consultar el trimestre. Revisa tu conexión.'}
          </Text>
          {status !== 'loading' && <>
            {!empty && selection.periodId && <Button label="Reintentar" onPress={() => select({ ...selection })} />}
            <Button label="Consultar trimestre vigente" onPress={() => select({})} />
            {empty ? <AcademicContext.Provider value={context}>
              <Profile preferences={preferences} onChange={updatePreferences} onLogout={onLogout} />
            </AcademicContext.Provider> : <Button label="Cerrar sesión" variant="secondary" onPress={onLogout} />}
          </>}
        </ScrollView>
      </SafeAreaView>
    );
  }
  const termData = getTermData(context.term, subject, context.subjects);
  const notices = termData.notices.map(item => ({ ...item, read: item.read || readIds.has(item.id) }));
  const data = { ...termData, notices };
  const unread = notices.filter(item => !item.read).length;
  const current = tabs.find(tab => tab.id === active)!;
  return (
    <AcademicContext.Provider value={context}>
    <SafeAreaView style={styles.screen}>
      <ScrollView key={active + data.term + inDetail} contentContainerStyle={styles.content}>
        {active !== 'profile' && <Text style={[typography.helper, styles.ink, styles.sample]}>
          Notas y avisos de demostración
        </Text>}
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
            <Inbox items={notices} filter={context.subjects.find(s => s.id === filter?.id) ?? null} onFilter={setFilter} {...inbox} />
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
    </AcademicContext.Provider>
  );
}

const styles = StyleSheet.create({
  sample: { backgroundColor: colors.disabled, borderRadius: 12, padding: spacing.sm, textAlign: 'center' },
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
