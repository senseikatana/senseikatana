import type { ReactNode } from 'react';

interface SectionHeadingProps {
  id: string;
  kicker: string;
  title: string;
  note?: string;
  action?: ReactNode;
}

export function SectionHeading({ id, kicker, title, note, action }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div>
        <p className="kicker">
          <span className="kicker-mark">//</span>
          {kicker}
        </p>
        <h2 id={id} className="section-heading__title">
          {title}
        </h2>
      </div>
      {note || action ? (
        <div className="section-heading__meta">
          {note ? <p className="section-heading__note">{note}</p> : null}
          {action}
        </div>
      ) : null}
    </div>
  );
}
