// Seeds a handful of demo students so the marketplace isn't empty.
// Run with: npm run seed  (needs .env.local with MONGODB_URI set)
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const UserSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const User = mongoose.models.User || mongoose.model('User', UserSchema);

const DEMO_USERS = [
  {
    name: 'Ananya Rao', email: 'ananya@demo.skillswap', college: 'IIT Delhi',
    bio: 'CS sophomore. Play guitar since I was 12, happy to teach beginners.',
    skillsOffered: [{ name: 'Guitar', category: 'Music', level: 'Advanced' }, { name: 'Data Structures', category: 'Tech', level: 'Intermediate' }],
    skillsWanted: [{ name: 'UI/UX Design', category: 'Design' }],
    availability: [{ day: 'Mon', start: '18:00', end: '19:00' }, { day: 'Wed', start: '18:00', end: '19:00' }],
  },
  {
    name: 'Priya Menon', email: 'priya@demo.skillswap', college: 'NID Ahmedabad',
    bio: 'Design student, freelance Figma work on the side.',
    skillsOffered: [{ name: 'Figma', category: 'Design', level: 'Advanced' }, { name: 'UI/UX Design', category: 'Design', level: 'Advanced' }],
    skillsWanted: [{ name: 'Guitar', category: 'Music' }],
    availability: [{ day: 'Tue', start: '17:00', end: '18:00' }],
  },
  {
    name: 'Rohit Sharma', email: 'rohit@demo.skillswap', college: 'BITS Pilani',
    bio: 'ML research assistant. Can walk through DSA and ML basics.',
    skillsOffered: [{ name: 'Machine Learning', category: 'Tech', level: 'Advanced' }, { name: 'Data Structures', category: 'Tech', level: 'Advanced' }],
    skillsWanted: [{ name: 'Photoshop', category: 'Design' }],
    availability: [{ day: 'Thu', start: '20:00', end: '21:00' }],
  },
  {
    name: 'Ishita Kapoor', email: 'ishita@demo.skillswap', college: 'NIFT Mumbai',
    bio: 'Photoshop and photo editing, 3 years of freelance experience.',
    skillsOffered: [{ name: 'Photoshop', category: 'Design', level: 'Advanced' }, { name: 'Video Editing', category: 'Design', level: 'Intermediate' }],
    skillsWanted: [{ name: 'Public Speaking', category: 'Lifestyle' }],
    availability: [{ day: 'Fri', start: '16:00', end: '17:00' }],
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected. Seeding demo users...');

  for (const u of DEMO_USERS) {
    const exists = await User.findOne({ email: u.email });
    if (exists) { console.log(`Skip (exists): ${u.email}`); continue; }
    const password = await bcrypt.hash('password123', 10);
    await User.create({ ...u, password, credits: 6 });
    console.log(`Created: ${u.email}`);
  }

  console.log('Done. Demo login password for all seeded users: password123');
  await mongoose.disconnect();
}

seed().catch((e) => { console.error(e); process.exit(1); });
