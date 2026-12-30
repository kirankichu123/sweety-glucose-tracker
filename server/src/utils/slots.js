const SLOTS = [
  { key: 'morning_fasting', label: 'Morning (fasting)', article: 'a', order: 1 },
  { key: 'after_breakfast', label: 'After breakfast', article: 'an', order: 2 },
  { key: 'after_lunch', label: 'After lunch', article: 'an', order: 3 },
  { key: 'after_dinner', label: 'After dinner', article: 'an', order: 4 },
];

const SLOT_MAP = Object.fromEntries(SLOTS.map((slot) => [slot.key, slot]));

function isValidSlot(slot) {
  return Boolean(slot && SLOT_MAP[slot]);
}

function getSlotLabel(slot) {
  return SLOT_MAP[slot] ? SLOT_MAP[slot].label : slot;
}

function getDuplicateSlotMessage(slot) {
  const info = SLOT_MAP[slot];
  if (!info) {
    return 'You already have a reading for this slot on this date.';
  }
  return `You already have ${info.article} ${info.label} reading for this date.`;
}

module.exports = {
  SLOTS,
  SLOT_MAP,
  isValidSlot,
  getSlotLabel,
  getDuplicateSlotMessage,
};
