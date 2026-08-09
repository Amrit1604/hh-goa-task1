export type ThemeId = 'official' | 'silk' | 'golden' | 'midnight';

export type ThemeConfig = {
  id: ThemeId;
  label: string;
  subtitle: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  panel: string;
  panelSoft: string;
  outline: string;
  titleFont: string;
  bodyFont: string;
  frameShape: 'circle' | 'hexagon';
  pattern?: 'palm' | 'speed' | 'pow' | 'cyber';
  duotone: {
    dark: string;
    mid: string;
    light: string;
    accent: string;
  };
};

export const themes: ThemeConfig[] = [
  {
    id: 'official',
    label: 'HH Goa Classic',
    subtitle: 'Deep Forest Green + Sun Yellow + Hot Pink',
    primary: '#e8177d',
    secondary: '#f7cf3b',
    accent: '#0f4a2e',
    text: '#f7cf3b',
    panel: '#07130e',
    panelSoft: 'rgba(7, 19, 14, 0.85)',
    outline: '#f7cf3b',
    titleFont: 'Playfair Display, Georgia, serif',
    bodyFont: 'JetBrains Mono, monospace',
    frameShape: 'circle',
    duotone: {
      dark: '#07130e',
      mid: '#0f4a2e',
      light: '#f7cf3b',
      accent: '#e8177d'
    }
  },
  {
    id: 'silk',
    label: 'Sun-Bleached Silk',
    subtitle: 'Gold Yellow + Deep Green Contrast',
    primary: '#f7cf3b',
    secondary: '#e8177d',
    accent: '#0f4a2e',
    text: '#f7cf3b',
    panel: '#07130e',
    panelSoft: 'rgba(7, 19, 14, 0.85)',
    outline: '#f7cf3b',
    titleFont: 'Playfair Display, serif',
    bodyFont: 'Inter, sans-serif',
    frameShape: 'circle',
    duotone: {
      dark: '#07130e',
      mid: '#0f4a2e',
      light: '#f7cf3b',
      accent: '#e8177d'
    }
  },
  {
    id: 'golden',
    label: 'Golden Hour Surf',
    subtitle: 'Warm Sunset Yellow + Deep Forest',
    primary: '#f7cf3b',
    secondary: '#f7cf3b',
    accent: '#e8177d',
    text: '#f7cf3b',
    panel: '#07130e',
    panelSoft: 'rgba(7, 19, 14, 0.85)',
    outline: '#f7cf3b',
    titleFont: 'Playfair Display, serif',
    bodyFont: 'JetBrains Mono, monospace',
    frameShape: 'hexagon',
    duotone: {
      dark: '#07130e',
      mid: '#146b3a',
      light: '#f7cf3b',
      accent: '#f7cf3b'
    }
  },
  {
    id: 'midnight',
    label: 'Midnight Coast',
    subtitle: 'Deep Night Green + Yellow Edge',
    primary: '#e8177d',
    secondary: '#f7cf3b',
    accent: '#0f4a2e',
    text: '#f7cf3b',
    panel: '#07130e',
    panelSoft: 'rgba(7, 19, 14, 0.85)',
    outline: '#f7cf3b',
    titleFont: 'Playfair Display, serif',
    bodyFont: 'JetBrains Mono, monospace',
    frameShape: 'circle',
    duotone: {
      dark: '#050c09',
      mid: '#0f4a2e',
      light: '#f7cf3b',
      accent: '#e8177d'
    }
  }
];

export const themeById = Object.fromEntries(themes.map((t) => [t.id, t])) as Record<ThemeId, ThemeConfig>;
