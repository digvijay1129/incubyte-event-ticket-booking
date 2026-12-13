import Event from '../models/Event.js';

const fields = ['eventCode', 'name', 'description', 'venue', 'category', 'dateTime', 'ticketPrice', 'totalSeats', 'availableSeats', 'imageUrl'];

export async function listEvents(req, res) {
  const now = new Date();
  const events = await Event.find({ dateTime: { $gt: now } }).sort({ dateTime: 1 });
  res.json({ events });
}

export async function searchEvents(req, res) {
  const { q, category, from, to, minPrice, maxPrice } = req.query;
  const filter = { dateTime: { $gt: new Date() } };
  if (q) filter.$or = [
    { name: { $regex: q, $options: 'i' } },
    { venue: { $regex: q, $options: 'i' } },
    { eventCode: { $regex: q, $options: 'i' } }
  ];
  if (category) filter.category = String(category).toUpperCase();
  if (from || to) {
    filter.dateTime = {};
    if (from) filter.dateTime.$gte = new Date(from);
    if (to) filter.dateTime.$lte = new Date(to);
    filter.dateTime.$gt = new Date();
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.ticketPrice = {};
    if (minPrice !== undefined) filter.ticketPrice.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.ticketPrice.$lte = Number(maxPrice);
  }
  const events = await Event.find(filter).sort({ dateTime: 1 });
  res.json({ events });
}

export async function getEvent(req, res) {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json({ event });
}

export async function createEvent(req, res) {
  const payload = Object.fromEntries(fields.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]));
  if (payload.availableSeats === undefined) payload.availableSeats = payload.totalSeats;
  const event = await Event.create(payload);
  res.status(201).json({ event });
}

export async function updateEvent(req, res) {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  const updates = Object.fromEntries(fields.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]));
  if (updates.totalSeats !== undefined && updates.totalSeats < event.totalSeats - event.availableSeats) {
    return res.status(400).json({ message: 'Total seats cannot be less than seats already booked' });
  }
  Object.assign(event, updates);
  if (updates.totalSeats !== undefined && updates.availableSeats === undefined) {
    event.availableSeats = updates.totalSeats - (event.totalSeats - event.availableSeats);
  }
  await event.save();
  res.json({ event });
}

export async function deleteEvent(req, res) {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  const Booking = (await import('../models/Booking.js')).default;
  const hasBookings = await Booking.exists({ event: event._id, status: 'CONFIRMED' });
  if (hasBookings) return res.status(409).json({ message: 'Cannot delete an event with confirmed bookings' });
  await event.deleteOne();
  res.json({ message: 'Event deleted successfully' });
}

export async function addSeats(req, res) {
  const seats = Number(req.body.seats);
  if (!Number.isInteger(seats) || seats < 1) return res.status(400).json({ message: 'Seats must be a whole number greater than zero' });
  const event = await Event.findByIdAndUpdate(req.params.id, {
    $inc: { totalSeats: seats, availableSeats: seats }
  }, { new: true, runValidators: true });
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json({ event });
}
