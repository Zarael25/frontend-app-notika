import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../shared/components/Card';
import { colors, radius, spacing, typography } from '../../theme';
import type { Activity, TermData } from '../dashboard/demo';

const statuses = {
  published: { label: 'Publicada', color: '#166534', backgroundColor: '#DCFCE7' },
  new: { label: 'Nueva', color: '#075985', backgroundColor: '#E0F2FE' },
  updated: { label: 'Actualizada', color: '#9A3412', backgroundColor: '#FFEDD5' },
  pending: { label: 'Pendiente', color: colors.muted, backgroundColor: colors.disabled },
};

function ActivityRow({ activity, onOpen }: {
  activity: Activity;
  onOpen?: (id: string) => void;
}) {
  const { label, color, backgroundColor } = statuses[activity.status ?? 'published'];
  const content = (
    <View style={styles.row} accessible={!onOpen}>
      <View style={styles.info}>
        <Text style={[typography.label, styles.ink]}>{activity.title}</Text>
        <View style={styles.meta}>
          <Text style={[typography.helper, styles.muted]}>{activity.date}</Text>
          <Text style={[typography.navigation, styles.badge, { color, backgroundColor }]}>{label}</Text>
        </View>
      </View>
      <Text style={[typography.subtitle, styles.ink]}>
        {activity.score ?? '—'}<Text style={[typography.cell, styles.muted]}>/{activity.maximum}</Text>
      </Text>
    </View>
  );
  return onOpen ? (
    <Pressable accessibilityRole="button" onPress={() => onOpen(activity.id)}>{content}</Pressable>
  ) : content;
}

type Props = {
  category: TermData['categories'][number];
  activities: Activity[];
  onOpen?: (id: string) => void;
};

export function GradeSection({ category, activities, onOpen }: Props) {
  const [expanded, setExpanded] = useState(true);
  const { points, maximum, label, type } = category;
  const practice = type === 'Práctico';
  const backgroundColor = practice ? colors.cyan : colors.violet;
  const count = activities.length;
  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${label}, ${count} ${count === 1 ? 'actividad' : 'actividades'}`}
        onPress={() => setExpanded(value => !value)}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      >
        <View style={[styles.icon, { backgroundColor }]}>
          <Ionicons name={practice ? 'pencil' : 'document-text-outline'} size={18} color={colors.ink} />
        </View>
        <Text style={[typography.subtitle, styles.ink, styles.title]}>{label}</Text>
        <Text style={[typography.label, styles.count]}>{count}</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
      </Pressable>
      {expanded && (count ? activities.map(activity => (
        <ActivityRow key={activity.id} activity={activity} onOpen={onOpen} />
      )) : <Text style={[typography.cell, styles.row, styles.muted]}>Sin actividades en este trimestre.</Text>)}
      <View style={styles.footer}>
        <View style={styles.meta}>
          {points === null && <Ionicons name="lock-closed" size={14} color={colors.muted} />}
          <Text style={[typography.label, styles.muted, styles.title]}>
            {points === null ? 'Promedio oculto' : 'Promedio'}
          </Text>
          <Text style={[typography.label, styles.ink]}>{points === null ? `Máx. ${maximum} pts.` : `${points}/${maximum}`}</Text>
        </View>
        {points !== null && maximum > 0 && (
          <View style={styles.track} accessibilityRole="progressbar" accessibilityLabel={label}
            accessibilityValue={{ min: 0, now: points, max: maximum }}>
            <View style={{ backgroundColor, height: '100%', width: `${Math.min(100, 100 * points / maximum)}%` }} />
          </View>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0, gap: 0, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  icon: { padding: spacing.sm, borderRadius: radius.field },
  title: { flex: 1 },
  ink: { color: colors.ink },
  muted: { color: colors.muted },
  pressed: { opacity: 0.7 },
  count: { backgroundColor: colors.disabled, color: colors.ink, paddingHorizontal: spacing.sm, borderRadius: radius.pill },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg, borderTopWidth: 1, borderColor: colors.disabled,
  },
  info: { flex: 1, gap: spacing.xs },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  badge: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  footer: { backgroundColor: '#F1F5F9', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm },
  track: { backgroundColor: colors.disabled, height: 6, borderRadius: radius.pill, overflow: 'hidden' },
});
