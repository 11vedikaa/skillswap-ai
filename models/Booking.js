import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema(
  {
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    skillName: { type: String, required: true },
    date: { type: Date, required: true },
    durationHours: { type: Number, required: true, min: 0.5, max: 8 },
    creditsCost: { type: Number, required: true, min: 0 },
    message: { type: String, default: '', maxlength: 500 },

    // pending -> confirmed -> completed  |  pending -> declined  |  * -> cancelled
    // Credits are held (escrowed) from the student the moment they book,
    // and only released to the teacher when the session is marked completed
    // by BOTH sides. This is what makes the credit system trustworthy.
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'declined', 'cancelled'],
      default: 'pending',
    },
    studentConfirmedComplete: { type: Boolean, default: false },
    teacherConfirmedComplete: { type: Boolean, default: false },

    reviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
