import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { loadPreferences, savePreferences, type Preferences } from '../modules/settings/preferences';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Dashboard, GradesScreen, SubjectList, TermSelector } from '../modules/dashboard/Dashboard';
import { Inbox, NoticeCard, type InboxActions } from '../modules/notices/Inbox';
import {resolveTarget,type NoticeTarget} from '../modules/notices/target';
import { Button } from '../shared/components/Button';
import { academicContext, studentInbox, publishedGrades } from '../modules/auth/mobileSession';
import { useAndroidPush } from '../modules/auth/AndroidPush';
import { confirmLogout } from '../modules/auth/confirmLogout';
import { readMessages } from '../modules/notices/messages';
import type {Notice} from '../modules/dashboard/demo';
import { AcademicContext, readContext, type Academic } from '../modules/dashboard/academic';
import { getTermData, type Subject, type Term, type TermData } from '../modules/dashboard/demo';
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

export function StudentTabs({ onLogout,destination,arrival,onConsumed,validation }: {
  validation:number;
  onLogout: () => void;destination?:NoticeTarget|null;arrival?:number;onConsumed:()=>void;
}) {
  const androidPush=useAndroidPush();
  const [active, setActive] = useState<TabId>(destination===undefined?'home':'alerts');
  const [target,setTarget]=useState(destination);
  useEffect(onConsumed,[onConsumed]);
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
  const [selection, select] = useState<{ periodId?: string }>({periodId:destination?.periodId});
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [subjectId, setSubjectId] = useState('');
  function setSubject(subject: Subject) { setSubjectId(subject.id); }
  function setSelectedTerm(term: Term) {
    const period = context?.periods.find(p => p.ordinal === term && p.available);
    if (period && period.id !== context?.selectedPeriodId) select({ periodId: period.id });
  }

  useLayoutEffect(() => {
    let live = true;
    setStatus('loading');
    setMessages(undefined);
    setGradePage(undefined);
    academicContext(selection.periodId).then(value => {
      if (!live) return;
      if (!value) { onLogout(); return; }
      setContext(readContext(value));
      setStatus('ready');
    }).catch(() => { if (live) setStatus('error'); });
    return () => { live = false; };
  }, [selection, onLogout,validation]);

  const [showGrades, setShowGrades] = useState(false);
  const reading=useRef(false);
  const [messages,setMessages]=useState<{period:string;items:Notice[];error?:boolean}>();
  const [revision,reload]=useState(0);
  const period=context?.selectedPeriodId;
  useEffect(()=>{
    if(!context || status!=='ready')return;
    const period=context.selectedPeriodId;
    let live=true;
    studentInbox(period).then(value=>{
      if(!live)return;
      if(!value){onLogout();return;}
      setMessages({period,items:readMessages(value,period,context.term,context.subjects)});
    }).catch(()=>{if(live)setMessages({period,items:[],error:true});});
    return ()=>{live=false;};
  },[context,status,revision,active,onLogout,arrival]);
  const notices=messages?.period===period?messages?.items??[]:[];
  const refresh=()=>reload(n=>n+1);
  const [fromInbox, setFromInbox] = useState(false);
  useEffect(()=>{
    if(!target || status!=='ready' || !context || messages?.period!==context.selectedPeriodId)return;
    const notice=resolveTarget(target,context.selectedPeriodId,messages.items);
    if(!notice?.gradeSeat)return;
    setSubjectId(notice.gradeSeat);
    setFromInbox(true);
    setShowGrades(true);
    setActive('grades');
    setTarget(null);
  },[target,status,context,messages]);
  const inDetail = active === 'grades' && showGrades;
  const subject = context?.subjects.find(s => s.id === subjectId) ?? context?.subjects[0];
  const [gradePage,setGradePage]=useState<{context:Academic;results:Record<string,TermData|null>}>();
  useEffect(()=>{
    if(!context || status!=='ready' || !subject || target || (active!=='home' && active!=='grades'))return;
    if(active==='home' && !preferences.showGrades)return;
    let live=true;
    const page=context;
    const seats=inDetail?[subject]:[subject,...page.subjects.filter(s=>s.id!==subject.id)];
    setGradePage({context:page,results:{}});
    async function load(){
      for(const seat of seats){
        if(!live)return;
        let result:TermData|null=null;
        try{
          const value=await publishedGrades(seat.id,page.selectedPeriodId);
          if(!live)return;
          if(!value){onLogout();return;}
          result=getTermData(page.term,seat,page.selectedPeriodId,value);
        }catch{ /* Keep unavailable grades distinct from an empty publication. */ }
        if(live)setGradePage(previous=>({context:page,results:{...previous?.results,[seat.id]:result}}));
      }
    }
    void load();
    return ()=>{live=false;};
  },[context,status,subject,target,active,inDetail,preferences.showGrades,onLogout]);
  const inbox: InboxActions = {
    onRead: async items => {
      if(!period || !items.length || reading.current)return;
      reading.current=true;
      try {
        for(let i=0;i<items.length;i+=500){
          if(!await studentInbox(period,items.slice(i,i+500).map(item=>item.id))){onLogout();return;}
        }
      } catch { Alert.alert('No se pudo confirmar la lectura','Vuelve a consultar Avisos.'); }
      finally {reading.current=false;refresh();}
    },
    onGrades: item => {
      setTarget(null);
      setFromInbox(active === 'alerts');
      setSubject(item);
      setShowGrades(true);
      setActive('grades');
    },
  };

  function openTab(tab: TabId) {
    setTarget(null);
    setFromInbox(false);
    setShowGrades(false);
    setActive(tab);
  }

  useEffect(() => {
    if (active === 'home') return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if(target){setTarget(null);return true;}
      if (inDetail) {
        setShowGrades(false);
        if (fromInbox) setActive('alerts');
      }
      else setActive('home');
      return true;
    });
    return () => listener.remove();
  }, [active, inDetail, fromInbox,target]);

  const inboxContent=messages?.period!==period?<Text>Consultando avisos…</Text>:messages?.error?
    <Text>No se pudieron cargar los avisos. Comprueba tu conexión y vuelve a intentar.</Text>:
    <Inbox key={period} items={notices} {...inbox} />;
  if(target && status==='ready' && context){
    const item=resolveTarget(target,context.selectedPeriodId,notices);
    return <AcademicContext.Provider value={context}><SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[typography.title,styles.ink]}>Detalle del aviso</Text>
        {messages?.period!==period ? <Text>Consultando aviso…</Text> : messages?.error ?
          <Button label="Reintentar conexión" onPress={refresh}/> : item ?
          <NoticeCard item={item} {...inbox}/> : <Text>Este aviso no está disponible para tu cuenta.</Text>}
        <Button label="Volver a avisos" onPress={()=>setTarget(null)}/>
      </ScrollView>
    </SafeAreaView></AcademicContext.Provider>;
  }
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
            <Button label="Consultar trimestre vigente" onPress={() => {setTarget(null);select({});}} />
            {empty ? <AcademicContext.Provider value={context}>
              <Text style={typography.title}>Avisos</Text>
              {androidPush}
              {context.periods.filter(p=>p.available).map(p=><Button key={p.id}
                label={'Trimestre '+p.ordinal} variant={period===p.id?'primary':'secondary'}
                onPress={()=>select({periodId:p.id})}/>)}
              <Button label="Actualizar avisos" variant="secondary" onPress={refresh}/>
              {inboxContent}
              <Profile phone={androidPush} preferences={preferences} onChange={updatePreferences} onLogout={onLogout} />
            </AcademicContext.Provider> : <Button label="Cerrar sesión" variant="secondary" onPress={()=>confirmLogout(onLogout)} />}
          </>}
        </ScrollView>
      </SafeAreaView>
    );
  }
  const results=gradePage?.context===context?gradePage.results:{};
  const termData=results[subject.id];
  const data=termData?{...termData,notices}:null;
  const loadingGrades=<>
    <TermSelector data={context} onSelect={setSelectedTerm}/>
    <Text style={typography.cell}>{termData===null?'No se pudieron consultar las notas publicadas.':'Consultando notas…'}</Text>
    {termData===null && <Button label="Reintentar" onPress={()=>select({...selection})}/>}
  </>;
  const unread = notices.filter(item => !item.read).length;
  const badgeLabel=messages?.period!==period?'Consultando avisos':messages?.error?
    'Avisos, contador no disponible':`Avisos, ${unread} sin leer`;
  const current = tabs.find(tab => tab.id === active)!;
  return (
    <AcademicContext.Provider value={context}>
    <SafeAreaView style={styles.screen}>
      <ScrollView key={active + context.term + inDetail} contentContainerStyle={styles.content}>
        {active === 'home' ? (
          <Dashboard subject={subject} results={results} retry={()=>select({...selection})}
            notices={messages?.period!==period?undefined:messages?.error?null:notices}
            preferences={preferences} inbox={inbox} onSelect={setSelectedTerm}
            onSubjects={() => openTab('grades')} onOpen={openTab}/>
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
          <SubjectList data={context} results={results} onSelect={setSelectedTerm} onSubject={item => {
            setSubject(item);
            setShowGrades(true);
          }} />
        )}
        {inDetail && (data?<GradesScreen data={data} onSelect={setSelectedTerm} />:loadingGrades)}
        {active==='grades' && <Button label="Actualizar notas" variant="secondary" onPress={()=>select({...selection})}/>}
        {active === 'alerts' && (
          <>
            <TermSelector data={context} onSelect={setSelectedTerm} />
            {androidPush}
            <Button label="Actualizar avisos" variant="secondary" onPress={refresh} />
            {inboxContent}
          </>
        )}
        {active === 'profile' && <Profile phone={androidPush} preferences={preferences} onChange={updatePreferences} onLogout={onLogout} />}
      </ScrollView>
      <View style={styles.bar} accessibilityRole="tablist">
        {tabs.map(({ id, label, icon, outline }) => {
          const selected = active === id;
          const color = selected ? colors.ink : colors.surface;
          return (
            <Pressable
              key={id}
              accessibilityRole="tab"
              accessibilityLabel={id === 'alerts' && preferences.showBadge ? badgeLabel : label}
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
