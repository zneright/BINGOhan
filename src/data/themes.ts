export const THEMES = [
  { id: 'perya', name: 'Midnight Perya' },
  { id: 'fiesta', name: 'Barangay Fiesta' },
  { id: 'pasko', name: 'Noche Buena (Pasko)' },
  { id: 'birthday', name: 'Birthday Party' },
  { id: 'newyear', name: 'Bagong Taon' },
  { id: 'valentine', name: "Valentine's" },
  { id: 'halloween', name: 'Halloween' },
  { id: 'beach', name: 'Summer sa Beach' },
  { id: 'jeepney', name: 'Byaheng Jeepney' },
  { id: 'videoke', name: 'Videoke Night' },
  { id: 'tindahan', name: 'Sari-sari Store' },
  { id: 'kasalan', name: 'Kasalan' },
  { id: 'binondo', name: 'Chinese New Year (Binondo)' },
  { id: 'classic', name: 'Classic Tambiolo' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
