// Department color theming system

export interface DepartmentTheme {
  primary: string;
  secondary: string;
  accent: string;
  gradient: string;
  text: string;
  border: string;
}

// Predefined themes for common departments
const departmentThemes: Record<string, DepartmentTheme> = {
  'Engineering': {
    primary: '#3B82F6', // Blue
    secondary: '#DBEAFE',
    accent: '#1E40AF',
    gradient: 'from-blue-400 to-blue-600',
    text: 'text-blue-900',
    border: 'border-blue-400'
  },
  'Product': {
    primary: '#8B5CF6', // Purple
    secondary: '#EDE9FE',
    accent: '#5B21B6',
    gradient: 'from-purple-400 to-purple-600',
    text: 'text-purple-900',
    border: 'border-purple-400'
  },
  'Design': {
    primary: '#EC4899', // Pink
    secondary: '#FCE7F3',
    accent: '#BE185D',
    gradient: 'from-pink-400 to-pink-600',
    text: 'text-pink-900',
    border: 'border-pink-400'
  },
  'Marketing': {
    primary: '#F59E0B', // Amber
    secondary: '#FEF3C7',
    accent: '#D97706',
    gradient: 'from-amber-400 to-amber-600',
    text: 'text-amber-900',
    border: 'border-amber-400'
  },
  'Sales': {
    primary: '#10B981', // Emerald
    secondary: '#D1FAE5',
    accent: '#059669',
    gradient: 'from-emerald-400 to-emerald-600',
    text: 'text-emerald-900',
    border: 'border-emerald-400'
  },
  'Finance': {
    primary: '#059669', // Green
    secondary: '#D1FAE5',
    accent: '#047857',
    gradient: 'from-green-400 to-green-600',
    text: 'text-green-900',
    border: 'border-green-400'
  },
  'HR': {
    primary: '#DC2626', // Red
    secondary: '#FEE2E2',
    accent: '#B91C1C',
    gradient: 'from-red-400 to-red-600',
    text: 'text-red-900',
    border: 'border-red-400'
  },
  'Operations': {
    primary: '#EA580C', // Orange
    secondary: '#FED7AA',
    accent: '#C2410C',
    gradient: 'from-orange-400 to-orange-600',
    text: 'text-orange-900',
    border: 'border-orange-400'
  },
  'Legal': {
    primary: '#64748B', // Slate
    secondary: '#E2E8F0',
    accent: '#334155',
    gradient: 'from-slate-400 to-slate-600',
    text: 'text-slate-900',
    border: 'border-slate-400'
  },
  'Customer Success': {
    primary: '#14B8A6', // Teal
    secondary: '#CCFBF1',
    accent: '#0D9488',
    gradient: 'from-teal-400 to-teal-600',
    text: 'text-teal-900',
    border: 'border-teal-400'
  },
  'Security': {
    primary: '#7C3AED', // Violet
    secondary: '#EDE9FE',
    accent: '#6D28D9',
    gradient: 'from-violet-400 to-violet-600',
    text: 'text-violet-900',
    border: 'border-violet-400'
  },
  'Data': {
    primary: '#0EA5E9', // Sky
    secondary: '#E0F2FE',
    accent: '#0284C7',
    gradient: 'from-sky-400 to-sky-600',
    text: 'text-sky-900',
    border: 'border-sky-400'
  },
  'Executive': {
    primary: '#4B5563', // Gray
    secondary: '#F3F4F6',
    accent: '#1F2937',
    gradient: 'from-gray-400 to-gray-600',
    text: 'text-gray-900',
    border: 'border-gray-400'
  }
};

// Color palette for auto-generation
const colorPalettes = [
  { primary: '#06B6D4', secondary: '#CFFAFE', accent: '#0891B2', gradient: 'from-cyan-400 to-cyan-600' },
  { primary: '#F97316', secondary: '#FED7AA', accent: '#EA580C', gradient: 'from-orange-400 to-orange-600' },
  { primary: '#84CC16', secondary: '#ECFCCB', accent: '#65A30D', gradient: 'from-lime-400 to-lime-600' },
  { primary: '#6366F1', secondary: '#E0E7FF', accent: '#4F46E5', gradient: 'from-indigo-400 to-indigo-600' },
  { primary: '#A855F7', secondary: '#F3E8FF', accent: '#9333EA', gradient: 'from-purple-400 to-purple-600' },
  { primary: '#EF4444', secondary: '#FEE2E2', accent: '#DC2626', gradient: 'from-red-400 to-red-600' },
  { primary: '#22C55E', secondary: '#BBF7D0', accent: '#16A34A', gradient: 'from-green-400 to-green-600' },
  { primary: '#FACC15', secondary: '#FEF3C7', accent: '#EAB308', gradient: 'from-yellow-400 to-yellow-600' }
];

// Cache for generated themes
const generatedThemes = new Map<string, DepartmentTheme>();

// Hash function to consistently assign colors
const hashString = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
};

export const getDepartmentTheme = (department: string): DepartmentTheme => {
  // Check predefined themes first
  const normalizedDept = Object.keys(departmentThemes).find(
    key => key.toLowerCase() === department.toLowerCase()
  );
  
  if (normalizedDept) {
    return departmentThemes[normalizedDept];
  }
  
  // Check cache
  if (generatedThemes.has(department)) {
    return generatedThemes.get(department)!;
  }
  
  // Generate consistent theme based on department name
  const hash = hashString(department);
  const paletteIndex = hash % colorPalettes.length;
  const palette = colorPalettes[paletteIndex];
  
  const theme: DepartmentTheme = {
    primary: palette.primary,
    secondary: palette.secondary,
    accent: palette.accent,
    gradient: palette.gradient,
    text: `text-${palette.gradient.split('-')[1]}-900`,
    border: `border-${palette.gradient.split('-')[1]}-400`
  };
  
  generatedThemes.set(department, theme);
  return theme;
};

export const getRoleLevelColor = (role: string): string => {
  const normalizedRole = role.toLowerCase();
  
  if (normalizedRole.includes('ceo') || normalizedRole.includes('president')) {
    return '#1F2937'; // Gray-800
  }
  if (normalizedRole.includes('chief') || normalizedRole.includes('cto') || normalizedRole.includes('cfo')) {
    return '#374151'; // Gray-700
  }
  if (normalizedRole.includes('vp') || normalizedRole.includes('vice president')) {
    return '#4B5563'; // Gray-600
  }
  if (normalizedRole.includes('director')) {
    return '#6B7280'; // Gray-500
  }
  if (normalizedRole.includes('manager') || normalizedRole.includes('lead')) {
    return '#9CA3AF'; // Gray-400
  }
  if (normalizedRole.includes('senior') || normalizedRole.includes('staff') || normalizedRole.includes('principal')) {
    return '#D1D5DB'; // Gray-300
  }
  
  return '#E5E7EB'; // Gray-200 for others
};

export const getNodeColorByHierarchy = (depth: number): string => {
  const colors = [
    '#1E293B', // Slate-900 - Top level
    '#334155', // Slate-700
    '#475569', // Slate-600
    '#64748B', // Slate-500
    '#94A3B8', // Slate-400
    '#CBD5E1', // Slate-300
    '#E2E8F0', // Slate-200
    '#F1F5F9'  // Slate-100
  ];
  
  return colors[Math.min(depth, colors.length - 1)];
};

// Get a contrasting text color for any background
export const getContrastingTextColor = (hexColor: string): string => {
  // Convert hex to RGB
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
  // Return black or white based on luminance
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
};