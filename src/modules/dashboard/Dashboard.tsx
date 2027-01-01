import { useAcademic } from './academic';
import { useContext } from 'react';
import { StudentName } from '../auth/StudentName';
import { NoticeCard, type InboxActions } from '../notices/Inbox';
import type { Preferences } from '../settings/preferences';
import Ionicons from '@expo/vector-icons/Ionicons';
import { GradeSection } from '../grades/GradeSection';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../shared/components/Card';
import { Logo } from '../../shared/components/Logo';
import { colors, radius, spacing, typography } from '../../theme';
import type { Notice, Subject, Term, TermData } from './demo';
import { homeGrades, type Results } from './home';

type Destination = 'grades' | 'alerts';

type TermProps = { data: TermData; onSelect: (term: Term) => void };

export function TermSelector({ data, onSelect }: {data:Pick<TermData,'term'>;onSelect:(term:Term)=>void}) {
  const { periods } = useAcademic();
  return (
    <View style={styles.selector}>
      {periods.map(({ ordinal: term, available }) => {
        const locked = !available;
        const selected = term === data.term;
        return (
          <Pressable
            key={term}
            accessibilityRole="button"
            accessibilityLabel={`Trimestre ${term}`}
            accessibilityState={{ selected, disabled: locked }}
            disabled={locked}
            onPress={() => onSelect(term)}
            style={[styles.option, selected && styles.selected]}
          >
            {locked && <Ionicons name="lock-closed" size={13} color={colors.muted} />}
            <Text style={[typography.label, locked ? styles.muted : styles.ink]}>{term}.º trim.</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Summary({ data, onSubjects }: { data: TermData; onSubjects: () => void }) {
  const { categories, subtotal, grades } = data;
  const maximum = categories.reduce((sum, category) => sum + category.maximum, 0);

  return (
    <Card tone="dark" style={styles.summary}>
      <View style={styles.row}>
        <View style={styles.details}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${data.subject.name}, cambiar materia`}
            onPress={onSubjects} style={styles.changeSubject}>
            <Text style={[typography.subtitle, styles.white, { flexShrink: 1 }]}>{data.subject.name}</Text>
            <Ionicons name="chevron-down" size={18} color={colors.lime} />
          </Pressable>
          <Text style={[typography.helper, styles.soft]}>
            {subtotal === null ? 'Notas publicadas' : 'Subtotal del trimestre'}
          </Text>
          <Text style={[typography.score, styles.total]}>
            {subtotal ?? grades.length}
            {subtotal !== null && <Text style={[typography.body, styles.white]}> / {maximum} pts.</Text>}
          </Text>
        </View>
        <Image
          accessible={false}
          source={require('../../../assets/welcome.png')}
          resizeMode="contain"
          style={styles.notebook}
        />
      </View>
      <View style={styles.metrics}>
        {categories.map(({ label, points, maximum }, index) => (
          <View key={label} style={styles.metric}>
            <View style={styles.metricLabel}>
              <Text style={[typography.navigation, styles.white]}>{label}</Text>
              {points !== null && <Text style={[typography.navigation, styles.white]}>{points}/{maximum}</Text>}
            </View>
            {points === null ? (
              <Text style={[typography.helper, styles.soft]}>Promedio oculto</Text>
            ) : <View style={styles.track}>
              <View style={{
                width: `${100 * points / maximum}%`,
                backgroundColor: index % 2 ? colors.violet : colors.cyan,
                height: '100%',
              }} />
            </View>}
          </View>
        ))}
      </View>
    </Card>
  );
}

function SectionLink({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ver todo`}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      <Text style={[typography.subtitle, styles.ink]}>{title}</Text>
      <View style={styles.more}>
        <Text style={[typography.label, styles.muted]}>Ver todo</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.muted} />
      </View>
    </Pressable>
  );
}

export function SubjectList({ data, onSelect, onSubject,results }: {
  data:Pick<TermData,'term'>;onSelect:(term:Term)=>void;onSubject:(subject:Subject)=>void;
  results:Record<string,TermData|null|undefined>;
}) {
  const { subjects } = useAcademic();
  return (
    <>
      <TermSelector data={data} onSelect={onSelect} />
      <View style={styles.group}>
        {subjects.map(subject => {
          const result=results[subject.id];
          const count=result?.grades.length;
          return (
            <Pressable key={subject.id} accessibilityRole="button" onPress={() => onSubject(subject)}
              style={({ pressed }) => pressed && styles.pressed}>
              <Card style={styles.subjectRow}>
                <View style={[styles.icon, { backgroundColor: colors[subject.color] }]}>
                  <Ionicons name={subject.icon} size={26} color={colors.ink} />
                </View>
                <View style={styles.details}>
                  <Text style={[typography.subtitle, styles.ink]}>{subject.name}</Text>
                  <Text style={[typography.cell, styles.muted]}>
                    {result===null?'No se pudieron consultar las notas':count===undefined?'Consultando notas…':
                      count === 0 ? 'Sin notas publicadas' : count === 1 ? '1 nota publicada' : `${count} notas publicadas`}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.muted} />
              </Card>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

export function GradesScreen({ data, onSelect }: TermProps) {
  return (
    <>
      <TermSelector data={data} onSelect={onSelect} />
      <Text style={[typography.section, styles.ink]}>{data.subject.name}</Text>
      {data.subtotal !== null && (
        <Card tone="dark" style={styles.metricLabel}>
          <Text style={[typography.label, styles.white]}>Subtotal del trimestre</Text>
          <Text style={[typography.subtitle, styles.total]}>
            {data.subtotal}/{data.categories.reduce((sum, category) => sum + category.maximum, 0)}
          </Text>
        </Card>
      )}
      {!data.activities.length && (
        <Card>
          <Ionicons name="book-outline" size={32} color={colors.muted} />
          <Text style={[typography.subtitle, styles.ink]}>Aún no hay notas publicadas</Text>
          <Text style={[typography.cell, styles.muted]}>Aquí verás tus prácticos y exámenes cuando tu docente publique las notas de este trimestre.</Text>
        </Card>
      )}
      {data.activities.length > 0 && data.categories.map(category => (
        <GradeSection key={category.type} category={category}
          activities={data.activities.filter(activity => activity.type === category.type)} />
      ))}
    </>
  );
}

function GradeList({ grades, open }: {grades:ReturnType<typeof homeGrades>['recent'];open:(s:Subject)=>void}) {
  if (!grades.length) return <Text style={styles.muted}>Sin notas publicadas.</Text>;
  return (
    <Card style={styles.list}>
      {grades.map((grade, index) => (
        <Pressable key={grade.subject.id+grade.id} accessibilityRole="button" onPress={()=>open(grade.subject)}
          style={[styles.row, styles.item, index > 0 && styles.divider]}>
          <View style={[styles.icon, grade.type === 'Práctico' ? styles.practice : styles.exam]}>
            <Ionicons name={grade.type === 'Práctico' ? 'pencil' : 'document-text-outline'} size={20} />
          </View>
          <View style={styles.details}>
            <Text style={[typography.label, styles.ink]}>{grade.title}</Text>
            <Text style={[typography.helper, styles.muted]}>{grade.subject.name} · {grade.date}</Text>
          </View>
          <Text style={[typography.subtitle, styles.ink]}>
            {grade.score}<Text style={[typography.helper, styles.muted]}>/{grade.maximum}</Text>
          </Text>
        </Pressable>
      ))}
    </Card>
  );
}

export function Dashboard({ subject, results, notices, onSelect, onOpen, onSubjects, inbox, preferences, retry }: {
  subject:Subject;
  results:Results;
  notices:Notice[]|null|undefined;
  onSelect:(term:Term)=>void;
  retry:()=>void;
  preferences: Preferences;
  inbox: InboxActions;
  onOpen: (tab: Destination) => void;
  onSubjects: () => void;
}) {
  const displayName = useContext(StudentName);
  const { institution, academicYear, subjects,term } = useAcademic();
  const { grade, section } = subject.course;
  const data=results[subject.id];
  const {loading,failed,recent}=homeGrades(subjects,results,term);
  const unread=notices?.filter(n=>!n.read).length;
  return (
    <>
      <View style={styles.row}>
        <View style={styles.details}>
          <Text accessibilityRole="header" style={[typography.title, styles.ink]}>¡Hola, {displayName.split(' ')[0]}!</Text>
          <Text style={[typography.cell, styles.muted]}>{institution.name} · {grade}.º {section} · {academicYear}</Text>
        </View>
        <Logo symbolOnly size={64} />
      </View>
      <TermSelector data={{term}} onSelect={onSelect} />
      <View style={styles.row}>
        <Pressable accessibilityRole="button" onPress={onSubjects} style={[styles.details,styles.stat]}>
          <Text style={[typography.label,styles.ink]}>{subjects.length===1?'1 materia':subjects.length+' materias'}</Text>
        </Pressable>
        {preferences.showBadge && <Pressable accessibilityRole="button" onPress={()=>onOpen('alerts')} style={[styles.details,styles.stat]}>
          <Text style={[typography.label,styles.ink]}>{unread===undefined?'Ver avisos':unread+' sin leer'}</Text>
        </Pressable>}
      </View>
      {preferences.showGrades ? (
        <>
          {data && <Summary data={data} onSubjects={onSubjects} />}
          <View>
            <SectionLink title="Notas recientes" onPress={() => onOpen('grades')} />
            {(recent.length>0 || (!loading && !failed)) && <GradeList grades={recent} open={inbox.onGrades} />}
            {loading && <Text style={styles.muted}>Consultando notas…</Text>}
            {failed && <Text style={styles.muted}>No se pudieron consultar todas las materias.</Text>}
          </View>
        </>
      ) : (
        <Card tone="dark" style={styles.summary}>
          <Ionicons name="eye-off-outline" size={28} color={colors.lime} />
          <Text style={[typography.subtitle, styles.white]}>Calificaciones ocultas en Inicio</Text>
          <Pressable accessibilityRole="button" onPress={onSubjects} style={styles.changeSubject}>
            <Text style={[typography.label, styles.total]}>Ver mis materias</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.lime} />
          </Pressable>
        </Card>
      )}
      {preferences.showNotice && (
        <View>
          <SectionLink title="Último aviso" onPress={() => onOpen('alerts')} />
          {notices===undefined?<Text style={styles.muted}>Consultando avisos…</Text>:
            notices===null?<Text style={styles.muted}>No se pudieron consultar los avisos.</Text>:
            notices[0] ? <NoticeCard item={notices[0]} {...inbox} /> : (
            <Text style={styles.muted}>Aún no tienes avisos.</Text>
          )}
        </View>
      )}
      <Pressable accessibilityRole="button" style={styles.changeSubject} onPress={retry}>
        <Ionicons name="refresh-outline" size={20} color={colors.ink}/>
        <Text style={[typography.label,styles.ink]}>Actualizar inicio</Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  stat:{backgroundColor:colors.disabled,padding:spacing.md,borderRadius:radius.field,alignItems:'center'},
  subjectRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, gap: spacing.md },
  changeSubject: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', minHeight: 44 },
  selector: { flexDirection: 'row', backgroundColor: colors.disabled, padding: spacing.xs, borderRadius: radius.pill },
  option: {
    flex: 1, minHeight: 44, flexDirection: 'row', gap: spacing.xs,
    alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill,
  },
  selected: { backgroundColor: colors.lime },
  group: { gap: spacing.md },
  ink: { color: colors.ink, flexShrink: 1 },
  muted: { color: colors.muted },
  white: { color: colors.surface },
  soft: { color: colors.border },
  total: { color: colors.lime },
  summary: { padding: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  details: { flex: 1, gap: spacing.xs },
  notebook: { width: '38%', height: 104 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  metric: { flexGrow: 1, flexBasis: 116, gap: spacing.sm },
  metricLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.xs },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: '#283247' },
  link: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    minHeight: 48, gap: spacing.sm, flexWrap: 'wrap',
  },
  more: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  pressed: { opacity: 0.65 },
  list: { padding: 0, paddingHorizontal: spacing.lg, gap: 0 },
  item: { paddingVertical: spacing.lg },
  divider: { borderTopWidth: 1, borderColor: colors.disabled },
  icon: { padding: spacing.sm, borderRadius: radius.field },
  practice: { backgroundColor: colors.cyan },
  exam: { backgroundColor: colors.violet },
});
