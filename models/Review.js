import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', maxlength: 500 },
    skillName: { type: String, required: true },
  },
  { timestamps: true }
);

ReviewSchema.index({ booking: 1, from: 1 }, { unique: true });

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema);
