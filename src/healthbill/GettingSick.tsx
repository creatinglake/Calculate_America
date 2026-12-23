/** What can happen to someone's insurance when they get seriously ill. */
import { AVERAGE } from '../data/healthcare';
import { Band, usd } from './parts';

export function GettingSick() {
  const cobra = AVERAGE.job.family.all * 1.02;
  return (
    <Band tone="deep" title="What if you get too sick to work?" lead="Most working-age Americans get insurance through a job. So a serious illness can take away your paycheck and your insurance at the same time.">
      <ol className="hb-steps">
        <li><h3>You get sick</h3><p>You can't work, or you can't work enough hours to keep your benefits.</p></li>
        <li><h3>Your job insurance ends</h3><p>You can often keep the plan for a while, but you may have to pay the whole price. For an average family plan, that's about {usd(Math.round(cobra / 12 / 100) * 100)} a month.</p></li>
        <li><h3>You wait for help</h3><p>If you're disabled, disability payments usually take 5 months to start. Medicare starts 24 months after that.</p></li>
        <li><h3>You may go without care</h3><p>Medicaid or a marketplace plan can fill the gap, but not for everyone. People who lose coverage tend to get less treatment.</p></li>
      </ol>
      <h3 className="hb-sub">How many people does this happen to?</h3>
      <p className="hb-lead">We couldn't find a national count. These studies each show part of it.</p>
      <ul className="hb-facts">
        <li><b>1 in 4</b>young adults with cancer went without insurance at some point in the three years after they were diagnosed. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4108530/">Study of 465 people, 2014</a></li>
        <li><b>31%</b>of working cancer patients in one survey had their insurance change because of time off work. All had needed help from a charity. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8361325/">Survey of 619 people, 2021</a></li>
        <li><b>39%</b>of people waiting for Medicare because of a disability were uninsured for part of the wait. <a href="https://www.commonwealthfund.org/sites/default/files/documents/___media_files_publications_fund_report_2007_apr_too_sick_to_work__too_soon_for_medicare__the_human_cost_of_the_two_year_medicare_waiting_period_for_hayes_toosickworktoosoonmedicare_1021_pdf.pdf">Commonwealth Fund, 2007</a></li>
        <li><b>6 in 100</b>people died during that two-year wait in 2019. Many were already very ill, so this doesn't tell us how many would have lived with insurance. <a href="https://pubmed.ncbi.nlm.nih.gov/41770999/">Health Affairs, 2026</a></li>
      </ul>
      <p>The first and third figures are from before the Affordable Care Act took full effect in 2014. Since then, insurers can't turn you away for being sick, and more people qualify for Medicaid. In 2023, that wider Medicaid covered <a href="https://www.kff.org/medicaid/what-could-medicaid-work-requirements-mean-for-people-with-disabilities-waiting-for-medicare-coverage/">more than 1 in 4 people</a> who were waiting. New work requirements begin in 2027 and could make it harder to keep.</p>
      <p>In a <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7357319/">review of 29 cancer studies</a>, people whose coverage was interrupted got less treatment. Those with gaps in Medicaid were also less likely to survive.</p>
      <p className="hb-pull">In the other countries on this page, basic health coverage doesn't end when you're too sick to work.</p>
    </Band>
  );
}
