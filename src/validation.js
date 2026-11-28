import { ApiError } from './errors.js';

const ALIAS_RE = /^[A-Za-z0-9_-]{3,32}$/;
const RESERVED = new Set(['api', 'docs']);

export function validateUrl(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) {
    throw new ApiError(400, 'INVALID_URL', 'originalUrl must be a string of up to 2048 characters');
  }
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new ApiError(400, 'INVALID_URL', 'originalUrl is not a valid URL');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new ApiError(400, 'INVALID_URL', 'Only http and https URLs are allowed');
  }
  return url.href;
}

export function validateAlias(value) {
  if (typeof value !== 'string' || !ALIAS_RE.test(value) || RESERVED.has(value.toLowerCase())) {
    throw new ApiError(
      400,
      'INVALID_ALIAS',
      'alias must be 3-32 characters (A-Z a-z 0-9 _ -) and must not be a reserved word'
    );
  }
  return value;
}