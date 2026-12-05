"use client";

// Dec 5 (Cesar's Figma, "Connect View Profiles" Individual 1–4 and BOG 1–2):
// the OFFERING, SEEKING and View My Network blocks of a profile page.
//
//   OFFERING   left:  My Referrals * (Individual / Business / Organization / Group
//                     Profiles, select one) · "Connect with me !" · Will Pay a
//                     Referral for · Listings (Select one)
//              right: the referrals list with "My Relationship" under each row, OR
//                     "My Custom Digest – <Listing>" with an Attendance Status box;
//                     ## - ## of ## · ADD Selections to My Shopping Cart
//   SEEKING    left:  Listings (Select one); right: Listing Selection + facts
//   View My Network  Filters 1–6 · View as Graph / Micro-Cards / Mini-Cards / Mini-Cards+
//                    · search · cards · Profile Details counts · graph
// Prototype: picks stay in this browser; lists use the sample profiles,
// events and listings.

import { useEffect, useMemo, useState } from "react";
import { SectionBar, PersonCard, PitchCard, NetworkGraph } from "./ConnectKit";
import { ListingTable } from "./ListingTable";
import { profileRow } from "./ConnectionsView";
import { Glyph } from "./Icons";
import { PagerRow } from "./PromoKit";
import { fmtDateRange, fmtTime } from "./EventVisuals";
import { ConnectWithMe } from "./SiteHero";
import { FIND_TYPES } from "./ListingTypeBox";
import { fetchEvents } from "../lib/events";
import { fetchListings, costLabel } from "../lib/listings";
import { addToCart } from "../lib/cart";

const REF_TYPES = [
  ["ind", "Individual Profiles", "/icons/fig/type-individual.png", (o) => o.kind?.startsWith("ind")],
  ["biz", "Business Profiles", "/icons/fig/type-biz.png", (o) => o.kind === "biz"],
  ["org", "Organization Profiles", "/icons/fig/type-org.png", (o) => o.kind === "org"],
  ["group", "Group Profiles", "/icons/fig/type-group.png", (o) => o.kind === "group"],
];
const RELS = ["Family, Colleague", "Friend, Colleague", "Colleague", "Connection"];
const ATTEND = [["none", "No Selection", "⊘"], ["yes", "Attending", "√"], ["high", "High Probability", ">"], ["low", "Low Probability", "~"],
  ["no", "Will not attend", "N"], ["job", "Job / Work", "J"], ["pd", <>Personal <i>Display</i></>, "P"], ["ph", <>Personal <i>Hide</i> <i className="vp-sub">Visible only to me</i></>, "P"], ["wait", "Waitlist / Pending", "W"]];
const PER = 4;

function TypeIcon({ t }) {
  return t.img ? <img src={t.img} alt="" width="18" height="18" /> : <Glyph name={t.icon} size={18} />;
}

// "Listings  Select one" box — Calendar (Default) and every Find listing type.
function ListingPicker({ value, onPick, open, onToggle }) {
  return (
    <div className="cw-box vp-pick">
      <button type="button" className="vp-pick-head" onClick={onToggle} aria-expanded={open}>
        <b>Listings</b> <i>Select one</i>
        <Glyph name={open ? "collapse" : "expand"} size={16} />
      </button>
      {open && FIND_TYPES.map((t) => (
        <label key={t.id} className={`pk-opt vp-pick-opt ${t.gap ? "vp-gap" : ""} ${value === t.id ? "on" : ""}`}>
          <input type="radio" checked={value === t.id} onChange={() => onPick(t.id)} />
          <TypeIcon t={t} /><span>{t.label}</span>{t.id === "Calendar" && <i>Default</i>}
        </label>
      ))}
    </div>
  );
}

function eventRow(e, selected, onToggle, mark) {
  const hub = /onebighub/i.test(e.hostedBy || "");
  return {
    id: e.id, href: `/event/${e.id}`, premier: !!e.premier, selected, onToggle,
    left: [mark ? <b key="m" className="vp-att">{mark}</b> : null, fmtDateRange(e.date, e.endDate), fmtTime(e.time)],
    title: e.title,
    lines: [`${e.city || ""}`, <>Hosted by <b>{hub ? <>onebig<span className="cw-red">HUB</span></> : e.hostedBy}</b></>, e.cost || "Free"],
  };
}

function listingRow(l, selected, onToggle) {
  return {
    id: l.id, href: `/listings/${l.id}`, premier: !!l.premier, selected, onToggle,
    title: <>{l.type} • {l.title}</>, lines: [l.tagline || l.description?.slice(0, 70), `${l.city || ""}`, costLabel(l)],
  };
}

function CartButton({ picked, kind, label, onDone }) {
  return (
    <button type="button" className="vp-cart" onClick={() => {
      picked.forEach((x) => addToCart({ kind, refId: x.id, title: x.title || x.name }));
      onDone(picked.length ? `${picked.length} added to My Shopping Cart` : "Select listings first");
    }}>ADD Selections to My Shopping Cart</button>
  );
}

// ---- OFFERING ----------------------------------------------------------------
export function OfferingBlock({ o, all, bog = false, say, edit = false }) {
  const [mode, setMode] = useState(bog ? "listings" : "ind");     // ind | biz | org | group | listings
  const [listing, setListing] = useState("Calendar");
  const [refOpen, setRefOpen] = useState(!bog);
  const [listOpen, setListOpen] = useState(bog);
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState({});
  const [attend, setAttend] = useState({});
  const [att, setAtt] = useState("none");
  const [events, setEvents] = useState([]);
  const [listings, setListings] = useState([]);
  const [q, setQ] = useState("");
  const [qSent, setQSent] = useState("");
  const [hideAll, setHideAll] = useState(true);
  const [viewers, setViewers] = useState([]);
  const [vq, setVq] = useState("");
  useEffect(() => { fetchEvents().then(setEvents); fetchListings().then(setListings); }, []);
  useEffect(() => { setPage(0); setSel({}); }, [mode, listing]);

  const refType = REF_TYPES.find((t) => t[0] === mode);
  const items = useMemo(() => {
    if (refType) return all.filter((x) => x.id !== o.id && refType[3](x) && (!edit || !qSent || `${x.name} ${x.business || ""}`.toLowerCase().includes(qSent.toLowerCase())));
    if (listing === "Calendar") return events;
    return listings.filter((l) => l.type === listing);
  }, [refType, all, o.id, listing, events, listings, edit, qSent]);
  const n = Math.max(1, Math.ceil(items.length / PER));
  const shown = items.slice(page * PER, page * PER + PER);
  const tog = (id) => setSel((s) => ({ ...s, [id]: !s[id] }));
  const lt = FIND_TYPES.find((t) => t.id === listing);

  return (
    <SectionBar title="OFFERING" n={edit ? 3 : undefined} hint={edit ? "Edit / Select / Submit one at a time" : undefined} className="vp-off-sec"
      right={edit ? <span className="ep-off-icons">
        <button type="button" aria-label="Add" data-tip="ADD New Listing" onClick={() => say(listing === "Calendar" ? "ADD New Listing — or at Find, EDIT My Calendar Event" : "ADD New Listing")}><Glyph name="plusBold" size={16} /></button>
        <button type="button" aria-label="Delete" data-tip="DELETE Selection(s)" onClick={() => { setSel({}); say("Selection(s) removed from My Offering (prototype)."); }}><Glyph name="delete" size={16} /></button>
      </span> : null}>
      <div className="vp-off">
        <div className="vp-off-left">
          <div className="cw-box vp-pick">
            <button type="button" className="vp-pick-head" onClick={() => setRefOpen((v) => !v)} aria-expanded={refOpen}>
              <Glyph name="idxIntro" size={16} /><b>My Referrals</b><b className="cw-red">*</b>
              <Glyph name={refOpen ? "collapse" : "expand"} size={16} />
            </button>
            {refOpen && (
              <>
                <i className="vp-hint">Select one at a time</i>
                {REF_TYPES.map(([k, label, img]) => (
                  <label key={k} className={`pk-opt vp-pick-opt ${mode === k ? "on" : ""}`}>
                    <input type="radio" checked={mode === k} onChange={() => { setMode(k); setListOpen(false); }} />
                    <img src={img} alt="" width="18" height="18" /><span>{label}</span>
                  </label>
                ))}
                <p className="vp-hint"><b className="cw-red">*</b> Please mention you were referred my me</p>
              </>
            )}
          </div>
          <div className="vp-cwm"><ConnectWithMe /></div>
          <div className="cw-box vp-willpay">
            <b><Glyph name="dollarCircle" size={14} /> Will Pay a Referral for</b>
            <p className="cw-red">{o.willPay || "Brief Description"}</p>
          </div>
          <ListingPicker value={mode === "listings" ? listing : null} open={listOpen}
            onToggle={() => setListOpen((v) => !v)}
            onPick={(id) => { setListing(id); setMode("listings"); setRefOpen(false); }} />
          {mode === "listings" && listing === "Calendar" && (
            <div className="cw-box vp-pick">
              <b>Attendance Status</b>
              {ATTEND.map(([k, label, mark]) => (
                <label key={k} className={`pk-opt vp-pick-opt ${att === k ? "on" : ""}`}>
                  <input type="radio" checked={att === k} onChange={() => {
                    setAtt(k);
                    const ids = Object.keys(sel).filter((id) => sel[id]);
                    if (ids.length) setAttend((a) => ({ ...a, ...Object.fromEntries(ids.map((id) => [id, mark])) }));
                  }} />
                  <b className="vp-att">{mark}</b><span>{label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="vp-off-right">
          {mode === "listings" && (
            <>
              <div className="cw-box vp-digest-head">
                <b>My Custom Digest - {lt?.label}</b> <i>Must have access to view</i>
              </div>
              <PagerRow i={page} n={n} onGo={(p) => setPage(Math.min(Math.max(0, p), n - 1))} word="" />
              <div className="vp-digest-bar"><TypeIcon t={lt || {}} /><b>My Custom Digest - {lt?.label}</b> <i>Select all that apply</i></div>
            </>
          )}
          {edit && refType && (
            <div className="cw-box vp-search">
              <b>SEARCH {refType[1].replace(" Profiles", "s")}</b>
              <div className="ep-search-row">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Submit Here" />
                <i className="ep-ex">ex. Submit Claus - Displays several results</i>
              </div>
              <button type="button" className="cw-submit pk-center" onClick={() => { setQSent(q); setPage(0); }}>Submit</button>
            </div>
          )}
          {edit && mode === "listings" && (
            <>
              <p className="ep-dev"><b className="cw-red">Developer Note:</b> Globally, the first selection is ALWAYS a NEW listing. A user can create a new {lt?.label.toLowerCase()} listing HERE OR at Find, EDIT My {lt?.label} Listings.</p>
              <div className="cw-box vp-search">
                <b>Allow Others to VIEW My Custom Digest - {lt?.label}</b>
                <label className={`pk-opt vp-pick-opt ${hideAll ? "on" : ""}`}><input type="checkbox" checked={hideAll} onChange={() => setHideAll((v) => !v)} /><span>Hide My {lt?.label} Digest to ALL</span><i>Default</i></label>
                <b>OR SEARCH Individuals</b>
                <input value={vq} onChange={(e) => setVq(e.target.value)} placeholder="Submit Here" />
                <button type="button" className="cw-submit pk-center" onClick={() => {
                  const hit = all.find((x) => x.kind?.startsWith("ind") && vq && x.name.toLowerCase().includes(vq.toLowerCase()));
                  if (hit && !viewers.includes(hit.id)) { setViewers([...viewers, hit.id]); setHideAll(false); }
                  setVq(""); say(hit ? `${hit.name} can view My Custom Digest` : "No one found — try another name");
                }}>Submit</button>
                {viewers.map((id) => { const x = all.find((y) => y.id === id); return x && (
                  <div key={id} className="ep-viewer"><PersonCard p={{ name: x.name, title: x.title, business: x.business, phone: x.phone, email: x.email, city: `${x.city}, ${x.state}` }} />
                    <button type="button" aria-label={`Remove ${x.name}`} onClick={() => setViewers(viewers.filter((v) => v !== id))}><Glyph name="delete" size={15} /></button></div>); })}
              </div>
            </>
          )}
          {shown.length === 0 && <p className="nt-hint">Nothing listed here yet.</p>}
          {refType && shown.map((x, i) => (
            <div key={x.id} className="vp-ref">
              <ListingTable rows={[profileRow(x, { selected: !!sel[x.id], onToggle: () => tog(x.id) })]} />
              {x.kind?.startsWith("ind") && <p className="vp-rel"><b>My Relationship</b> <i>{RELS[(page * PER + i) % RELS.length]}</i></p>}
            </div>
          ))}
          {mode === "listings" && (
            <ListingTable rows={shown.map((x) => listing === "Calendar"
              ? eventRow(x, !!sel[x.id], () => tog(x.id), attend[x.id])
              : listingRow(x, !!sel[x.id], () => tog(x.id)))} />
          )}
          {refType && <PagerRow i={page} n={n} onGo={(p) => setPage(Math.min(Math.max(0, p), n - 1))} word="" />}
          {mode === "listings" && <PagerRow i={page} n={n} onGo={(p) => setPage(Math.min(Math.max(0, p), n - 1))} />}
          {edit
            ? <button type="button" className="cw-submit pk-center" onClick={() => say(`${Object.values(sel).filter(Boolean).length} selection(s) saved to My Offering (prototype).`)}>Submit</button>
            : <CartButton picked={items.filter((x) => sel[x.id])} kind={mode === "listings" && listing === "Calendar" ? "events" : "notifications"} onDone={say} />}
        </div>
      </div>
    </SectionBar>
  );
}

// ---- SEEKING -----------------------------------------------------------------
export function SeekingBlock({ o, facts, say }) {
  const [listing, setListing] = useState("Calendar");
  const [open, setOpen] = useState(true);
  const [page, setPage] = useState(0);
  const seeking = o.seeking || [];
  const n = 1;
  return (
    <SectionBar title="SEEKING">
      <div className="vp-off">
        <div className="vp-off-left">
          <ListingPicker value={listing} open={open} onToggle={() => setOpen((v) => !v)} onPick={(id) => { setListing(id); setPage(0); }} />
        </div>
        <div className="vp-off-right">
          <div className="cw-box vp-seek">
            <b className="cw-red">Listing Selection</b>
            {o.willPayReferral === false
              ? <p className="vp-muted"><Glyph name="dollarCircle" size={14} /> Will Not Pay a Referral</p>
              : <p><Glyph name="dollarCircle" size={14} /> <b>Will Pay a Referral for</b> <span className="cw-red">{o.willPay || "Brief Description"}</span></p>}
            <p className="cw-red">{seeking.length ? seeking.join(", ") : "Selections / Text"}</p>
            {facts}
          </div>
          <PagerRow i={page} n={n} onGo={setPage} word="" />
          <button type="button" className="vp-cart" onClick={() => say("Prototype: seeking listings are added once they're posted.")}>ADD Selections to My Shopping Cart</button>
        </div>
      </div>
    </SectionBar>
  );
}

// ---- View My Network --------------------------------------------------------------
const NF = [
  ["1. My Follow-Up Status", "Private, Select one", [["All", true], "None", ["01 Cold", "Doubtful"], ["02 Mild", "Maybe"], ["03 Medium", "Sometime"], ["04 Warm", "Soon"], ["05 HOT !", "Very Soon"]]],
  ["2. Levels", "Select all that apply", [["All", true], "None", ["My Introductions", "Level 1"], ["My Connections", "Level 1"], ["My Connections", "Level 2"], ["My Connections", "Level 3"]]],
  ["3. Offering $ Referrals", "", [["All", true], "No", "Yes"]],
  ["4. My Relationships", "Select up to 3", ["Not Assigned", "~Individuals", ["All Individuals", true], "Referrals", "Connections", "Colleagues", "Friends", "Family", "~Other", "All Below", "Referrals", "Businesses", "Organizations", "Groups"]],
  ["5. Connection", "Select / Submit all that apply", [["All", true], "Today", "MM/DD/YY - MM/DD/YY", "Current Event / Location", "#Submit Here", "Current City", "#Submit Here"]],
  ["6. Introduced by", "", [["All", true], "Me", "#Submit Here"]],
];
const COUNTS = [["My Introductions", "Level 1 - Signed up directly with my QR Code OR on my profile"], ["My Connections", "Level 1"], ["My Connections", "Level 2"], ["My Connections", "Level 3"],
  ["Users Near Me", "Geo-locations must be enabled"], ["My Network", "Levels 1 - 3  My Introductions + My Connect"], [<>onebig<span className="cw-red">HUB</span></>, "All Levels"]];

function NetFilterBox({ title, hint, opts }) {
  const [on, setOn] = useState(0);
  return (
    <div className="cw-box vp-nf">
      <b>{title}</b>{hint && <i className="vp-hint">{hint}</i>}
      {opts.map((x, i) => {
        if (typeof x === "string" && x.startsWith("~")) return <b key={i} className="vp-nf-sub">{x.slice(1)}</b>;
        if (typeof x === "string" && x.startsWith("#")) return <input key={i} className="vp-nf-in" placeholder={x.slice(1)} />;
        const [label, extra] = Array.isArray(x) ? x : [x];
        return (
          <label key={i} className={`pk-opt vp-pick-opt ${on === i ? "on" : ""}`}>
            <input type="radio" checked={on === i} onChange={() => setOn(i)} />
            <span>{label === "05 HOT !" ? <>05 <b className="cw-hot">HOT !</b></> : label}</span>
            {extra === true ? <i>Default</i> : extra ? <i>{extra}</i> : null}
          </label>
        );
      })}
    </div>
  );
}

export function NetworkBlock({ o, all }) {
  const [view, setView] = useState("graph");     // graph | micro | mini | miniplus
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const people = all.filter((x) => x.id !== o.id && x.kind?.startsWith("ind"));
  const found = people.filter((x) => !q || `${x.name} ${x.business}`.toLowerCase().includes(q.toLowerCase()));
  const per = view === "micro" ? 6 : 4;
  const n = Math.max(1, Math.ceil(found.length / per));
  const shown = found.slice(page * per, page * per + per);
  const card = (x) => ({ name: x.name, title: x.title, business: x.business, phone: x.phone, email: x.email, city: `${x.city}, ${x.state}`, pitchTitle: x.pitchTitle, pitch: x.pitch });
  const VIEWS = [["graph", "Graph", true], ["micro", "Micro-Cards"], ["mini", "Mini-Cards"], ["miniplus", "Mini-Cards +"]];

  return (
    <SectionBar title="View My Network" icon="nodeGraph">
      <SectionBar title="Filters" defaultOpen={false}>
        <div className="vp-nf-grid">{NF.map(([t, h, opts]) => <NetFilterBox key={t} title={t} hint={h} opts={opts} />)}</div>
      </SectionBar>
      <div className="cw-bar vp-viewas">
        <b>View as</b>
        {VIEWS.map(([k, label, def], i) => (
          <label key={k} className={`vp-viewas-opt ${view === k ? "on" : ""}`}>
            {i === 1 && <b className="vp-list">List:</b>}
            <input type="radio" checked={view === k} onChange={() => { setView(k); setPage(0); }} />
            <span>{label}</span>{def && <i>Default</i>}
          </label>
        ))}
      </div>
      <div className="cw-two"><PersonCard p={card(o)} /><PitchCard p={card(o)} placeholder /></div>
      <div className="cw-box vp-search">
        <b>SEARCH{view !== "graph" ? " Individuals" : ""}</b> <i className="vp-hint">Submit one at a time</i>
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Submit Here" />
      </div>

      {view === "graph" && (
        <>
          <ListingTable rows={shown.map((x) => profileRow(x, { selected: false, onToggle: () => {} }))} />
          <PagerRow i={page} n={n} onGo={(p) => setPage(Math.min(Math.max(0, p), n - 1))} word="" />
          <NetworkGraph me={{ name: o.name }} people={people.slice(0, 12).map((x, i) => ({ ...x, level: [1, 1, 2, 2, 3, 3][i % 6] }))} />
        </>
      )}
      {view === "micro" && (
        <>
          <ListingTable rows={shown.map((x) => profileRow(x, { selected: false, onToggle: () => {} }))} />
          <PagerRow i={page} n={n} onGo={(p) => setPage(Math.min(Math.max(0, p), n - 1))} word="" />
        </>
      )}
      {(view === "mini" || view === "miniplus") && (
        <>
          {shown.map((x) => (
            <div key={x.id} className={view === "miniplus" ? "cw-two" : "vp-mini"}>
              <PersonCard p={card(x)} />
              {view === "miniplus" && <PitchCard p={card(x)} placeholder />}
            </div>
          ))}
          <PagerRow i={page} n={n} onGo={(p) => setPage(Math.min(Math.max(0, p), n - 1))} word="" />
        </>
      )}

      <div className="cw-box">
        <b>Profile Details</b> <i className="vp-hint">Click on a node to view</i>
        <table className="vp-net"><tbody>
          {COUNTS.map(([a, b], i) => <tr key={i}><td className="cw-red">xxx,xxx</td><td><b>{a}</b></td><td><i>{b}</i></td></tr>)}
        </tbody></table>
        <p className="nt-hint">Counts fill in once there&rsquo;s a shared database with real users.</p>
      </div>
    </SectionBar>
  );
}
