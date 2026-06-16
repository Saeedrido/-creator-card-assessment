const validator = require('@app-core/validator');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const CreatorCardMessages = require('@app/messages/creator-card');
const CreatorCard = require('@app/models/creator-card');

const deleteSpec = `root {
  slug string<trim|minLength:5|maxLength:50>
  creator_reference string<trim|length:20>
}`;

const parsedDeleteSpec = validator.parse(deleteSpec);

function serializeCard(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  const { _id, __v, ...rest } = obj;
  return { id: _id, ...rest };
}

async function deleteCreatorCard(serviceData) {
  const data = validator.validate(serviceData, parsedDeleteSpec);

  const card = await CreatorCard.findOne({ slug: data.slug });

  if (!card || card.deleted !== null) {
    throwAppError(CreatorCardMessages.NOT_FOUND, ERROR_CODE.NF01);
  }

  const now = Date.now();
  card.deleted = now;
  card.updated = now;
  await card.save();

  const response = serializeCard(card);

  return response;
}

module.exports = deleteCreatorCard;
