export const SLOTS = [
  { key: 'morning_fasting', label: 'Morning (fasting)' },
  { key: 'after_breakfast', label: 'After breakfast' },
  { key: 'after_lunch', label: 'After lunch' },
  { key: 'after_dinner', label: 'After dinner' },
];

export const SLOT_LABELS = Object.fromEntries(SLOTS.map((slot) => [slot.key, slot.label]));

export function getSlotLabel(slotKey) {
  return SLOT_LABELS[slotKey] || slotKey;
}
