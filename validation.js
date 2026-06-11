'use strict';

function parseId(value) {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

function parseText(value, maxLength = Infinity) {
  if (typeof value !== 'string') {
    return null;
  }

  const text = value.trim();
  if (text.length === 0 || text.length > maxLength) {
    return null;
  }

  return text;
}

module.exports = { parseId, parseText };
