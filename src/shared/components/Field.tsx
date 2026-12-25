import { useState, type ComponentProps, type ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';

type FieldProps = ComponentProps<typeof TextInput> & {
  labelAction?: ReactNode;
  label: string;
  hint?: string;
  error?: string;
};

export function Field({ label, labelAction, hint, error, onFocus, onBlur, style, ...props }: FieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.group}>
      <View style={styles.header}>
        <Text style={[typography.label, styles.label]}>{label}</Text>
        {labelAction}
      </View>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error || hint}
        placeholderTextColor={colors.muted}
        {...props}
        onFocus={event => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={event => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          typography.body,
          styles.input,
          focused && styles.focused,
          error ? styles.invalid : null,
          props.editable === false && styles.disabled,
          style,
        ]}
      />
      {error || hint ? (
        <Text accessibilityLiveRegion="polite" style={[typography.helper, styles.hint, error ? styles.error : null]}>
          {error || hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  header: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.xs },
  label: { color: colors.ink },
  input: {
    color: colors.ink,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1.5,
    borderRadius: radius.field,
    minHeight: 52,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  focused: { borderColor: colors.ink },
  invalid: { borderColor: colors.error },
  disabled: { backgroundColor: colors.disabled, color: colors.muted },
  hint: { color: colors.muted },
  error: { color: colors.error },
});
