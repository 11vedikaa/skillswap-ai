import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import Review from '@/models/Review';
import User from '@/models/User';

// POST /api/reviews — leave a rating for the other party in a completed booking.
export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();

  const { bookingId, rating, comment } = await req.json();
  if (!bookingId || !rating) {
    return NextResponse.json({ error: 'bookingId and rating are required' }, { status: 400 });
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
  if (booking.status !== 'completed') {
    return NextResponse.json({ error: 'You can only review completed sessions' }, { status: 400 });
  }

  const isTeacher = booking.teacher.toString() === session.user.id;
  const isStudent = booking.student.toString() === session.user.id;
  if (!isTeacher && !isStudent) return NextResponse.json({ error: 'Not your booking' }, { status: 403 });

  const toUserId = isTeacher ? booking.student : booking.teacher;

  const existing = await Review.findOne({ booking: bookingId, from: session.user.id });
  if (existing) return NextResponse.json({ error: 'You already reviewed this session' }, { status: 409 });

  const review = await Review.create({
    booking: bookingId,
    from: session.user.id,
    to: toUserId,
    rating,
    comment: comment || '',
    skillName: booking.skillName,
  });

  booking.reviewed = true;
  await booking.save();

  // Recalculate the recipient's running average rating.
  const stats = await Review.aggregate([
    { $match: { to: toUserId } },
    { $group: { _id: '$to', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats.length) {
    await User.findByIdAndUpdate(toUserId, {
      ratingAvg: Math.round(stats[0].avg * 10) / 10,
      ratingCount: stats[0].count,
    });
  }

  return NextResponse.json(review, { status: 201 });
}
