import { expect, it } from 'vitest';
import { shareText } from './ShareBox';

it('leaves the number out unless asked', () => {
  expect(shareText('the way it did in 1963', null)).not.toMatch(/\$/);
});
it('words a gain and a loss differently', () => {
  expect(shareText('equally', 15500)).toContain("I'd make $15,500 more a year");
  expect(shareText('equally', -154000, true)).toContain("we'd make $154,000 less a year");
});
