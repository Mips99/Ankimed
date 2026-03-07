export const CATEGORY_CONFIG = {
  'Cardiología': {
    icon: 'cardiology',
    color: '#EF4444',
    lightBg: '#FEF2F2',
    darkBg: '#1C1215',
    textColor: '#EF4444',
  },
  'Neumología': {
    icon: 'pulmonology',
    color: '#3B82F6',
    lightBg: '#EFF6FF',
    darkBg: '#111827',
    textColor: '#3B82F6',
  },
  'Nefrología': {
    icon: 'nephrology',
    color: '#8B5CF6',
    lightBg: '#F5F3FF',
    darkBg: '#13111C',
    textColor: '#8B5CF6',
  },
  'Neurología': {
    icon: 'neurology',
    color: '#EC4899',
    lightBg: '#FDF2F8',
    darkBg: '#1C1118',
    textColor: '#EC4899',
  },
  'Endocrinología': {
    icon: 'endocrinology',
    color: '#F59E0B',
    lightBg: '#FFFBEB',
    darkBg: '#1A1708',
    textColor: '#F59E0B',
  },
  'Gastroenterología': {
    icon: 'gastroenterology',
    color: '#10B981',
    lightBg: '#ECFDF5',
    darkBg: '#0D1B16',
    textColor: '#10B981',
  },
  'Infectología': {
    icon: 'microbiology',
    color: '#06B6D4',
    lightBg: '#ECFEFF',
    darkBg: '#0D1920',
    textColor: '#06B6D4',
  },
  'Hematología': {
    icon: 'bloodtype',
    color: '#DC2626',
    lightBg: '#FEF2F2',
    darkBg: '#1C1010',
    textColor: '#DC2626',
  },
  'Geriatría': {
    icon: 'elderly',
    color: '#7C3AED',
    lightBg: '#F5F3FF',
    darkBg: '#151120',
    textColor: '#7C3AED',
  },
  'Diabetes': {
    icon: 'water_drop',
    color: '#EA580C',
    lightBg: '#FFF7ED',
    darkBg: '#1A140D',
    textColor: '#EA580C',
  },
  'Oncología': {
    icon: 'oncology',
    color: '#0D9488',
    lightBg: '#F0FDFA',
    darkBg: '#0D1A18',
    textColor: '#0D9488',
  },
  'Reumatología': {
    icon: 'rheumatology',
    color: '#6366F1',
    lightBg: '#EEF2FF',
    darkBg: '#11101E',
    textColor: '#6366F1',
  },
}

const DEFAULT_CONFIG = {
  icon: 'school',
  color: '#3B82F6',
  lightBg: '#EFF6FF',
  darkBg: '#111827',
  textColor: '#3B82F6',
}

export function getCategoryConfig(category) {
  return CATEGORY_CONFIG[category] || DEFAULT_CONFIG
}

export const BLOCK_SIZE = 20
