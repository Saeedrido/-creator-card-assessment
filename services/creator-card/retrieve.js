const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const CreatorCardMessages = require('@app/messages/creator-card');
const CreatorCard = require('@app/models/creator-card');

function serializeCard(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  const { _id, __v, access_code: _accessCode, ...rest } = obj;
  return { id: _id, ...rest };
}

async function retrieveCreatorCard(serviceData) {
  const { slug, access_code: accessCode } = serviceData;

  const card = await CreatorCard.findOne({ slug });

  if (!card || card.deleted !== null) {
    throwAppError(CreatorCardMessages.NOT_FOUND, ERROR_CODE.NF01);
  }

  if (card.status === 'draft') {
    throwAppError(CreatorCardMessages.DRAFT_NOT_FOUND, ERROR_CODE.NF02);
  }

  if (card.access_type === 'private') {
    if (!accessCode) {
      throwAppError(CreatorCardMessages.ACCESS_CODE_REQUIRED_RETRIEVAL, ERROR_CODE.AC03);
    }
    if (accessCode !== card.access_code) {
      throwAppError(CreatorCardMessages.INVALID_ACCESS_CODE, ERROR_CODE.AC04);
    }
  }

  const response = serializeCard(card);

  return response;
}

module.exports = retrieveCreatorCard;
