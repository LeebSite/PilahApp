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
  background: '#F4F8F5',
  surface: '#FFFFFF',
  surfaceMuted: '#EDF4F0',
  surfaceContainer: '#E3ECE7',
  text: '#141F1B',
  textMuted: '#40524B',
  border: '#CDDCD5',
  primary: '#064E3B',
  onPrimary: '#FFFFFF',
  primaryContainer: '#E2F3EC',
  onPrimaryContainer: '#064E3B',
  secondary: '#006C53',
  accent: '#34D399',
  pale: '#B0F0D6',
  heroBackground: '#064E3B',
  heroText: '#FFFFFF',
  heroMuted: '#B0F0D6',
  keep: '#006E2D',
  keepContainer: '#E2F7E9',
  trash: '#BF0715',
  trashSolid: '#BF0715',
  trashContainer: '#FDECEC',
  onTrashContainer: '#690005',
  skip: '#904D00',
  skipContainer: '#FFF3E0',
  onSkipContainer: '#4D2600',
  warningBackground: '#FFF3E0',
  warningText: '#4D2600',
  overlay: 'rgba(0,0,0,0.55)',
};

const dark: Theme = {
  isDark: true,
  background: '#0B1512',
  surface: '#11201B',
  surfaceMuted: '#172A24',
  surfaceContainer: '#20362E',
  text: '#E4EFEA',
  textMuted: '#9BB3A9',
  border: '#243B32',
  primary: '#34D399',
  onPrimary: '#003825',
  primaryContainer: '#064E3B',
  onPrimaryContainer: '#B0F0D6',
  secondary: '#7CD8B8',
  accent: '#34D399',
  pale: '#B0F0D6',
  heroBackground: '#064E3B',
  heroText: '#FFFFFF',
  heroMuted: '#B0F0D6',
  keep: '#62DF7D',
  keepContainer: '#0D3B1E',
  trash: '#FFB4AB',
  trashSolid: '#BF0715',
  trashContainer: '#4A1216',
  onTrashContainer: '#FFDAD6',
  skip: '#FFB77D',
  skipContainer: '#45270A',
  onSkipContainer: '#FFDCC3',
  warningBackground: '#45270A',
  warningText: '#FFDCC3',
  overlay: 'rgba(0,0,0,0.65)',
};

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
