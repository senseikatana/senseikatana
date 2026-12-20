import { Mail } from 'lucide-react';
import { profile } from '@/features/site/lib/portfolio-data';
import { ContactForm } from '@/features/site/components/contact-form';

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="section section--bordered">
      <div className="page-shell">
        <div className="contact">
          <div aria-hidden="true" className="contact__glow" />
          <div className="contact__grid">
            <div>
              <p className="kicker">
                <span className="kicker-mark">//</span>
                say hi
              </p>
              <h2 id="contact-title" className="contact__title">
                Let&apos;s build something useful.
              </h2>
              <p className="contact__desc">
                From an operations tool or internal dashboard to a website or visual content, tell
                me what you need and I&apos;ll answer with a clear plan.
              </p>

              <a
                href={`mailto:${profile.email}`}
                data-testid="contact-email-link"
                className="contact__email"
              >
                <Mail className="icon--sm" aria-hidden="true" />
                {profile.email}
              </a>

              <dl className="contact__facts">
                <div className="contact__fact">
                  <dt className="contact__fact-label">based in</dt>
                  <dd>{profile.location}</dd>
                </div>
                <div className="contact__fact">
                  <dt className="contact__fact-label">languages</dt>
                  <dd>Spanish · Catalan · English</dd>
                </div>
                <div className="contact__fact">
                  <dt className="contact__fact-label">availability</dt>
                  <dd>projects &amp; collaborations</dd>
                </div>
              </dl>
            </div>

            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
