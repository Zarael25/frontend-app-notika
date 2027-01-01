import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { inboxView } from './messages';
import { Card } from '../../shared/components/Card';
import { colors, radius, spacing, typography } from '../../theme';
import { useAcademic } from '../dashboard/academic';
import type { Notice, Subject } from '../dashboard/demo';

const types = {
  grade: { label: 'Nueva nota', icon: 'document-text-outline', color: colors.cyan },
  update: { label: 'Nota modificada', icon: 'create-outline', color: '#FED7AA' },
  average: { label: 'Promedio publicado', icon: 'stats-chart-outline', color: colors.lime },
  announcement: { label: 'Comunicado', icon: 'megaphone-outline', color: colors.violet },
} as const;

export type InboxActions = {
  onRead: (items: Notice[]) => void;
  onGrades: (subject: Subject) => void;
};

export function NoticeCard({ item, onRead, onGrades }: InboxActions & { item: Notice }) {
  const { subjects } = useAcademic();
  const subject = subjects.find(s => s.id === item.gradeSeat);
  const type = types[item.kind];
  const linked = subject && item.kind === 'grade';
  return (
    <Card style={[styles.card, !item.read && styles.unread]}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: item.read ? colors.disabled : type.color }]}>
          <Ionicons name={type.icon} size={20} color={colors.ink} />
        </View>
        <View style={styles.flex}>
          <Text style={[typography.label, styles.ink]}>{type.label}</Text>
          <Text style={[typography.helper, styles.muted]}>{item.subjectName ?? subject?.name} · {item.date}</Text>
        </View>
        {!item.read && <View accessibilityLabel="Sin leer" accessible style={styles.dot} />}
      </View>
      <Text style={[typography.cell, item.read ? styles.muted : styles.ink]}>{item.title}</Text>
      {!!item.message && <Text style={[typography.body,styles.ink]}>{item.message}</Text>}
      <View style={styles.actions}>
        {item.read ? (
          <View style={styles.action}>
            <Ionicons name="checkmark-done" size={17} color={colors.muted} />
            <Text style={[typography.navigation, styles.muted]}>Leído</Text>
          </View>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={`Marcar como leído: ${item.title}`}
            onPress={() => onRead([item])} style={styles.action}>
            <Ionicons name="checkmark" size={17} color={colors.muted} />
            <Text style={[typography.navigation, styles.muted]}>Marcar como leído</Text>
          </Pressable>
        )}
        {linked && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Ver notas de ${subject.name}`}
            style={styles.action} onPress={() => onGrades(subject)}>
            <Text style={[typography.navigation, styles.ink]}>Ver notas</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.ink} />
          </Pressable>
        )}
      </View>
    </Card>
  );
}

export function Inbox({ items, ...actions }: InboxActions & {
  items: Notice[];
}) {
  const { subjects } = useAcademic();
  const [expanded, setExpanded] = useState(false);
  const [filter,setFilter]=useState<string|null>(null);
  const [checked,setChecked]=useState(new Set<string>());
  const options=new Map(subjects.map(s=>[s.id,s.name]));
  for(const item of items)if(!options.has(item.subjectId))options.set(item.subjectId,item.subjectName||'Historial');
  const {visible,unread,selected,periodUnread}=inboxView(items,filter,checked);
  function mark(){
    const rows=selected.length?selected:unread;
    Alert.alert('Confirmar lectura',`Se marcarán como leídos ${rows.length} avisos de esta vista.`,[
      {text:'Cancelar',style:'cancel'},
      {text:'Marcar como leídos',onPress:()=>{setChecked(new Set());actions.onRead(rows);}},
    ]);
  }
  return (
    <View style={styles.list}>
      <Card style={styles.menu}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
          onPress={() => setExpanded(!expanded)} style={styles.row}>
          <Ionicons name="filter-outline" size={19} color={colors.ink} />
          <Text style={[typography.label, styles.flex]}>{filter ? options.get(filter) : 'Todas las materias'}</Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.ink} />
        </Pressable>
        {expanded && [null, ...options.keys()].map(subject => (
          <Pressable key={subject ?? 'all'} accessibilityRole="button"
            accessibilityState={{ selected: subject === filter }}
            onPress={() => { setFilter(subject); setChecked(new Set()); setExpanded(false); }} style={styles.row}>
            <Text style={[typography.cell, styles.flex]}>{subject ? options.get(subject) : 'Todas las materias'}</Text>
            {subject === filter && <Ionicons name="checkmark" size={20} color={colors.ink} />}
          </Pressable>
        ))}
      </Card>
      <Text accessibilityLiveRegion="polite" style={[typography.label, styles.muted]}>
        {`Sin leer en esta vista (${unread.length}) · En el trimestre (${periodUnread})`}
      </Text>
      {visible.length ? (
        <View style={styles.actions}>
          <Text accessibilityLiveRegion="polite" style={[typography.label, styles.muted]}>
            {unread.length ? `${visible.length} en esta vista` : filter ? 'Todo leído en esta materia' : 'Todo leído'}
          </Text>
          {!!unread.length && (
            <Pressable accessibilityRole="button" style={styles.action} onPress={mark}>
              <Ionicons name="checkmark-done" size={19} color={colors.ink} />
              <Text style={[typography.label, styles.ink]}>{selected.length?`Marcar selección (${selected.length})`:`Marcar visibles (${unread.length})`}</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <Card>
          <Ionicons name="notifications-off-outline" size={28} color={colors.muted} />
          <Text style={[typography.cell, styles.muted]}>No hay avisos {filter ? 'de esta materia ' : ''}para este trimestre.</Text>
        </Card>
      )}
      {visible.map(item => <View key={item.id}>
        {!item.read && unread.length>1 && <Pressable accessibilityRole="checkbox"
          accessibilityLabel={'Seleccionar '+item.title} accessibilityState={{checked:checked.has(item.id)}}
          style={styles.action} onPress={()=>{
            const next=new Set(checked);
            if(next.has(item.id))next.delete(item.id);else next.add(item.id);
            setChecked(next);
          }}>
          <Ionicons name={checked.has(item.id)?'checkbox':'square-outline'} size={21} color={colors.ink}/>
          <Text style={typography.label}>Seleccionar</Text>
        </Pressable>}
        <NoticeCard item={item} {...actions} />
      </View>)}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  menu: { padding: 0, paddingHorizontal: spacing.lg, gap: 0 },
  card: { padding: spacing.lg, paddingBottom: spacing.xs, gap: spacing.xs },
  unread: { borderColor: '#A5DDE9' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 44 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', minHeight: 44 },
  action: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: 44 },
  icon: { padding: spacing.sm, borderRadius: radius.field },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#007C99' },
  flex: { flex: 1 },
  ink: { color: colors.ink },
  muted: { color: colors.muted },
});
