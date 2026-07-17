const FEED = [
  { a: 'Ananya', skill: 'Guitar', b: 'Rohit', credits: 2 },
  { a: 'Devansh', skill: 'Data Structures', b: 'Meera', credits: 3 },
  { a: 'Priya', skill: 'Figma', b: 'Aditya', credits: 2 },
  { a: 'Karan', skill: 'Photoshop', b: 'Ishita', credits: 1 },
  { a: 'Neha', skill: 'Spanish', b: 'Farhan', credits: 2 },
  { a: 'Sameer', skill: 'Public Speaking', b: 'Divya', credits: 1 },
  { a: 'Tanvi', skill: 'Machine Learning', b: 'Yash', credits: 4 },
  { a: 'Arjun', skill: 'Video Editing', b: 'Sneha', credits: 2 },
];

function Entry({ e }) {
  return (
    <span className="inline-flex items-center gap-2 mx-6 text-sm whitespace-nowrap">
      <span className="font-medium">{e.a}</span>
      <span className="text-ink-dim">taught</span>
      <span className="text-clay font-medium">{e.skill}</span>
      <span className="text-ink-dim">to</span>
      <span className="font-medium">{e.b}</span>
      <span className="font-mono text-marigold-dark">+{e.credits}cr</span>
      <span className="text-ink/20">•</span>
    </span>
  );
}

export default function Ticker() {
  return (
    <div className="border-y border-ink/10 bg-white/60 overflow-hidden py-3">
      <div className="flex w-max animate-ticker">
        {[...FEED, ...FEED].map((e, i) => (
          <Entry e={e} key={i} />
        ))}
      </div>
    </div>
  );
}
