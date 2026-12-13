import { Router } from 'express';
import { myBookings, cancelBooking } from '../controllers/bookingController.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.use(protect);
router.get('/me', asyncHandler(myBookings));
router.post('/:id/cancel', asyncHandler(cancelBooking));
export default router;
