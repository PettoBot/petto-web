import { useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

interface Props {
  title: string;
  /** A small note beside the title (a count, a state). */
  meta?: ReactNode;
  /** Controls at the right of the title (buttons that must not fold the section). */
  actions?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
  /** `sub` is a section inside another one (the parts of an embed): lighter. */
  level?: 'main' | 'sub';
}

/**
 * A part of the editor that folds. The body changes size immediately and the
 * dashboard FLIP helper moves the content below it using transforms only.
 * While closed its fields cannot be reached with the keyboard (inert); while open, menus can reach outside the section.
 */
export default function Section({ title, meta, actions, defaultOpen = true, children, level = 'main' }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const sectionRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | null>(null);
  const openTimer = useRef<number | null>(null);
  const inert = open ? {} : { inert: '' };

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
  }, []);

  function toggle() {
    const section = sectionRef.current;
    if (!section) { setOpen((value) => !value); return; }
    const motion = (window as Window & {
      dglMotion?: { reduced: () => boolean; flip: (anchor: HTMLElement, change: () => void) => void };
    }).dglMotion;
    const reduced = !motion || motion.reduced();

    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
      section.classList.remove('folding');
      return;
    }
    if (openTimer.current !== null) {
      window.clearTimeout(openTimer.current);
      openTimer.current = null;
    }

    if (!open) {
      const reveal = () => flushSync(() => setOpen(true));
      if (!reduced && motion) motion.flip(section, reveal); else reveal();
      if (!reduced) {
        openTimer.current = window.setTimeout(() => {
          section.classList.remove('unfolding');
          openTimer.current = null;
        }, 600);
        section.classList.remove('unfolding');
        void section.offsetWidth;
        section.classList.add('unfolding');
      }
      return;
    }

    if (reduced || !motion) {
      flushSync(() => setOpen(false));
      return;
    }

    section.classList.remove('unfolding');
    section.classList.add('folding');
    closeTimer.current = window.setTimeout(() => {
      section.classList.remove('folding');
      motion.flip(section, () => flushSync(() => setOpen(false)));
      closeTimer.current = null;
    }, 130);
  }

  return (
    <section ref={sectionRef} className={`ebr-sec ebr-sec-${level}`} data-open={open}>
      <div className="ebr-sec-head">
        <button type="button" className="ebr-sec-toggle" aria-expanded={open} onClick={toggle}>
          <span className="ebr-sec-title">{title}</span>
          {meta !== undefined && meta !== null && <span className="ebr-sec-meta">{meta}</span>}
          <svg className="ebr-sec-caret" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
        {actions && <div className="ebr-sec-actions">{actions}</div>}
      </div>
      <div className="ebr-sec-body" aria-hidden={!open} {...inert}>
        <div className="ebr-sec-inner">{children}</div>
      </div>
    </section>
  );
}
