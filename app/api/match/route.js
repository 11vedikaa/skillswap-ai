import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { filterDemoUsers } from '@/lib/demo-users';
import User from '@/models/User';
import { getOpenAI } from '@/lib/openai';

// GET /api/match — recommend teachers based on the current user's
// skillsWanted, bio, and (loosely) their availability overlap.
// Falls back to a rule-based keyword score if OPENAI_API_KEY isn't set,
// so the feature degrades gracefully rather than breaking the app.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
  } catch (error) {
    console.warn('Using demo matches:', error.message);
    const matches = filterDemoUsers({ currentUserId: session.user.id })
      .slice(0, 6)
      .map((user) => ({ user, reason: 'Demo match while MongoDB is not configured' }));
    return NextResponse.json({ matches, mode: 'demo' });
  }

  const me = await User.findById(session.user.id).lean();
  const candidates = await User.find({
    _id: { $ne: me._id },
    'skillsOffered.0': { $exists: true },
  })
    .select('name bio avatarSeed skillsOffered ratingAvg ratingCount availability')
    .limit(40)
    .lean();

  if (!candidates.length) return NextResponse.json({ matches: [], mode: 'none' });

  const wanted = (me.skillsWanted || []).map((s) => s.name);

  const openai = getOpenAI();

  if (!openai || wanted.length === 0) {
    // Rule-based fallback: score by keyword overlap + rating.
    const scored = candidates
      .map((c) => {
        const offeredNames = c.skillsOffered.map((s) => s.name.toLowerCase());
        const overlap = wanted.filter((w) =>
          offeredNames.some((o) => o.includes(w.toLowerCase()) || w.toLowerCase().includes(o))
        );
        const score = overlap.length * 10 + (c.ratingAvg || 0);
        return { user: c, score, reason: overlap.length ? `Teaches ${overlap.join(', ')}` : 'Highly rated on SkillSwap' };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    return NextResponse.json({ matches: scored, mode: 'rule-based' });
  }

  // AI-powered: ask the model to reason about fit, not just keyword-match —
  // e.g. it can notice "wants UI/UX" fits someone who teaches "Figma + Product Design".
  const prompt = `You are a matchmaking engine for a student skill-exchange platform.

Student profile:
- Bio: ${me.bio || 'N/A'}
- Wants to learn: ${wanted.join(', ')}

Candidate teachers (JSON):
${JSON.stringify(
  candidates.map((c) => ({
    id: c._id.toString(),
    name: c.name,
    bio: c.bio,
    skillsOffered: c.skillsOffered.map((s) => ({ name: s.name, level: s.level })),
    ratingAvg: c.ratingAvg,
  }))
)}

Return ONLY valid JSON, no markdown, no prose: an array of up to 6 objects
{ "id": "<candidate id>", "reason": "<one short sentence, under 15 words, on why this is a good match>" }
ordered from best to worst match. Only include candidates who plausibly teach something the student wants to learn.`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
      response_format: { type: 'json_object' },
    });

    const raw = completion.choices[0].message.content;
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : parsed.matches || Object.values(parsed)[0] || [];

    const byId = Object.fromEntries(candidates.map((c) => [c._id.toString(), c]));
    const matches = list
      .filter((m) => byId[m.id])
      .map((m) => ({ user: byId[m.id], reason: m.reason }));

    return NextResponse.json({ matches, mode: 'ai' });
  } catch (err) {
    console.error('OpenAI match failed, falling back:', err.message);
    const scored = candidates.slice(0, 6).map((c) => ({ user: c, reason: 'Highly rated on SkillSwap' }));
    return NextResponse.json({ matches: scored, mode: 'fallback' });
  }
}
