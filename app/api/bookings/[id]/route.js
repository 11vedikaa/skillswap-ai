import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Booking from '@/models/Booking';
import { pusherServer } from '@/lib/pusher';
import { updateLocalBooking } from '@/lib/local-interactions';

// PATCH /api/bookings/:id  body: { action: 'confirm' | 'decline' | 'cancel' | 'complete' }
export async function PATCH(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { action } = body;
  if (!action) return NextResponse.json({ error: 'Action is required' }, { status: 400 });

  try {
    await connectDB();
  } catch (error) {
    console.warn('Updating local booking:', error.message);
    try {
      const booking = await updateLocalBooking(session.user.id, params.id, action);
      return NextResponse.json(booking);
    } catch (localError) {
      return NextResponse.json(
        { error: localError.message || 'Could not update booking' },
        { status: localError.status || 500 }
      );
    }
  }

  const booking = await Booking.findById(params.id);
  if (!booking) return NextResponse.json({ error: 'Booking not found' }, { status: 404 });

  const isTeacher = booking.teacher.toString() === session.user.id;
  const isStudent = booking.student.toString() === session.user.id;
  if (!isTeacher && !isStudent) {
    return NextResponse.json({ error: 'Not your booking' }, { status: 403 });
  }

  if (action === 'confirm') {
    if (!isTeacher) return NextResponse.json({ error: 'Only the teacher can confirm' }, { status: 403 });
    if (booking.status !== 'pending') return NextResponse.json({ error: 'Booking is not pending' }, { status: 400 });
    booking.status = 'confirmed';
  }

  else if (action === 'decline') {
    if (!isTeacher) return NextResponse.json({ error: 'Only the teacher can decline' }, { status: 403 });
    if (booking.status !== 'pending') return NextResponse.json({ error: 'Booking is not pending' }, { status: 400 });
    booking.status = 'declined';
    // Refund the escrowed credits back to the student.
    await User.findByIdAndUpdate(booking.student, { $inc: { credits: booking.creditsCost } });
  }

  else if (action === 'cancel') {
    if (!['pending', 'confirmed'].includes(booking.status)) {
      return NextResponse.json({ error: 'This booking can no longer be cancelled' }, { status: 400 });
    }
    booking.status = 'cancelled';
    // Refund the student regardless of who cancels — nobody keeps unearned credits.
    await User.findByIdAndUpdate(booking.student, { $inc: { credits: booking.creditsCost } });
  }

  else if (action === 'complete') {
    if (booking.status !== 'confirmed') {
      return NextResponse.json({ error: 'Booking must be confirmed before it can be completed' }, { status: 400 });
    }
    if (isTeacher) booking.teacherConfirmedComplete = true;
    if (isStudent) booking.studentConfirmedComplete = true;

    // Payout only happens once BOTH sides agree the session happened —
    // prevents either party from unilaterally claiming/withholding credits.
    if (booking.teacherConfirmedComplete && booking.studentConfirmedComplete) {
      booking.status = 'completed';
      await User.findByIdAndUpdate(booking.teacher, { $inc: { credits: booking.creditsCost } });
    }
  }

  else {
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  }

  await booking.save();

  try {
    const otherPartyId = isTeacher ? booking.student : booking.teacher;
    await pusherServer.trigger(`private-user-${otherPartyId}`, 'booking:update', {
      bookingId: booking._id,
      status: booking.status,
    });
  } catch (e) {
    console.error('Pusher notify failed (non-fatal):', e.message);
  }

  return NextResponse.json(booking);
}
