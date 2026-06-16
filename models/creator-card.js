const mongoose = require('mongoose');

const { Schema } = mongoose;

const linkSchema = new Schema(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false }
);

const rateSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    amount: { type: Number, required: true },
  },
  { _id: false }
);

const serviceRatesSchema = new Schema(
  {
    currency: { type: String, required: true },
    rates: { type: [rateSchema], required: true },
  },
  { _id: false }
);

const creatorCardSchema = new Schema({
  _id: { type: String },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  slug: { type: String, required: true, unique: true },
  creator_reference: { type: String, required: true },
  links: { type: [linkSchema], default: [] },
  service_rates: { type: serviceRatesSchema, default: null },
  status: { type: String, enum: ['draft', 'published'], required: true },
  access_type: { type: String, enum: ['public', 'private'], default: 'public' },
  access_code: { type: String, default: null },
  created: { type: Number },
  updated: { type: Number },
  deleted: { type: Number, default: null },
});

const CreatorCard = mongoose.model('CreatorCard', creatorCardSchema);

module.exports = CreatorCard;
