import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radius, spacing } from '../../theme';

export function Card({ tone = 'light', style, ...props }: ViewProps & { tone?: 'light' | 'dark' }) {
  return <View {...props} style={[styles.card, styles[tone], style]} />;
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, padding: spacing.xl, gap: spacing.lg },
  light: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.disabled },
  dark: { backgroundColor: colors.ink },
});
