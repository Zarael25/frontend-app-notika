import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
  const subject = subjects.find(s => s.id === item.subjectId);
  const type = types[item.kind];
  const linked = subject && item.kind !== 'announcement';
  return (
    <Card style={[styles.card, !item.read && styles.unread]}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: item.read ? colors.disabled : type.color }]}>
          <Ionicons name={type.icon} size={20} color={colors.ink} />
        </View>
        <View style={styles.flex}>
          <Text style={[typography.label, styles.ink]}>{type.label}</Text>
          <Text style={[typography.helper, styles.muted]}>{subject?.name} · {item.date}</Text>
        </View>
        {!item.read && <View accessibilityLabel="Sin leer" accessible style={styles.dot} />}
      </View>
      <Text style={[typography.cell, item.read ? styles.muted : styles.ink]}>{item.title}</Text>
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
            style={styles.action} onPress={() => { onRead([item]); onGrades(subject); }}>
            <Text style={[typography.navigation, styles.ink]}>Ver notas</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.ink} />
          </Pressable>
        )}
      </View>
    </Card>
  );
}

export function Inbox({ items, filter, onFilter, ...actions }: InboxActions & {
  items: Notice[];
  filter: Subject | null;
  onFilter: (subject: Subject | null) => void;
}) {
  const { subjects } = useAcademic();
  const [expanded, setExpanded] = useState(false);
  const visible = items.filter(item => !filter || filter.id === item.subjectId);
  const unread = visible.filter(item => !item.read);
  return (
    <View style={styles.list}>
      <Card style={styles.menu}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
          onPress={() => setExpanded(!expanded)} style={styles.row}>
          <Ionicons name="filter-outline" size={19} color={colors.ink} />
          <Text style={[typography.label, styles.flex]}>{filter?.name ?? 'Todas las materias'}</Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.ink} />
        </Pressable>
        {expanded && [null, ...subjects].map(subject => (
          <Pressable key={subject?.id ?? 'all'} accessibilityRole="button"
            accessibilityState={{ selected: subject === filter }}
            onPress={() => { onFilter(subject); setExpanded(false); }} style={styles.row}>
            <Text style={[typography.cell, styles.flex]}>{subject?.name ?? 'Todas las materias'}</Text>
            {subject === filter && <Ionicons name="checkmark" size={20} color={colors.ink} />}
          </Pressable>
        ))}
      </Card>
      {visible.length ? (
        <View style={styles.actions}>
          <Text accessibilityLiveRegion="polite" style={[typography.label, styles.muted]}>
            {unread.length ? `${unread.length} sin leer` : filter ? 'Todo leído en esta materia' : 'Todo leído'}
          </Text>
          {!!unread.length && (
            <Pressable accessibilityRole="button" style={styles.action} onPress={() => actions.onRead(unread)}>
              <Ionicons name="checkmark-done" size={19} color={colors.ink} />
              <Text style={[typography.label, styles.ink]}>Marcar todos como leídos</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <Card>
          <Ionicons name="notifications-off-outline" size={28} color={colors.muted} />
          <Text style={[typography.cell, styles.muted]}>No hay avisos {filter ? 'de esta materia ' : ''}para este trimestre.</Text>
        </Card>
      )}
      {visible.map(item => <NoticeCard key={item.id} item={item} {...actions} />)}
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
