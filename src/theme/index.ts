import { StyleSheet } from 'react-native';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { Outfit_700Bold } from '@expo-google-fonts/outfit/700Bold';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';

export const fonts = {
  Outfit_600SemiBold,
  Outfit_700Bold,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
};

export const colors = {
  ink: '#020617',
  lime: '#C6FF00',
  cyan: '#22D3EE',
  violet: '#A78BFA',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  muted: '#526380',
  border: '#CBD5E1',
  disabled: '#E2E8F0',
  error: '#B42318',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { field: 12, card: 20, pill: 100 };

function type(fontFamily: keyof typeof fonts, fontSize: number, lineHeight: number) {
  return { fontFamily, fontSize, lineHeight };
}

export const typography = StyleSheet.create({
  title: type('Outfit_700Bold', 30, 38),
  section: type('Outfit_700Bold', 24, 32),
  subtitle: type('Outfit_600SemiBold', 20, 28),
  score: type('Outfit_700Bold', 32, 40),
  body: type('PlusJakartaSans_400Regular', 16, 24),
  button: type('PlusJakartaSans_700Bold', 16, 24),
  label: type('PlusJakartaSans_600SemiBold', 14, 20),
  list: type('PlusJakartaSans_500Medium', 16, 24),
  cell: type('PlusJakartaSans_500Medium', 14, 20),
  navigation: type('PlusJakartaSans_600SemiBold', 12, 16),
  helper: type('PlusJakartaSans_400Regular', 12, 18),
});
