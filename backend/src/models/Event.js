import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  eventCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, default: '', maxlength: 2000 },
  venue: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE', 'WORKSHOP', 'OTHER'] },
  dateTime: { type: Date, required: true },
  ticketPrice: { type: Number, required: true, min: 0 },
  totalSeats: { type: Number, required: true, min: 1, validate: Number.isInteger },
  availableSeats: { type: Number, required: true, min: 0, validate: Number.isInteger },
  imageUrl: { type: String, default: '' }
}, { timestamps: true });

eventSchema.index({ dateTime: 1, category: 1 });

export default mongoose.model('Event', eventSchema);
