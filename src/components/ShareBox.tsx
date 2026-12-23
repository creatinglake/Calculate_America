/**
 * Share buttons. Plain links, so no social network's code runs on the page.
 * The person's own number is left out unless they choose to add it.
 */
import { useState } from 'react';
import { money } from '../ui/format';

/** Where shared links point. Change this if the site moves. */
export const SITE_URL = 'https://fairshare.calculateamerica.com/';

export function shareText(phrase: string, yearly: number | null, couple = false): string {
  if (yearly === null || Math.round(yearly / 100) === 0) return `What would you make if America divided its income ${phrase}?`;
  return `If America divided its income ${phrase}, ${couple ? "we'd" : "I'd"} make ${money(Math.abs(yearly))} ${yearly > 0 ? 'more' : 'less'} a year. What would you make?`;
}

export function ShareBox({ phrase, split, yearly, couple }: { phrase: string; split: string; yearly: number; couple: boolean }) {
  const [mine, setMine] = useState(false);
  const [note, setNote] = useState('');
  const text = shareText(phrase, mine ? yearly : null, couple);
  const url = split ? `${SITE_URL}?split=${split}` : SITE_URL;
  const t = encodeURIComponent(text), u = encodeURIComponent(url), both = encodeURIComponent(`${text} ${url}`);
  const links = [
    ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ['X', `https://x.com/intent/post?text=${t}&url=${u}`],
    ['Bluesky', `https://bsky.app/intent/compose?text=${both}`],
    ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ['WhatsApp', `https://wa.me/?text=${both}`],
  ] as const;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setNote('Copied.');
    } catch {
      setNote(`Couldn't copy. Here's the link: ${url}`);
    }
  };
  const native = async () => {
    try {
      await navigator.share({ text, url });
    } catch (e) {
      // Closing the share sheet isn't a failure.
      if (!(e instanceof DOMException && e.name === 'AbortError')) setNote("Couldn't open sharing here. Try one of the links.");
    }
  };
  return (
    <div className="share-box">
      <h3>Share this</h3>
      <p className="share-text">{text}</p>
      <label className="share-mine">
        <input type="checkbox" checked={mine} onChange={(e) => { setMine(e.target.checked); setNote(''); }} />
        Include my number
      </label>
      <div className="share-row">
        {typeof navigator.share === 'function' && <button type="button" className="btn-primary" onClick={native}>Share</button>}
        <button type="button" className="share-link" onClick={copy}>Copy link</button>
        {links.map(([name, href]) => <a key={name} className="share-link" href={href} target="_blank" rel="noopener noreferrer">{name}</a>)}
      </div>
      <p className="fine" role="status">{note}</p>
    </div>
  );
}
