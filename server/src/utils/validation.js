const { isValidDateString, isFutureDate } = require('./dates');
const { isValidSlot } = require('./slots');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegisterInput(body = {}) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name) {
    return { error: 'Please enter your name.' };
  }
  if (name.length > 100) {
    return { error: 'Name must be 100 characters or fewer.' };
  }
  if (!email || !EMAIL_PATTERN.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters long.' };
  }

  return { data: { name, email, password } };
}

function validateLoginInput(body = {}) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !EMAIL_PATTERN.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { error: 'Please enter your password.' };
  }

  return { data: { email, password } };
}

function validateReadingInput(body = {}) {
  const rawDate = body.reading_date ?? body.date;
  const date = typeof rawDate === 'string' ? rawDate.trim() : '';
  const slot = typeof body.slot === 'string' ? body.slot.trim() : '';
  const rawValue = body.value;

  if (!date || !isValidDateString(date)) {
    return { error: 'Please enter a valid date (YYYY-MM-DD).' };
  }
  if (isFutureDate(date)) {
    return { error: 'Date cannot be in the future.' };
  }
  if (!isValidSlot(slot)) {
    return { error: 'Please select a valid time slot.' };
  }

  // Exact validation messages required by the assignment.
  if (
    rawValue === undefined ||
    rawValue === null ||
    (typeof rawValue === 'string' && rawValue.trim() === '')
  ) {
    return { error: 'Please enter a glucose value.' };
  }

  if (typeof rawValue === 'boolean') {
    return { error: 'Value must be between 40 and 600 mg/dl.' };
  }

  const parsedValue = Number(rawValue);
  if (
    !Number.isFinite(parsedValue) ||
    !Number.isInteger(parsedValue) ||
    parsedValue < 40 ||
    parsedValue > 600
  ) {
    return { error: 'Value must be between 40 and 600 mg/dl.' };
  }

  return {
    data: {
      reading_date: date,
      slot,
      value: parsedValue,
    },
  };
}

module.exports = {
  validateRegisterInput,
  validateLoginInput,
  validateReadingInput,
};
