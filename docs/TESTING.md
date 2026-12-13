# Testing notes

The included unit tests cover ticket-count validation rules. They are a starting point, not a complete test report.

Before submission, add integration tests for:
- Registration, duplicate email, login and invalid credentials
- Admin authorization for event mutations
- Duplicate event code rejection
- Search by name, venue, category, date and price
- Invalid ticket quantities and insufficient seats
- Concurrent bookings competing for the final seat
- Past-event booking rejection
- Booking ownership on cancellation
- Cancellation only once and before event start
- Seat restoration and historical booking price

Use a MongoDB replica-set test environment for transaction tests. Generate a report from the actual test run and save it in this directory.
