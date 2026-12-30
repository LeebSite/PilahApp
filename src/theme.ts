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
  background: '#F6F5F0',
  surface: '#FFFEFA',
  surfaceMuted: '#F0EFE9',
  surfaceContainer: '#E8E7DF',
  text: '#181A18',
  textMuted: '#5A5E5B',
  border: '#E2E0D8',
  primary: '#047857',
  onPrimary: '#FFFFFF',
  primaryContainer: '#E8F7F0',
  onPrimaryContainer: '#064E3B',
  secondary: '#3B6E8C',
  accent: '#34D399',
  pale: '#A7F3D0',
  heroBackground: '#FFFFFF',
  heroText: '#181A18',
  heroMuted: '#5A5E5B',
  keep: '#047857',
  keepContainer: '#E8F7F0',
  trash: '#C83232',
  trashSolid: '#C83232',
  trashContainer: '#FCEEEE',
  onTrashContainer: '#7A1616',
  skip: '#9A5B13',
  skipContainer: '#FDF4E7',
  onSkipContainer: '#5C3406',
  warningBackground: '#FDF4E7',
  warningText: '#5C3406',
  overlay: 'rgba(0,0,0,0.55)',
};

const dark: Theme = {
  isDark: true,
  background: '#111312',
  surface: '#1A1D1B',
  surfaceMuted: '#202422',
  surfaceContainer: '#2A2F2C',
  text: '#F2F3F0',
  textMuted: '#9CA39E',
  border: '#2C302D',
  primary: '#34D399',
  onPrimary: '#052E1E',
  primaryContainer: '#132A21',
  onPrimaryContainer: '#A7F3D0',
  secondary: '#7CB4D4',
  accent: '#34D399',
  pale: '#A7F3D0',
  heroBackground: '#1A1D1B',
  heroText: '#F2F3F0',
  heroMuted: '#9CA39E',
  keep: '#34D399',
  keepContainer: '#132A21',
  trash: '#F87171',
  trashSolid: '#C83232',
  trashContainer: '#331616',
  onTrashContainer: '#FECACA',
  skip: '#FBBF24',
  skipContainer: '#2E2312',
  onSkipContainer: '#FDE68A',
  warningBackground: '#2E2312',
  warningText: '#FDE68A',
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
