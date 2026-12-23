/** The end of the page: the two numbers to remember, worded for a gain or a loss. */
import type { SimpleResult } from '../model/simple';
import { money, pct } from '../ui/format';
import { ShareBox } from './ShareBox';

export function Summary({ result, phrase, split, years, save, couple, gains }: {
  result: SimpleResult;
  /** How income is divided, to follow "If America divided its income". */
  phrase: string;
  /** For the shared link; empty when it can't be put in a link. */
  split: string;
  years: number; save: number; couple: boolean; gains: { more: number; less: number };
}) {
  const sign = (n: number) => Math.sign(Math.round(n / 100));
  const income = sign(result.yearly), wealth = sign(result.wealth), direction = sign(result.wealthIfAll);
  const who = couple ? 'you two' : 'you';
  const verdict = income === 0 ? `${who} would make about the same` : income > 0 ? `${who} would come out ahead` : `${who} would come out behind`;
  const percent = `${Math.round(save * 100)}%`;
  const span = `${years} ${years === 1 ? 'year' : 'years'}`;
  const savedLine = direction < 0
    ? `less wealth after ${span}, if ${percent} of the lost income had come out of savings`
    : `more wealth after ${span}, if ${who} had saved ${percent} of the extra income`;
  return (
    <section className="card summary" id="summary" aria-labelledby="summary-h">
      <p className="glance" data-negative={income < 0}>{income < 0 ? 'What you\'d give up' : income > 0 ? 'What you\'d gain' : 'The bottom line'}</p>
      <h2 id="summary-h" className="summary-h">If America divided its income {split ? phrase : 'the way you set it'}, {verdict}.</h2>
      <div className="summary-nums">
        <p><strong data-negative={income < 0}>{money(Math.abs(result.yearly))}</strong>{income < 0 ? 'less' : income > 0 ? 'more' : 'change in'} income every year, in today's dollars</p>
        <p><strong data-negative={wealth < 0}>{money(Math.abs(result.wealth))}</strong>{wealth === 0 ? `change in wealth after ${span}, with ${percent} ${direction < 0 ? 'coming out of savings' : 'saved'}` : savedLine}</p>
      </div>
      {income !== 0 && (
        <p className="result-text">
          {income > 0
            ? `About ${pct(gains.more, 0)} of adults would make more this way, and about ${pct(gains.less, 0)} would make less.`
            : `${couple ? 'You two' : 'You'} would be among the ${pct(gains.less, 0)} or so of adults who'd make less this way. About ${pct(gains.more, 0)} would make more.`}
        </p>
      )}
      <ShareBox phrase={phrase} split={split} yearly={result.yearly} couple={couple} />
    </section>
  );
}
