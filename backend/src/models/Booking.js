import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  tickets: { type: Number, required: true, min: 1, validate: Number.isInteger },
  ticketPriceAtBooking: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  bookedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['CONFIRMED', 'CANCELLED'], default: 'CONFIRMED' }
}, { timestamps: true });

export default mongoose.model('Booking', bookingSchema);
