"use client";

import { AdPage } from "../../components/AdPages";
import { Glyph } from "../../components/Icons";
import { RATES } from "../../lib/adRates";
import { useState } from "react";
import { Bar } from "../../components/PromoKit";
import { SectionForm, hasData } from "../../components/PartForm";
import { BARTER_AD, newRequest } from "../../lib/adRequests";
import { getProfile } from "../../lib/profile";

// Approximate Figma card icons (drawn to match Cesar's Rates screenshot).
const CARD_SVG = {
  idxIntro: (
    <svg width="68" height="68" viewBox="0 0 68 68" fill="none" stroke="#111" strokeWidth="2" aria-hidden="true">
      <path d="M14 26 Q34 4 54 26" stroke="#d32f2f" strokeWidth="2.2" />
      <circle cx="34" cy="20" r="5" />
      <path d="M26 30 Q34 26 42 30" />
      <circle cx="18" cy="42" r="5" />
      <circle cx="50" cy="42" r="5" />
      <path d="M10 56 Q18 48 26 56" />
      <path d="M42 56 Q50 48 58 56" />
    </svg>
  ),
  moneyBag: (
    <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden="true">
      <defs><linearGradient id="pieG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4fa3ff" /><stop offset="1" stopColor="#1c6ee8" /></linearGradient></defs>
      <path d="M34 36 L34 6 A30 30 0 1 1 6 44 Z" fill="url(#pieG)" />
      <path d="M38 32 L62 32 A28 28 0 0 1 40 58 Z" fill="none" stroke="#111" strokeWidth="2" />
    </svg>
  ),
  megaphone: (
    <svg width="68" height="68" viewBox="0 0 68 68" fill="none" stroke="#111" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 28 L30 20 L30 46 L12 38 Z" />
      <path d="M18 38 L24 54 L30 52 L26 40" />
      <path d="M38 22 L46 16" />
      <path d="M38 34 L50 34" />
      <path d="M38 46 L46 52" />
    </svg>
  ),
  idxProduct: (
    <svg width="68" height="68" viewBox="0 0 68 68" fill="none" stroke="#111" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d="M34 8 L58 20 L58 48 L34 60 L10 48 L10 20 Z" />
      <path d="M10 20 L34 32 L58 20" />
      <path d="M34 32 L34 60" />
    </svg>
  ),
};

// Promote & Earn — Rates (Cesar's Figma Rev 261116): one table of all rates.
// Advertising / ticket numbers come from lib/adRates so they change in one place.
const $ = (n) => `$ ${n < 1 ? n.toFixed(n < 0.01 ? 3 : 2) : n}`;
const CARDS = [
  { icon: "idxIntro", img: "/icons/cesar/rates-intro-network.png", title: <>Profit-Share Distribution&nbsp;-&nbsp;&nbsp;Introductions / Referrals</>, rows: [["Connector (A)", "70 %"], [<>onebig<span className="cw-red">HUB</span>.com</>, "30 %"]],
    note: <><b className="cw-red">Note:</b> The Connector (A) can also earn from Participants (B, C) when both offer referrals</> },
  { icon: "moneyBag", img: "/icons/cesar/rates-sales-pie.png", title: <>Profit-Share Distribution&nbsp;-&nbsp;&nbsp;Advertising, Sales &amp; Ticket Fees</>, rows: [["Profile - 1 Level away from Vendor", "5 %"], ["Profile - 2 Levels away from Vendor", "3 %"], ["Profile - 3 Levels away from Vendor", "2 %"], [<>onebig<span className="cw-red">HUB</span>.com</>, "90 %"]] },
  { icon: "megaphone", img: "/icons/cesar/rates-listings-megaphone.png", imgSize: 79, iconTop: 0, title: "Advertising", href: "/advertising/calculate", rows: [["Regular Listing", "$ Free"], ["Premier Listing, per view", $(RATES.premierPerView)], ["Premier Listing, per click", $(RATES.premierPerClick)], [<><Glyph name="barter" size={17} /> Barter for Premier Listing <i className="rt-sub">Subject to Approval</i></>, <b style={{ color: "#111" }}>$ TBD</b>]] },
  { icon: "idxProduct", img: "/icons/cesar/rates-sales-cube.png", title: "Sales", rows: [["Item Sales Fee", "3 %"], ["Free Events - Per Ticket Fee", "$ Free"], ["Paid Events - Per Ticket Fee", $(RATES.ticketFeePaid)], [<>Private-Label&nbsp; <i>Main Header</i></>, `$ ${RATES.privateLabel}`]] },
  { icon: "expo", imgSize: 116, iconTop: 0, title: <>onebig<span className="cw-red">HUB</span> Networking Expos</>, href: "/advertising/expos", rows: [["Ticket with RSVP", "$ Free"], ["Ticket at Door", "$ 10"], ["Exhibitor - 6 ft or 8 ft table with linen", "$ 250"], ["Exhibitor - round cocktail table w/linen", "$ 100"], ["Sponsor - Package Deal", <b style={{ color: "#111" }}>$ TBD</b>], [<><Glyph name="barter" size={17} /> Barter for Participation&nbsp; <i className="rt-sub" style={{ marginLeft: 0 }}>Subject to Approval</i></>, <b style={{ color: "#111" }}>$ TBD</b>]],
    note: <span style={{ display: "block", paddingLeft: 21.6, marginTop: -4 }}>Caterer, Beverage Provider (Spirits, Wine)<br />Entertainment, Location, Non-profits Organizations</span> },
  { icon: "dinner", iconTop: 0, title: <>onebig<span className="cw-red">HUB</span> Networking Dinners</>, href: "/advertising/dinners", rows: [["Ticket w/RSVP", "$ 25"], ["Ticket at Door", "$ 35"], ["Per Ticket Fee", $(RATES.ticketFeePaid)], [<>Restaurant Host&nbsp; <i>Share Revenue</i></>, <b style={{ color: "#111" }}>$ TBD</b>]] },
  { icon: "workshop", title: <>onebig<span className="cw-red">HUB</span> Workshops</>, href: "/advertising/workshops", rows: [["Ticket w/RSVP", "$ 10"], ["Ticket at Door", "$ 20"], ["Per Ticket Fee", $(RATES.ticketFeePaid)], [<>Presenter&nbsp; <i>Subject to Approval</i></>, "$ Free"]] },
];

export default function Rates() {
  const [v, setV] = useState({});
  const [msg, setMsg] = useState("");
  function submitBarter() {
    if (!v.seek?.length) return setMsg("Select what you're Seeking.");
    if (!hasData({ ...v, seek: [] })) return setMsg("Tell us what you're Offering to Provide.");
    const card = getProfile();
    const r = newRequest("barter", { events: [], data: { advertising: v }, card });
    setMsg(`Barter request ${r.id} submitted — subject to approval.${card.name ? "" : " Add your mini-card on EDIT My Profile so we can reach you."}`);
    setV({});
  }
  return (
    <AdPage title={<>Achieve&nbsp;&nbsp;<i className="pb-sub">Rates</i></>} icon="dollarCircle" typeIcon="dollarCircle">
      <div className="rt-head"><b>Title</b><b>Brief Descriptions</b><b>Rates <span className="cw-red">*</span></b></div>
      {CARDS.map((c, i) => (
        <section key={i} className="ad-box rt-card">
          <span className="rt-icon" style={{ paddingTop: c.iconTop ?? 6 }}>{c.img ? <img src={c.img} alt="" width={c.imgSize || 68} height={c.imgSize || 68} style={{ objectFit: "contain" }} /> : CARD_SVG[c.icon] || <Glyph name={c.icon} size={c.imgSize || 68} strokeWidth={1.3} />}</span>
          <div className="rt-body">
            <h3>{c.href ? <a href={c.href}>{c.title}</a> : c.title}</h3>
            <table className="rt-table"><tbody>{c.rows.map(([k, v], j) => <tr key={j}><td>{k}</td><td className="cw-red">{v}</td></tr>)}</tbody></table>
            {c.note && <p className="rt-note">{c.note}</p>}
          </div>
        </section>
      ))}
      <div className="rt-foot"><span className="cw-red">*</span> <b>Rates</b>&nbsp; <i>Subject to change without notice.&nbsp; Rates do not include credit card fees.</i></div>
      <div id="barter" className="rt-barter">
        <Bar icon="barter" title={BARTER_AD.title} defaultOpen={false}>
          <SectionForm s={BARTER_AD} v={v} onChange={(x) => { setV(x); setMsg(""); }} upload={false} picture />
          <button type="button" className="cw-submit pk-center" onClick={submitBarter}>Submit</button>
          {msg && <p className="nt-hint">{msg}</p>}
        </Bar>
      </div>
    </AdPage>
  );
}
