import { useColorScheme } from 'react-native';

// Token warna mengikuti desain Google Stitch yang disetujui Muhammad
// (stitch_pilah_ios_gallery_cleaner/pilah_design_system.md).
export type Theme = {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceMuted: string;
  surfaceContainer: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  accent: string;
  pale: string;
  heroBackground: string;
  heroText: string;
  heroMuted: string;
  keep: string;
  keepContainer: string;
  trash: string;
  trashSolid: string;
  trashContainer: string;
  onTrashContainer: string;
  skip: string;
  skipContainer: string;
  onSkipContainer: string;
  warningBackground: string;
  warningText: string;
  overlay: string;
};

const light: Theme = {
  isDark: false,
  background: '#F4F6F4',
  surface: '#FFFFFF',
  surfaceMuted: '#FFFFFF',
  surfaceContainer: '#EEF2EF',
  text: '#12211B',
  textMuted: '#5C6B64',
  border: 'rgba(11,31,24,0.08)',
  primary: '#047857',
  onPrimary: '#FFFFFF',
  primaryContainer: '#E7F5EF',
  onPrimaryContainer: '#064E3B',
  secondary: '#0D9488',
  accent: '#34D399',
  pale: '#A7F3D0',
  heroBackground: '#047857',
  heroText: '#FFFFFF',
  heroMuted: 'rgba(255,255,255,0.78)',
  keep: '#34D399',
  keepContainer: '#E7F5EF',
  trash: '#DC2626',
  trashSolid: '#DC2626',
  trashContainer: '#FEF2F2',
  onTrashContainer: '#991B1B',
  skip: '#D97706',
  skipContainer: '#FFFBEB',
  onSkipContainer: '#92400E',
  warningBackground: '#FFFBEB',
  warningText: '#92400E',
  overlay: 'rgba(0,0,0,0.55)',
};

const dark: Theme = {
  isDark: true,
  background: '#0B0F0E',
  surface: '#161C1A',
  surfaceMuted: '#1D2421',
  surfaceContainer: '#1D2421',
  text: '#F4F7F5',
  textMuted: '#9AA8A2',
  border: 'rgba(255,255,255,0.08)',
  primary: '#047857',
  onPrimary: '#FFFFFF',
  primaryContainer: '#173B2D',
  onPrimaryContainer: '#A7F3D0',
  secondary: '#0D9488',
  accent: '#34D399',
  pale: '#A7F3D0',
  heroBackground: '#047857',
  heroText: '#FFFFFF',
  heroMuted: 'rgba(255,255,255,0.78)',
  keep: '#34D399',
  keepContainer: '#173B2D',
  trash: '#F87171',
  trashSolid: '#DC2626',
  trashContainer: '#3B0A0A',
  onTrashContainer: '#F87171',
  skip: '#D97706',
  skipContainer: '#3A2D12',
  onSkipContainer: '#FCD34D',
  warningBackground: '#3A2D12',
  warningText: '#FCD34D',
  overlay: 'rgba(0,0,0,0.65)',
};

export const typeScale = {
  display: { fontSize: 40, lineHeight: 44 },
  headline: { fontSize: 26, lineHeight: 30 },
  title: { fontSize: 18, lineHeight: 24 },
  body: { fontSize: 16, lineHeight: 22 },
  sub: { fontSize: 14, lineHeight: 20 },
  caption: { fontSize: 12, lineHeight: 16 },
} as const;

export const fonts = {
  display: 'RedHatText_700Bold',
  displaySemi: 'RedHatText_600SemiBold',
  body: 'InstrumentSans_400Regular',
  bodySemi: 'InstrumentSans_600SemiBold',
  mono: 'SourceCodePro_500Medium',
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}
