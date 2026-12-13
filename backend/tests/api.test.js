
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

import {
  beforeAll,
  afterAll,
  beforeEach,
  describe,
  expect,
  test
} from '@jest/globals';

import mongoose from 'mongoose';
import request from 'supertest';

import app from '../src/app.js';
import User from '../src/models/User.js';
import Event from '../src/models/Event.js';
import Booking from '../src/models/Booking.js';

// ==========================================
// 1. TEST ENVIRONMENT CONFIGURATION
// ==========================================

dotenv.config({
  path: fileURLToPath(new URL('../.env.test', import.meta.url))
});

process.env.JWT_SECRET ||= 'eventra_test_secret_only';
process.env.NODE_ENV = 'test';

const testUri = process.env.MONGODB_TEST_URI;

// ==========================================
// 2. HELPER FUNCTIONS
// ==========================================

const futureDate = () =>
  new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

const pastDate = () =>
  new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

async function registerUser(email = 'user@example.com') {
  return request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test User',
      email,
      password: 'Password123'
    });
}

async function createAdmin() {
  const response = await registerUser('admin@example.com');

  if (response.status !== 201) {
    throw new Error(
      `Admin registration failed: ${JSON.stringify(response.body)}`
    );
  }

  await User.updateOne(
    { email: 'admin@example.com' },
    { $set: { role: 'ADMIN' } }
  );

  return response.body.token;
}

async function createEvent(token, overrides = {}) {
  return request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${token}`)
    .send({
      eventCode: 'EVT-TEST-001',
      name: 'Test Technology Summit',
      description: 'Test event for API integration',
      venue: 'Pune',
      category: 'CONFERENCE',
      dateTime: futureDate(),
      ticketPrice: 499,
      totalSeats: 10,
      ...overrides
    });
}

// ==========================================
// 3. DATABASE SETUP
// ==========================================

beforeAll(async () => {
  if (!testUri) {
    throw new Error(
      'MONGODB_TEST_URI is missing. Configure backend/.env.test'
    );
  }

  if (!testUri.includes('eventra_test')) {
    throw new Error(
      'Safety check failed: tests must use the eventra_test database.'
    );
  }

  await mongoose.connect(testUri, {
    serverSelectionTimeoutMS: 15000
  });

  await Promise.all([
    User.init(),
    Event.init(),
    Booking.init()
  ]);
}, 60000);

// Clear test records before every test.
// Only the isolated eventra_test database is affected.

beforeEach(async () => {
  await Promise.all(
    Object.values(mongoose.connection.collections).map(
      (collection) => collection.deleteMany({})
    )
  );
});

afterAll(async () => {
  await mongoose.disconnect();
});

// ==========================================
// 4. AUTHENTICATION API TESTS
// ==========================================

describe('Authentication API', () => {

  test('registers a new user', async () => {
    const response = await registerUser();

    expect(response.status).toBe(201);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.role).toBe('USER');
  });

  test('rejects duplicate email registration', async () => {
    await registerUser();

    const response = await registerUser();

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/already registered/i);
  });

});

// ==========================================
// 5. EVENT API TESTS
// ==========================================

describe('Event API', () => {

  test('rejects event creation by a normal user', async () => {
    const user = await registerUser();

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${user.body.token}`)
      .send({
        eventCode: 'EVT-USER-001',
        name: 'Unauthorized Event'
      });

    expect(response.status).toBe(403);
  });

  test('allows an admin to create an event', async () => {
    const token = await createAdmin();

    const response = await createEvent(token);

    expect(response.status).toBe(201);
    expect(response.body.event.eventCode).toBe('EVT-TEST-001');
    expect(response.body.event.availableSeats).toBe(10);
  });

  test('rejects duplicate event codes', async () => {
    const token = await createAdmin();

    const first = await createEvent(token);

    const second = await createEvent(token, {
      name: 'Another Event'
    });

    expect(first.status).toBe(201);
    expect(second.status).toBe(409);
  });

});

// ==========================================
// 6. BOOKING API TESTS
// ==========================================

describe('Booking API', () => {

  test('rejects invalid ticket quantities', async () => {
    const token = await createAdmin();
    const user = await registerUser();

    const event = await createEvent(token);

    for (const tickets of [0, -1, 1.5]) {
      const response = await request(app)
        .post(`/api/events/${event.body.event._id}/book`)
        .set('Authorization', `Bearer ${user.body.token}`)
        .send({ tickets });

      expect(response.status).toBe(400);
    }

    const savedEvent = await Event.findById(
      event.body.event._id
    );

    expect(savedEvent.availableSeats).toBe(10);
  });

  test('rejects booking when seats are insufficient', async () => {
    const admin = await createAdmin();
    const user = await registerUser();

    const event = await createEvent(admin, {
      totalSeats: 2
    });

    const response = await request(app)
      .post(`/api/events/${event.body.event._id}/book`)
      .set('Authorization', `Bearer ${user.body.token}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(409);

    const savedEvent = await Event.findById(
      event.body.event._id
    );

    expect(savedEvent.availableSeats).toBe(2);
  });

  test('rejects booking a past event', async () => {
    const admin = await createAdmin();
    const user = await registerUser();

    const event = await createEvent(admin, {
      dateTime: pastDate()
    });

    const response = await request(app)
      .post(`/api/events/${event.body.event._id}/book`)
      .set('Authorization', `Bearer ${user.body.token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/past events/i);
  });

  test('books tickets and deducts available seats', async () => {
    const admin = await createAdmin();
    const user = await registerUser();

    const event = await createEvent(admin);

    const response = await request(app)
      .post(`/api/events/${event.body.event._id}/book`)
      .set('Authorization', `Bearer ${user.body.token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.booking.tickets).toBe(2);
    expect(response.body.booking.totalPrice).toBe(998);
    expect(response.body.booking.ticketPriceAtBooking).toBe(499);

    const savedEvent = await Event.findById(
      event.body.event._id
    );

    expect(savedEvent.availableSeats).toBe(8);
  });

  // ========================================
  // CONCURRENT BOOKING TEST
  // ========================================

  test('allows only one user to book the final available seat', async () => {

    const admin = await createAdmin();

    const userA = await registerUser('usera@example.com');
    const userB = await registerUser('userb@example.com');

    expect(userA.status).toBe(201);
    expect(userB.status).toBe(201);

    // Create an event with exactly one available seat.
    const event = await createEvent(admin, {
      totalSeats: 1
    });

    expect(event.status).toBe(201);

    const eventId = event.body.event._id;

    // Both users attempt to book simultaneously.
    const results = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userA.body.token}`)
        .send({ tickets: 1 }),

      request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userB.body.token}`)
        .send({ tickets: 1 })
    ]);

    // Exactly one request should succeed.
    const successful = results.filter(
      (result) => result.status === 201
    );

    const rejected = results.filter(
      (result) => result.status === 409
    );

    expect(successful).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    // Verify remaining seats.
    const savedEvent = await Event.findById(eventId);

    expect(savedEvent.availableSeats).toBe(0);
    expect(savedEvent.totalSeats).toBe(1);

    // Verify exactly one confirmed booking exists.
    const bookingCount = await Booking.countDocuments({
      event: eventId,
      status: 'CONFIRMED'
    });

    expect(bookingCount).toBe(1);

  });

});

// ==========================================
// 7. CANCELLATION API TESTS
// ==========================================

describe('Cancellation API', () => {

  test('does not allow another user to cancel a booking', async () => {
    const admin = await createAdmin();

    const userA = await registerUser();
    const userB = await registerUser('another@example.com');

    const event = await createEvent(admin);

    const booking = await request(app)
      .post(`/api/events/${event.body.event._id}/book`)
      .set('Authorization', `Bearer ${userA.body.token}`)
      .send({ tickets: 2 });

    const response = await request(app)
      .post(`/api/bookings/${booking.body.booking._id}/cancel`)
      .set('Authorization', `Bearer ${userB.body.token}`);

    expect(response.status).toBe(404);

    const savedEvent = await Event.findById(
      event.body.event._id
    );

    expect(savedEvent.availableSeats).toBe(8);
  });

  test('cancels a booking and restores seats exactly once', async () => {
    const admin = await createAdmin();
    const user = await registerUser();

    const event = await createEvent(admin);

    const bookingResponse = await request(app)
      .post(`/api/events/${event.body.event._id}/book`)
      .set('Authorization', `Bearer ${user.body.token}`)
      .send({ tickets: 2 });

    const bookingId = bookingResponse.body.booking._id;

    const cancellation = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user.body.token}`);

    expect(cancellation.status).toBe(200);
    expect(cancellation.body.booking.status).toBe('CANCELLED');

    const savedEvent = await Event.findById(
      event.body.event._id
    );

    expect(savedEvent.availableSeats).toBe(10);

    // Attempt cancellation a second time.
    const secondCancellation = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user.body.token}`);

    expect(secondCancellation.status).toBe(404);

    const finalEvent = await Event.findById(
      event.body.event._id
    );

    expect(finalEvent.availableSeats).toBe(10);

    const savedBooking = await Booking.findById(bookingId);

    expect(savedBooking.totalPrice).toBe(998);
    expect(savedBooking.ticketPriceAtBooking).toBe(499);
    expect(savedBooking.status).toBe('CANCELLED');
  });

});

// ==========================================
// 8. ADMIN SEAT MANAGEMENT TESTS
// ==========================================

describe('Admin seat management', () => {

  test('allows an admin to add seats', async () => {
    const admin = await createAdmin();

    const event = await createEvent(admin);

    const response = await request(app)
      .post(`/api/events/${event.body.event._id}/add-seats`)
      .set('Authorization', `Bearer ${admin}`)
      .send({ seats: 5 });

    expect(response.status).toBe(200);
    expect(response.body.event.totalSeats).toBe(15);
    expect(response.body.event.availableSeats).toBe(15);
  });

});
