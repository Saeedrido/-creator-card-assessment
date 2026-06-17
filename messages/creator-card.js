const CreatorCardMessages = {
  CREATED_SUCCESS: 'Creator Card Created Successfully.',
  RETRIEVED_SUCCESS: 'Creator Card Retrieved Successfully.',
  DELETED_SUCCESS: 'Creator Card Deleted Successfully.',
  SLUG_TAKEN: 'Slug is already taken',
  ACCESS_CODE_REQUIRED: 'access_code is required when access_type is private',
  ACCESS_CODE_NOT_ALLOWED: 'access_code can only be set on private cards',
  NOT_FOUND: 'Creator card not found',
  DRAFT_NOT_FOUND: 'Creator card not found',
  ACCESS_CODE_REQUIRED_RETRIEVAL: 'This card is private. An access code is required',
  INVALID_ACCESS_CODE: 'Invalid access code',
  SLUG_INVALID_CHARS: 'Slug can only contain letters, numbers, hyphens and underscores',
  SLUG_LENGTH: 'Slug must be between 5 and 50 characters',
  URL_INVALID: 'URL must start with http:// or https://',
  URL_TOO_LONG: 'URL must not exceed 200 characters',
  POSITIVE_INTEGER: 'Amount must be a positive integer',
  SERVICE_RATES_EMPTY: 'service_rates.rates must be a non-empty array',
  ACCESS_CODE_INVALID_FORMAT: 'access_code must be exactly 6 alphanumeric characters',
};

module.exports = CreatorCardMessages;
