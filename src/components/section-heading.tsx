interface SectionHeadingProps {
  id: string;
  kicker: string;
  title: string;
  note?: string;
}

export function SectionHeading({ id, kicker, title, note }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-border pb-6">
      <div>
        <p className="kicker">
          <span className="kicker-mark">//</span>
          {kicker}
        </p>
        <h2
          id={id}
          className="mt-4 max-w-2xl font-display text-[1.9rem] font-bold leading-[1.1] tracking-tightest text-foreground sm:text-4xl md:text-[2.9rem]"
        >
          {title}
        </h2>
      </div>
      {note ? (
        <p className="font-mono text-[0.7rem] leading-relaxed text-muted-foreground">{note}</p>
      ) : null}
    </div>
  );
}
