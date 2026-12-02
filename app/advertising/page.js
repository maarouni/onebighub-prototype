"use client";

import { useState } from "react";
import { AdPage } from "../components/AdPages";
import { Glyph } from "../components/Icons";
import HubLogo from "../components/HubLogo";

// Achieve — Marketing System landing page (Cesar's Figma Rev 261118, /Achieve):
// Performance-Based Marketing System, Invite / Refer, Earn Money for
// Introductions, Profit-Sharing, Taxes (Learn more), My Marketplace (Find-section digests).
// My Marketplace follows Cesar's Nov 27 Figma: Connect block, then a three-column
// filter grid (top-left first), then five digest descriptions.

const FILTER_COLUMNS = [
  [["Calendar (Default)", "/calendar", "calendar"], ["Employment", "/employment", "idxBriefcase"], ["Products", "/listings?type=Product", "idxProduct"], ["Services", "/listings?type=Service", "idxService"]],
  [["Classifieds", "/listings?type=Classified", "idxClassified"], ["Deals", "/discounts", "discount"], ["Forums", "/listings?type=Forum", "comments"], ["Hospitality", "/listings?type=Hospitality", "dinner"], ["Investments", "/listings?type=Investment", "idxDeal"]],
  [["Memberships", "/listings?type=Membership", "idxMembership"], ["Notifications", "/notifications", "idxBell"], ["Pay-It-Forward", "/listings?type=Pay-It-Forward", "idxHeart"], ["Subscriptions", "/listings?type=Subscription", "idxSubscription"], ["Surveys", "/listings?type=Survey", "idxSurvey"]],
];

// Colored filter icons, cropped from Cesar's Figma (My Marketplace).
const FILTER_IMG = {
  calendar: "calendar", idxBriefcase: "employment", idxProduct: "products", idxService: "services",
  idxClassified: "classifieds", discount: "deals", comments: "forums", dinner: "hospitality", idxDeal: "investments",
  idxMembership: "memberships", idxBell: "notifications", idxHeart: "pay-it-forward", idxSubscription: "subscriptions", idxSurvey: "surveys",
};

export default function Achieve() {
  const [taxOpen, setTaxOpen] = useState(false);
  return (
    <AdPage title={<>Achieve&nbsp;&nbsp;<i className="pb-sub">Marketing System</i></>}>
      <section className="ad-box pe-box">
        <h2><HubLogo size={34} /> Performance-Based Marketing System</h2>
        <div className="pe-perf">
          <b className="cw-red"><i>SAVE $$$ !&nbsp;</i></b>
          <div>
            <b>Full Transparency</b> <span className="cw-red">*</span> Calculate and Manage your Advertising Cost based on
            <span className="pe-indent"># times your listing may be displayed in users&rsquo; matching filters and pages:<br />
            <b># views</b> or <b># clicks</b>, and <b># weeks</b></span>
          </div>
        </div>
        <p className="pe-note" style={{ marginLeft: 54, fontStyle: "italic", fontSize: 18 }}>&nbsp;<span className="cw-red">*</span>&nbsp; This is&nbsp;<b style={{ fontStyle: "normal" }}>&nbsp;NOT&nbsp;</b> the typical, pay-and-pray shotgun, ineffective, push-marketing approach</p>
      </section>

      <section className="ad-box pe-box">
        <h2><Glyph name="login" size={34} /> <span>Introduce Others to onebig<span className="cw-red" style={{ display: "inline" }}>HUB</span></span></h2>
        <p className="pe-intro-line"><b className="cw-red"><i>No-Cost and Easy !&nbsp;</i></b> <b>With your QR Code and Custom Marketing Collateral</b></p>
        <p className="pe-intro-plain"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 2 }}><circle cx="12" cy="12" r="10" /><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /></svg>&nbsp;&nbsp;<a href="/registration/signup" style={{ textDecoration: "none", color: "var(--cg-blue)" }}><b style={{ color: "var(--cg-blue)" }}>Sign Up Today</b></a> Create your profile(s), submit and edit your listings</p>
        <p className="pe-intro-plain"><Glyph name="dashboards" size={16} />&nbsp; <a href="https://onebighub.vercel.app/dashboards" className="pe-dash-link">Manage Your Dashboards</a></p>
      </section>

      <section className="ad-box pe-box">
        <h2><img src="/icons/cesar/network.png" alt="" width="34" height="34" /> Earn Money for Introductions</h2>
        <p><b className="cw-red"><i>Get Paid</i></b>&nbsp;&nbsp;for <a href="/referrals" style={{ textDecoration: "none", color: "var(--cg-blue)", fontWeight: 700 }}>3-Way Introductions</a> that convert to business and/or a beneficial connection</p>
      </section>

      <section className="ad-box pe-box">
        <h2><img src="/icons/cesar/pie.png" alt="" width="34" height="34" /> Profit-Sharing <i className="pe-h2-sub">Win-Win-Win</i></h2>
        <p className="pe-bul"><span><i>(10 %)</i> From advertising and sales fees with your <b style={{ color: "#111" }}>Network of Connections</b> <i>(3 levels)</i></span></p>
        <p className="pe-bul"><span>At end of year, revenue from introductions from unknown sources will be divided equally among all users.</span></p>
        <div className="pe-chain" aria-label="Profit share by level">
          <span className="pe-chain-node">Vendor</span><i />
          <span className="pe-chain-node">5 % <small>Level 1</small></span><i />
          <span className="pe-chain-node">3 % <small>Level 2</small></span><i />
          <span className="pe-chain-node">2 % <small>Level 3</small></span>
        </div>
      </section>

      <section className="ad-box pe-box pe-tax">
        <h2><img src="/icons/cesar/taxbulb.png" alt="" width="34" height="59" className="pe-tax-ico" /> Do You Enjoy Paying Taxes ?</h2>
        <p className="pe-tax-keep"><b className="cw-red"><i>KEEP MORE of your Hard-Earned $$$ !&nbsp;</i></b> <b>Tax Benefits of Creating Your Business</b></p>
        <ul className="pe-tax-list">
          <li>
            <b><i>Check your paystub !&nbsp;</i></b> US Tax System Favors the Entrepreneur &bull; <b className="cw-red">NOT</b> the Employee
            <br />A typical employee pays about <b>30% - 40%</b> of their gross income in taxes
            <br />In California, add another <b>9.5 %</b> in sales tax <b>= YOU PAY about 50 % in taxes !</b>
          </li>
          <li>
            <b className="cw-red"><i>Quick and Simple !</i></b>
            <ol className="pe-steps">
              <li><a href="/registration/signup" style={{ textDecoration: "none", color: "var(--cg-blue)" }}><b style={{ color: "var(--cg-blue)" }}>Sign Up</b></a><span>Your profile is now <b>YOUR NEW BUSINESS</b></span></li>
              <li><b>Pay Fewer Taxes</b><span>Track your <b>expenses</b> <i>many are tax deductions !</i></span></li>
              <li>
                <button type="button" className="pe-more" aria-expanded={taxOpen} onClick={() => setTaxOpen((v) => !v)}>
                  <b>Learn more</b> <svg className="pe-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d={taxOpen ? "M8 14l4-4 4 4" : "M8 10l4 4 4-4"} /></svg>
                </button>
              </li>
            </ol>
          </li>
        </ul>
      </section>

      {taxOpen && (
        <section className="ad-box pe-box pe-tax-doc">
          <button type="button" className="pe-doc-close" aria-expanded="true" aria-label="Hide details" onClick={() => setTaxOpen(false)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M8 14l4-4 4 4" /></svg>
          </button>
          <h2>Do You Enjoy Paying Taxes?</h2>
          <h3>Tax Benefits of Creating Your Business</h3>
          <p className="pe-doc-contact"><mark>I appreciate and welcome your feedback</mark> Cesar Plata, 408 239-9006 cell, <a href="mailto:cplata@onebigHUB.com">cplata@onebigHUB.com</a> <small>Rev. 261127</small></p>

          <h4>US Tax System Favors the Entrepreneur, <i>NOT</i> the Employee</h4>
          <p>We often hear stories about wealthy people who pay fewer or no taxes than the average income earner.</p>
          <p>There are many tax loopholes and write-offs most of us are not aware of.</p>
          <p><i>Did you know</i> a typical employee pays about <b>30%-40% of their gross income for taxes?</b> <b>Check your paystub!</b></p>
          <p><i>Did you know</i> your income from the first 76 days of the year (approximately <b>March 16</b>) will be used to pay your taxes?</p>

          <h4>Being an entrepreneur is <i>NOT</i> for everyone</h4>
          <p>Are you an innovator, risk-taker, and/or freedom-lover <b>OR</b> Are you like many people who need or prefer to have a regulated, comfortable (often boring) lifestyle, AND be told what to do, without taking risks?</p>
          <p className="pe-quote">&ldquo; The entrepreneur is commonly seen as an innovator, a source of new ideas, goods, services, and/or business procedures. Entrepreneurs play a key role in any economy. In the United States, tax policy neither officially defines nor makes special rules for entrepreneurs. Certain types of entrepreneurial activities carry <b>tax benefits</b>, such as <b>subsidies or write-offs</b>, but these do not uniformly apply to all entrepreneurs in the economy. An entrepreneur only pays taxes in accordance with his business activity. &rdquo; - <i>Google</i></p>
          <p>Unfortunately, our educational system does not usually teach best practices to manage our finances or create wealth.</p>
          <p>After college, I learned so much about running a business by attending workshops and speaking with entrepreneurs.</p>
          <p>I am simply Paying-It-Forward. Please share this with others.</p>

          <h4>Do the Math</h4>
          <p>For <i>mathematical convenience,</i> assume you earn <b>$100,000</b> in gross wages per year at your job.</p>
          <p>You will pay (and never see) about <b>$35,000</b> in taxes. You will keep only about <b>$65,000</b>. <b><i>Not fun!</i></b></p>
          <p>A typical business owner has tax-deductible expenses (see list below).</p>
          <p>Now, assume you run a side business with <b>$ 22K</b> in annual tax-deductible expenses:</p>

          <div className="pe-tax-wrap"><table className="pe-tax-table">
            <tbody>
              <tr><td>Employee pays taxes based on $ 100K:</td><td>$ 100K</td><td>&bull; 35%</td><td><b>= $ 35,000</b></td></tr>
              <tr><td>Employee / Business owner pays taxes based on $ 78K:</td><td>$ 100K - <b>$ 22K</b> = <b>$ 78K</b></td><td>&bull; 35%</td><td><b>= $ 27,300</b></td></tr>
              <tr><td>Business owner pays $ 7700 <b>fewer taxes</b> than the employee:</td><td>$ 35,000 - $ 27,300</td><td></td><td><b>= $ 7700</b></td></tr>
              <tr><td colSpan={4}>Tax deductions might place the business owner in a lower tax bracket (pay less than the typical 35% in taxes!)</td></tr>
            </tbody>
          </table></div>

          <div className="pe-tax-wrap"><table className="pe-tax-table">
            <tbody>
              <tr><td colSpan={2}><b>Please seek professional advice</b> from a finance or tax professional (CPA) to confirm these <b>tax-deductible items:</b></td></tr>
              <tr><td>
                <div>Wages - Taxes Paid</div><div>Gifts (up to $25 / person / year)</div><div>Utilities (subject to 30% use of home for business)</div><div>Meals &amp; Entertainment - Presentations (100% deductible)</div><div>Meals &amp; Entertainment - with a potential client and &lsquo;mention&rsquo; your business (50% deductible)</div><div>Travel - Parking, Toll, Air, Hotel (100% deductible)</div><div>Taxes &amp; Licenses (30% use of home for a business)</div><div>Supplies (100% deductible)</div><div>Office Expenses &ndash; Donations</div>
              </td><td>
                <div>Phone Expenses</div><div>Office Expenses</div><div>Legal &amp; Professional Expenses</div><div>Interest - Bank / Credit Card monthly service charges</div><div>Insurance - Home, Medical, Dental</div><div>Advertising - Copies, Conference Fees (100% deductible)</div><div>Auto - Insurance, Registration (100% deductible)</div><div>Auto - Repairs (100% deductible)</div><div>Auto - Carwash, Gas</div><div>Auto - Mileage: $0.725/mi (preferable to gas receipts)</div>
              </td></tr>
            </tbody>
          </table></div>

          <h4 className="pe-blue">When does a business become a hobby?</h4>
          <p>Usually, you will not be considered a hobby if you make a profit for <b>3 out of the first 5 years</b> in business.</p>
          <p>The amount you earn can be small. If you can show the IRS you made a couple of dollars off your startup, you should be OK.</p>

          <h4>Benefits</h4>
          <p>Contrary to popular beliefs, <b>running a business is not glamorous</b>. Building any business can be very challenging. It may even take several years before you generate a profit, but in the long-run, it can be very beneficial, and it will make you feel a sense of accomplishment, ownership, and freedom.</p>
          <p><i>Food for thought!</i> It feels so much more empowering working for oneself than being an employee <b>but it has not always been fun or profitable.</b> As an entrepreneur, I have made many sacrifices and taken many career, financial, personal, and time risks. Although I often work very long hours, I am my own boss and I have <b>more freedom:</b> I wake up when I wake up, I set my own working hours, I don&rsquo;t watch the clock, I run errands when I want to, I don&rsquo;t have to deal with bureaucratic or rude co-workers, and I don&rsquo;t need to ask or beg superiors for time off !</p>
        </section>
      )}

      <section className="ad-box pe-box">
        <h2><img src="/icons/cesar/megaphone.png" alt="" width="44" height="44" className="pe-mega" /> My Marketplace</h2>
        <p className="pe-bul"><img src="/icons/cesar/digest-target.png" alt="" width="24" height="24" className="pe-ico-fig" /><span><b>My Digests</b> <i>(Private)</i><br />Select filters to <b>curate</b> <i>(organize, submit, view)</i> your custom tables of <b className="cw-red">No-Cost</b> and <b>Premier</b> listings:</span></p>

        <div className="pe-connect">
          <a href="/connect" className="pe-dig-title pe-connect-head"><img src="/icons/cesar/connect-globe.png" alt="" width="24" height="24" /><b>Connect</b></a>
          <div className="pe-crow"><span className="pe-clabel"><i>Individuals, Businesses</i></span><span /></div>
          <div className="pe-crow"><span className="pe-clabel"><i>Organizations, Groups</i></span><span><i>Assign your Membership Status</i></span></div>
          <div className="pe-crow"><span className="pe-clabel"><i>Individuals</i></span><span><i>Political Candidates</i></span></div>
          <div className="pe-crow"><span className="pe-clabel"><i>Individuals</i></span><span><i>Romantic Matchmaking</i></span></div>
        </div>

        <div className="pe-chips" aria-label="Digest filters">
          {FILTER_COLUMNS.map((col, ci) => (
            <div key={ci} className="pe-chip-col">
              {col.map(([label, href, icon]) => (
                <label key={label} className="pe-chip">
                  <input type="radio" name="pe-digest" value={label} defaultChecked={label.startsWith("Calendar")} aria-label={label} />
                  <img src={`/icons/cesar/filter-${FILTER_IMG[icon]}.png`} alt="" width="30" height="30" className="pe-filter-ico" />
                  <a href={href}>{label.startsWith("Calendar") ? <>Calendar <i className="pe-default">Default</i></> : label}</a>
                </label>
              ))}
            </div>
          ))}
        </div>

        <div className="pe-digests">
          <a href="/calendar" className="pe-dig"><img src="/icons/cesar/filter-calendar.png" alt="" width="20" height="20" /><span><b>One Big Calendar</b><span className="pe-dig-desc">Assign your Attendance Status, Sell tickets, Plan Potlucks, ...</span></span></a>
          <a href="/employment" className="pe-dig"><img src="/icons/cesar/filter-employment.png" alt="" width="20" height="20" /><span><b>Employment</b><span className="pe-dig-desc">Assign your Employment Application Status</span></span></a>
          <a href="/discounts" className="pe-dig"><img src="/icons/cesar/filter-deals.png" alt="" width="20" height="20" /><span><b>Deals</b> <i className="pe-hint">Premier Listings only</i><span className="pe-dig-desc">Distribute certificates as discounts, gifts, incentives, raffle prizes, or rewards !</span></span></a>
          <a href="/listings?type=Pay-It-Forward" className="pe-dig"><img src="/icons/cesar/filter-pay-it-forward.png" alt="" width="20" height="20" /><span><b>Pay-It-Forward</b> <i className="pe-hint">No-Cost Premier Listings</i><span className="pe-dig-desc">Donate, Volunteer - Be the reason someone smiles today !</span></span></a>
          <a href="/notifications" className="pe-dig"><img src="/icons/cesar/filter-notifications.png" alt="" width="20" height="20" /><span><b>Custom Notifications</b><span className="pe-dig-desc">Avoid costly newsletter email blast services<br />Assign your Frequency to Post / Receive Notifications by email and/or text</span></span></a>
        </div>
      </section>
    </AdPage>
  );
}
