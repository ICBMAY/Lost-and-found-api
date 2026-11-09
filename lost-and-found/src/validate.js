const CATEGORIES = ['electronics', 'keys', 'documents', 'books', 'clothing', 'bags', 'other'];
const FIELDS = ['name', 'description', 'category', 'location_found', 'date_found', 'is_claimed'];

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/**
 * Validates a request body.
 * @param {object} body
 * @param {boolean} partial  
 * @returns {{errors: string[], data: object}}
 */
function validateItem(body, partial = false) {
  const errors = [];
  const data = {};

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object'], data };
  }

  const has = (f) => Object.prototype.hasOwnProperty.call(body, f);

  const unknown = Object.keys(body).filter((k) => !FIELDS.includes(k));
  if (unknown.length) errors.push(`Unknown field(s): ${unknown.join(', ')}`);

  // name
  if (has('name')) {
    if (typeof body.name !== 'string' || body.name.trim() === '' || body.name.trim().length > 100) {
      errors.push('name must be a non-empty string of at most 100 characters');
    } else data.name = body.name.trim();
  } else if (!partial) errors.push('name is required');

  // description (optional)
  if (has('description')) {
    if (body.description !== null && (typeof body.description !== 'string' || body.description.length > 2000)) {
      errors.push('description must be a string of at most 2000 characters or null');
    } else data.description = body.description === null ? null : body.description.trim();
  }

  // category
  if (has('category')) {
    if (typeof body.category !== 'string' || !CATEGORIES.includes(body.category)) {
      errors.push(`category must be one of: ${CATEGORIES.join(', ')}`);
    } else data.category = body.category;
  } else if (!partial) errors.push('category is required');

  // location_found
  if (has('location_found')) {
    if (
      typeof body.location_found !== 'string' ||
      body.location_found.trim() === '' ||
      body.location_found.trim().length > 150
    ) {
      errors.push('location_found must be a non-empty string of at most 150 characters');
    } else data.location_found = body.location_found.trim();
  } else if (!partial) errors.push('location_found is required');

  // date_found
  if (has('date_found')) {
    if (!isValidDate(body.date_found)) {
      errors.push('date_found must be a valid date in YYYY-MM-DD format');
    } else if (body.date_found > new Date().toISOString().slice(0, 10)) {
      errors.push('date_found cannot be in the future');
    } else data.date_found = body.date_found;
  } else if (!partial) errors.push('date_found is required');

  // is_claimed (optional on create, defaults to false)
  if (has('is_claimed')) {
    if (typeof body.is_claimed !== 'boolean') {
      errors.push('is_claimed must be true or false');
    } else data.is_claimed = body.is_claimed ? 1 : 0;
  } else if (!partial) data.is_claimed = 0;

  if (partial && errors.length === 0 && Object.keys(data).length === 0) {
    errors.push('Provide at least one field to update');
  }

  return { errors, data };
}

function parseId(raw) {
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

module.exports = { validateItem, parseId, CATEGORIES };
