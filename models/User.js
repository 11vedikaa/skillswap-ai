import mongoose from 'mongoose';

const SkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'General', trim: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
    description: { type: String, default: '', maxlength: 500 },
  },
  { _id: true }
);

const AvailabilitySlotSchema = new mongoose.Schema(
  {
    day: { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], required: true },
    start: { type: String, required: true }, // "18:00"
    end: { type: String, required: true }, // "19:00"
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    bio: { type: String, default: '', maxlength: 500 },
    avatarSeed: { type: String, default: () => Math.random().toString(36).slice(2) },
    college: { type: String, default: '' },

    // Barter economy: everyone starts with a small credit stipend so the
    // marketplace isn't empty on day one — they earn more by teaching.
    credits: { type: Number, default: 4, min: 0 },

    skillsOffered: { type: [SkillSchema], default: [] },
    skillsWanted: { type: [{ name: String, category: String }], default: [] },

    availability: { type: [AvailabilitySlotSchema], default: [] },

    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

UserSchema.index({ 'skillsOffered.name': 'text', 'skillsWanted.name': 'text', bio: 'text' });

export default mongoose.models.User || mongoose.model('User', UserSchema);
