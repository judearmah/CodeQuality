export const CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'study', label: 'Study' },
  { value: 'personal', label: 'Personal' },
  { value: 'ideas', label: 'Ideas' },
]

export function getCategoryLabel(value) {
  return CATEGORIES.find((category) => category.value === value)?.label ?? 'General'
}
