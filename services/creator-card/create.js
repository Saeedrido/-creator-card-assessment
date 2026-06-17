const validator = require('@app-core/validator');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const { ulid } = require('@app-core/randomness');
const CreatorCardMessages = require('@app/messages/creator-card');
const CreatorCard = require('@app/models/creator-card');

const createSpec = `root {
  title string<trim|minLength:3|maxLength:100>
  description? string<trim|maxLength:500>
  slug? string<trim|minLength:5|maxLength:50>
  creator_reference string<trim|length:20>
  links[]? {
    title string<trim|minLength:1|maxLength:100>
    url string<trim|maxLength:200>
  }
  service_rates? {
    currency string(NGN|USD|GBP|GHS)
    rates[] {
      name string<trim|minLength:3|maxLength:100>
      description string<trim|maxLength:250>
      amount number<min:1>
    }
  }
  status string(draft|published)
  access_type? string(public|private)
  access_code? string<trim|length:6>
}`;

const parsedCreateSpec = validator.parse(createSpec);

function isValidSlugFormat(slug) {
  const allowed = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_';
  for (let i = 0; i < slug.length; i++) {
    if (!allowed.includes(slug[i])) {
      return false;
    }
  }
  return true;
}

function isValidUrl(url) {
  return url.startsWith('http://') || url.startsWith('https://');
}

function generateRandomSuffix() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

async function autoGenerateSlug(title) {
  let slug = title.toLowerCase();
  slug = slug.replace(/\s/g, '-');
  slug = slug.replace(/[^a-z0-9-_]/g, '');
  if (slug.length < 5) {
    slug = `${slug}-${generateRandomSuffix()}`;
  }
  while (await CreatorCard.findOne({ slug })) {
    slug = `${slug}-${generateRandomSuffix()}`;
  }
  return slug;
}

function serializeCard(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  const { _id, __v, ...rest } = obj;
  return { id: _id, ...rest };
}

async function createCreatorCard(serviceData) {
  const data = validator.validate(serviceData, parsedCreateSpec);

  if (data.links) {
    for (let i = 0; i < data.links.length; i++) {
      const link = data.links[i];
      if (!isValidUrl(link.url)) {
        throwAppError(CreatorCardMessages.URL_INVALID, ERROR_CODE.INVLDDATA);
      }
    }
  }

  if (data.service_rates) {
    if (!data.service_rates.rates || data.service_rates.rates.length === 0) {
      throwAppError(CreatorCardMessages.SERVICE_RATES_EMPTY, ERROR_CODE.INVLDDATA);
    }
    for (let i = 0; i < data.service_rates.rates.length; i++) {
      if (!Number.isInteger(data.service_rates.rates[i].amount)) {
        throwAppError(CreatorCardMessages.POSITIVE_INTEGER, ERROR_CODE.INVLDDATA);
      }
    }
  }

  if (data.access_type === 'private') {
    if (!data.access_code) {
      throwAppError(CreatorCardMessages.ACCESS_CODE_REQUIRED, ERROR_CODE.AC01);
    }
    if (!/^[a-zA-Z0-9]{6}$/.test(data.access_code)) {
      throwAppError(CreatorCardMessages.ACCESS_CODE_INVALID_FORMAT, ERROR_CODE.INVLDDATA);
    }
  }

  if (data.access_type !== 'private' && data.access_code) {
    throwAppError(CreatorCardMessages.ACCESS_CODE_NOT_ALLOWED, ERROR_CODE.AC05);
  }

  let { slug } = data;
  if (!slug) {
    slug = await autoGenerateSlug(data.title);
  } else {
    if (!isValidSlugFormat(slug)) {
      throwAppError(CreatorCardMessages.SLUG_INVALID_CHARS, ERROR_CODE.INVLDDATA);
    }
    const existingSlug = await CreatorCard.findOne({ slug });
    if (existingSlug) {
      throwAppError(CreatorCardMessages.SLUG_TAKEN, ERROR_CODE.SL02);
    }
  }

  const now = Date.now();
  const card = new CreatorCard({
    _id: ulid(),
    title: data.title,
    description: data.description || '',
    slug,
    creator_reference: data.creator_reference,
    links: data.links || [],
    service_rates: data.service_rates || null,
    status: data.status,
    access_type: data.access_type || 'public',
    access_code: data.access_type === 'private' ? data.access_code : null,
    created: now,
    updated: now,
    deleted: null,
  });

  await card.save();

  const response = serializeCard(card);

  return response;
}

module.exports = createCreatorCard;
