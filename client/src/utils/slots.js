export const SLOTS = [
  { key: 'morning_fasting', label: 'Morning (Fasting)', color: '#f5b700' },
  { key: 'after_breakfast', label: 'After Breakfast', color: '#22a447' },
  { key: 'after_lunch', label: 'After Lunch', color: '#3b82f6' },
  { key: 'after_dinner', label: 'After Dinner', color: '#6b4cf5' },
];

export const SLOT_MAP = Object.fromEntries(SLOTS.map((slot) => [slot.key, slot]));

export function getSlotLabel(slotKey) {
  return SLOT_MAP[slotKey]?.label || slotKey;
}

export function getSlotColor(slotKey) {
  return SLOT_MAP[slotKey]?.color || '#6b4cf5';
}
