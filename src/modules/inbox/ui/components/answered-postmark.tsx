const WAVES = [-15, -5, 5, 15]

export function AnsweredPostmark() {
  return (
    <svg
      viewBox="-104 -40 144 80"
      aria-hidden="true"
      className="h-20 w-36 shrink-0 -rotate-6 overflow-visible fill-none stroke-secondary motion-safe:animate-postmark-stamp"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g strokeWidth="1.5">
        {WAVES.map((y) => (
          <path key={y} d={`M-102 ${y}q8 -6 16 0t16 0t16 0t16 0`} />
        ))}
        <circle r="36" strokeWidth="2" />
        <circle r="31" strokeWidth="1" />
      </g>
      <g
        className="stroke-secondary dark:stroke-foreground"
        strokeWidth="2.5"
      >
        <path d="M-18 -11h36v24h-36z" strokeWidth="1.5" />
        <path d="M-18 -11l18 14l18 -14" strokeWidth="1.5" />
      </g>
      <circle
        cx="19"
        cy="15"
        r="10"
        className="fill-secondary stroke-background"
        strokeWidth="3"
      />
      <path
        d="M14.5 15.5l3 3l6 -6.5"
        className="stroke-secondary-foreground"
        strokeWidth="2"
      />
    </svg>
  )
}
