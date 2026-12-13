import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';

export async function bookTickets(req, res) {
  const tickets = Number(req.body.tickets);
  if (!Number.isInteger(tickets) || tickets < 1) {
    return res.status(400).json({ message: 'Ticket count must be a whole number of at least 1' });
  }
  const session = await mongoose.startSession();
  try {
    let booking;
    await session.withTransaction(async () => {
      const event = await Event.findOneAndUpdate(
        { _id: req.params.id, dateTime: { $gt: new Date() }, availableSeats: { $gte: tickets } },
        { $inc: { availableSeats: -tickets } },
        { new: true, session }
      );
      if (!event) {
        const existing = await Event.findById(req.params.id).session(session);
        if (!existing) {
          const error = new Error('Event not found'); error.status = 404; throw error;
        }
        if (existing.dateTime <= new Date()) {
          const error = new Error('Past events cannot be booked'); error.status = 400; throw error;
        }
        const error = new Error('Not enough seats available'); error.status = 409; throw error;
      }
      const [created] = await Booking.create([{
        user: req.user._id,
        event: event._id,
        tickets,
        ticketPriceAtBooking: event.ticketPrice,
        totalPrice: Number((event.ticketPrice * tickets).toFixed(2))
      }], { session });
      booking = created;
    });
    const populated = await Booking.findById(booking._id).populate('event');
    res.status(201).json({ message: 'Tickets booked successfully', booking: populated });
  } finally {
    await session.endSession();
  }
}

export async function myBookings(req, res) {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('event')
    .sort({ bookedAt: -1 });
  res.json({ bookings });
}

export async function cancelBooking(req, res) {
  const session = await mongoose.startSession();
  try {
    let cancelled;
    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: req.params.id,
        user: req.user._id,
        status: 'CONFIRMED'
      }).populate('event').session(session);

      if (!booking) {
        const error = new Error('Booking not found, not owned by you, or already cancelled'); error.status = 404; throw error;
      }
      if (booking.event.dateTime <= new Date()) {
        const error = new Error('Bookings can only be cancelled before the event starts'); error.status = 400; throw error;
      }

      const updated = await Booking.findOneAndUpdate(
        { _id: booking._id, user: req.user._id, status: 'CONFIRMED' },
        { $set: { status: 'CANCELLED' } },
        { new: true, session }
      );
      if (!updated) {
        const error = new Error('Booking has already been cancelled'); error.status = 409; throw error;
      }
      await Event.updateOne({ _id: booking.event._id }, {
        $inc: { availableSeats: booking.tickets }
      }, { session });
      cancelled = updated;
    });
    res.json({ message: 'Booking cancelled and seats restored', booking: cancelled });
  } finally {
    await session.endSession();
  }
}
