function hashHue(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = input.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}

export function CoverIllustration({
  title,
  year,
}: {
  title: string;
  year: number;
}) {
  const hue = hashHue(title);
  const hue2 = (hue + 40) % 360;
  const hue3 = (hue + 120) % 360;

  return (
    <div
      className="cover-art relative aspect-[16/10] w-full overflow-hidden md:aspect-[21/9]"
      aria-hidden
    >
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(165deg, hsl(${hue} 28% 18%) 0%, hsl(${hue2} 22% 10%) 45%, hsl(${hue3} 18% 6%) 100%)`,
        }}
      />
      <svg
        className="absolute inset-0 h-full w-full opacity-70"
        viewBox="0 0 1200 500"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="glow" cx="50%" cy="30%" r="60%">
            <stop offset="0%" stopColor={`hsl(${hue2} 60% 55%)`} stopOpacity="0.35" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="500" fill="url(#glow)" />
        <ellipse
          cx="600"
          cy="380"
          rx="520"
          ry="90"
          fill={`hsl(${hue} 20% 8%)`}
          opacity="0.9"
        />
        <path
          d="M0 320 Q300 260 600 300 T1200 280 L1200 500 L0 500 Z"
          fill={`hsl(${hue3} 25% 14%)`}
          opacity="0.85"
        />
        <path
          d="M0 360 Q400 300 700 340 T1200 310 L1200 500 L0 500 Z"
          fill={`hsl(${hue2} 18% 20%)`}
          opacity="0.5"
        />
        <circle
          cx="900"
          cy="120"
          r="60"
          fill={`hsl(${hue2} 50% 65%)`}
          opacity="0.25"
          className="cover-orb"
        />
        <circle
          cx="200"
          cy="80"
          r="28"
          fill={`hsl(${hue} 40% 70%)`}
          opacity="0.18"
          className="cover-orb-delayed"
        />
      </svg>
      <div className="cover-grain absolute inset-0" />
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent px-6 pb-6 pt-24 md:px-12 md:pb-10">
        <p className="font-sans text-[11px] tracking-[0.35em] text-paper/50 uppercase">
          Parallel Earth · {year}
        </p>
      </div>
    </div>
  );
}
