export const demoUsers = [
  {
    _id: 'demo-ananya',
    name: 'Ananya Rao',
    college: 'IIT Delhi',
    bio: 'CS sophomore. Plays guitar and can teach beginner chords, rhythm, and practice routines.',
    avatarSeed: 'ananya',
    credits: 6,
    ratingAvg: 5,
    ratingCount: 12,
    skillsOffered: [
      { _id: 'skill-guitar', name: 'Guitar', category: 'Music', level: 'Advanced' },
      { _id: 'skill-dsa', name: 'Data Structures', category: 'Tech', level: 'Intermediate' },
    ],
    skillsWanted: [{ name: 'UI/UX Design', category: 'Design' }],
    availability: [
      { day: 'Mon', start: '18:00', end: '19:00' },
      { day: 'Wed', start: '18:00', end: '19:00' },
    ],
  },
  {
    _id: 'demo-priya',
    name: 'Priya Menon',
    college: 'NID Ahmedabad',
    bio: 'Design student with freelance Figma experience. Great for wireframes and portfolio polish.',
    avatarSeed: 'priya',
    credits: 4,
    ratingAvg: 5,
    ratingCount: 9,
    skillsOffered: [
      { _id: 'skill-figma', name: 'Figma', category: 'Design', level: 'Advanced' },
      { _id: 'skill-uiux', name: 'UI/UX Design', category: 'Design', level: 'Advanced' },
    ],
    skillsWanted: [{ name: 'Guitar', category: 'Music' }],
    availability: [{ day: 'Tue', start: '17:00', end: '18:00' }],
  },
  {
    _id: 'demo-rohit',
    name: 'Rohit Sharma',
    college: 'BITS Pilani',
    bio: 'ML research assistant. Can explain algorithms, model basics, and interview-style DSA.',
    avatarSeed: 'rohit',
    credits: 7,
    ratingAvg: 4,
    ratingCount: 7,
    skillsOffered: [
      { _id: 'skill-ml', name: 'Machine Learning', category: 'Tech', level: 'Advanced' },
      { _id: 'skill-dsa-2', name: 'Data Structures', category: 'Tech', level: 'Advanced' },
    ],
    skillsWanted: [{ name: 'Photoshop', category: 'Design' }],
    availability: [{ day: 'Thu', start: '20:00', end: '21:00' }],
  },
  {
    _id: 'demo-ishita',
    name: 'Ishita Kapoor',
    college: 'NIFT Mumbai',
    bio: 'Photoshop and photo editing mentor with three years of freelance project experience.',
    avatarSeed: 'ishita',
    credits: 5,
    ratingAvg: 4,
    ratingCount: 5,
    skillsOffered: [
      { _id: 'skill-photoshop', name: 'Photoshop', category: 'Design', level: 'Advanced' },
      { _id: 'skill-video', name: 'Video Editing', category: 'Design', level: 'Intermediate' },
    ],
    skillsWanted: [{ name: 'Public Speaking', category: 'Lifestyle' }],
    availability: [{ day: 'Fri', start: '16:00', end: '17:00' }],
  },
  {
    _id: 'demo-kabir',
    name: 'Kabir Khan',
    college: 'St. Xavier College',
    bio: 'Public speaking coach for debates, interviews, and class presentations.',
    avatarSeed: 'kabir',
    credits: 8,
    ratingAvg: 5,
    ratingCount: 11,
    skillsOffered: [
      { _id: 'skill-speaking', name: 'Public Speaking', category: 'Lifestyle', level: 'Advanced' },
      { _id: 'skill-english', name: 'Conversational English', category: 'Languages', level: 'Advanced' },
    ],
    skillsWanted: [{ name: 'Video Editing', category: 'Design' }],
    availability: [
      { day: 'Sat', start: '11:00', end: '12:00' },
      { day: 'Sun', start: '16:00', end: '17:00' },
    ],
  },
  {
    _id: 'demo-meera',
    name: 'Meera Iyer',
    college: 'Christ University',
    bio: 'Excel, statistics, and clean dashboards for assignments and internships.',
    avatarSeed: 'meera',
    credits: 5,
    ratingAvg: 4,
    ratingCount: 8,
    skillsOffered: [
      { _id: 'skill-excel', name: 'Excel', category: 'Academics', level: 'Advanced' },
      { _id: 'skill-statistics', name: 'Statistics', category: 'Academics', level: 'Intermediate' },
    ],
    skillsWanted: [{ name: 'Machine Learning', category: 'Tech' }],
    availability: [{ day: 'Mon', start: '19:00', end: '20:00' }],
  },
  {
    _id: 'demo-dev',
    name: 'Devansh Gupta',
    college: 'VIT Vellore',
    bio: 'Frontend developer who can teach React, Next.js, and clean portfolio websites.',
    avatarSeed: 'devansh',
    credits: 6,
    ratingAvg: 5,
    ratingCount: 10,
    skillsOffered: [
      { _id: 'skill-react', name: 'React', category: 'Tech', level: 'Advanced' },
      { _id: 'skill-next', name: 'Next.js', category: 'Tech', level: 'Intermediate' },
    ],
    skillsWanted: [{ name: 'Public Speaking', category: 'Lifestyle' }],
    availability: [{ day: 'Wed', start: '20:00', end: '21:00' }],
  },
  {
    _id: 'demo-sana',
    name: 'Sana Qureshi',
    college: 'Delhi University',
    bio: 'Can help with French basics, pronunciation, and beginner conversation practice.',
    avatarSeed: 'sana',
    credits: 4,
    ratingAvg: 4,
    ratingCount: 6,
    skillsOffered: [
      { _id: 'skill-french', name: 'French', category: 'Languages', level: 'Intermediate' },
      { _id: 'skill-writing', name: 'Creative Writing', category: 'Academics', level: 'Intermediate' },
    ],
    skillsWanted: [{ name: 'Figma', category: 'Design' }],
    availability: [{ day: 'Tue', start: '18:30', end: '19:30' }],
  },
];

export function filterDemoUsers({ currentUserId, skill, category } = {}) {
  const skillText = skill?.trim().toLowerCase();

  return filterUsers(demoUsers, { currentUserId, skill, category });
}

export function filterUsers(users, { currentUserId, skill, category } = {}) {
  const skillText = skill?.trim().toLowerCase();

  return users
    .filter((user) => user._id !== currentUserId)
    .filter((user) => user.skillsOffered?.length > 0)
    .filter((user) => {
      if (!skillText) return true;
      return user.skillsOffered.some((item) => item.name.toLowerCase().includes(skillText));
    })
    .filter((user) => {
      if (!category || category === 'All') return true;
      return user.skillsOffered.some((item) => item.category === category);
    });
}
