"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import PageTemplate from "./PageTemplate";
import OrgFilterPanel from "./OrgFilterPanel";
import { NextStep } from "./Steps";
import { ResultsHead, ListingTable, Pager, shortYmd } from "./ListingTable";
import { cityCode } from "../lib/cityCodes";
import SendToMasoud from "./SendToMasoud";
import OrgStatusPicker from "./OrgStatusPicker";
import { Glyph } from "./Icons";
import {
  EMPTY_ORG_FILTERS, orgMatches, fetchOrgs, localOrgs, readMembership, writeMembership, fmtMembers, fmtDues,
} from "../lib/organizations";

// Oct 30 (Cesar's Figma Rev 261030): Connections and My Connections Digest are
// TWO pages that share one layout.
//   /connect         browse everyone, tick rows, "ADD Selection(s) to My Connections Digest"
//   /connect/digest  your digest: Sets, My Membership Status (thin gray column on the right),
//                        "ADD New Listing / EDIT / DELETE Selection(s) from My Connections Digest"

const SEL_KEY = "mc_org_selection_v1";
const DIGEST_KEY = "mc_conn_digest_v1";       // ids added to My Connections Digest (absent = demo: show all)
const SETS_KEY = "mc_conn_filter_sets_v1";    // { A: filters, B: filters, C: filters }
const PAGE_SIZE = 8;

const fmtOrg = (o) =>
  `${o.name}${o.premier ? " (PREMIER)" : ""}\n   ${o.tagline}\n   ${(o.formats || []).join(" / ")} · ${(o.categories || []).join(", ")} · ${o.industry}\n   ${o.city}, ${o.state || "CA"} (${o.region}) · ${fmtMembers(o.members)} · ${fmtDues(o.dues)}`;

// Nov 19 (Cesar's Figma, Connect Profiles): one row format per profile type —
//   Individual • Name, Title / Tagline · Business / Organization / Group / City, State
//   Business • Name / Tagline / (premier) xxx Employees / City, State
//   Organization | Group • Name / Tagline / (premier) Members • $ Annual Dues / City, State
// with the type icon top-right and "Posted MM/DD/YY" bottom-right.
const KIND = {
  indPersonal: ["Individual", "person"], indProfessional: ["Individual", "person"],
  indPolitical: ["Individual", "person"], indRomantic: ["Individual", "person"],
  biz: ["Business", "typeBiz"], org: ["Organization", "typeOrg"], group: ["Group", "typeGroup"],
};
const mmddyy = (d) => { const [y, m, dd] = String(d || "").split("-"); return y ? `${m}/${dd}/${y.slice(2)}` : ""; };
export function profileRow(o, extra = {}) {
  const [label, icon] = KIND[o.kind || "org"] || KIND.org;
  const ind = label === "Individual";
  const where = `${o.city || ""}${o.state ? `, ${o.state}` : ""}`;
  const t = o.premier ? <i key="t">{o.tagline}</i> : o.tagline;
  const lines = ind
    // Nov 24 (Cesar, Connect Profiles 10:18 AM): "Business / Organization / Group • Tagline" (tagline italic)
    ? [<>{o.business}{o.business && o.tagline ? " • " : null}{o.tagline ? <i>{o.tagline}</i> : null}</>, where]
    : label === "Business"
      ? [t, o.premier && o.employees ? `${Number(o.employees).toLocaleString()} Employees` : null, where]
      : [t, o.premier ? `${fmtMembers(o.members)} • ${fmtDues(o.dues)}` : null, where];
  return {
    id: o.id, href: `/connect/${o.id}`, left: null, premier: o.premier, alwaysImg: true,
    title: <>{label} • {o.name}{ind && o.title ? `, ${o.title}` : ""}</>,
    lines, posted: `Posted ${mmddyy(o.posted)}`,
    // Nov 25 (Cesar): Individual mini-card icon made smaller
    // Nov 26 (Cesar, mini-card board): square avatar at the left of the row on a few sample rows
    avatarNode: o.showAvatar ? <span className="cw-row-symbol" aria-hidden="true"><Glyph name={icon} size={36} /></span> : null,
    imageNode: <Glyph name={icon} size={ind ? 18 : 24} />,
    ...extra,
  };
}

const readJson = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch { return d; } };
const writeJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

function Inner({ digest }) {
  const [qRaw, setQRaw] = useState("");
  const q = qRaw.trim().toLowerCase();
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState(EMPTY_ORG_FILTERS);
  const [selected, setSelected] = useState({});
  const [digestIds, setDigestIds] = useState(null);
  const [sets, setSets] = useState({});
  const [setName, setSetName] = useState("none");
  const [membership, setMembership] = useState({});
  const [showFilters, setShowFilters] = useState(true);
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(false);
  const today = useMemo(() => new Date(), []);
  const ctx = useMemo(() => ({ today, membership, q }), [today, membership, q]);

  useEffect(() => {
    fetchOrgs().then(setItems);
    // Nov 7 Figma: Individual / Biz / Org / Group Profiles boxes link here with ?type=
    try {
      const sp = new URLSearchParams(window.location.search);
      const t = sp.get("type");
      const TYPE_IDS = { individual: ["indPersonal", "indProfessional"], business: ["biz"], biz: ["biz"], org: ["org"], group: ["group"] };
      if (t) setFilters((f) => ({ ...f, ctype: TYPE_IDS[t] || [t] }));
      // Nov 9 Figma: the Connections tile opens the table with no sub-box picked;
      // "VIEW Profiles" (?view=profiles) highlights itself + the 4 profile boxes.
      setViewing(!!(t || sp.get("view")));
    } catch {}
    setMembership(readMembership());
    setSelected(readJson(SEL_KEY, {}));
    setDigestIds(readJson(DIGEST_KEY, null));
    setSets(readJson(SETS_KEY, {}));
  }, []);
  useEffect(() => { setPage(1); }, [filters, q]);

  const pool = useMemo(
    () => (digest && digestIds ? items.filter((o) => digestIds.includes(o.id)) : items),
    [items, digest, digestIds]
  );
  const visible = useMemo(() => {
    const list = pool.filter((o) => orgMatches(o, filters, ctx));
    // Premier first, then newest posted / revised.
    // Nov 19 (Cesar): sample profiles always on top, then Premier, then newest.
    return list.sort((a, b) => (!!b.sample - !!a.sample) || (!!b.premier - !!a.premier) || String(b.posted).localeCompare(String(a.posted)));
  }, [pool, filters, ctx]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = visible.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const firstSel = items.find((o) => selected[o.id]);
  const selIds = items.filter((o) => selected[o.id]).map((o) => o.id);

  function toggle(id) {
    const next = { ...selected, [id]: !selected[id] };
    setSelected(next);
    writeJson(SEL_KEY, next);
  }
  const setStatus = (id, s) => setMembership({ ...writeMembership(id, s) });
  const scrollToResults = () => document.getElementById("results")?.scrollIntoView({ block: "start", behavior: "smooth" });

  // Filter Sets A / B / C — "Save Filter Set" stores the current filters.
  function pickSet(name) {
    setSetName(name);
    if (name === "none") setFilters(EMPTY_ORG_FILTERS);
    else if (sets[name]) setFilters({ ...EMPTY_ORG_FILTERS, ...sets[name] });
  }
  function clearSet(name) {
    const next = { ...sets }; delete next[name];
    setSets(next); writeJson(SETS_KEY, next);
    if (setName === name) { setSetName("none"); setFilters(EMPTY_ORG_FILTERS); }
  }
  function saveSet() {
    if (setName === "none") return;
    const next = { ...sets, [setName]: filters };
    setSets(next);
    writeJson(SETS_KEY, next);
  }

  function addToDigest() {
    const base = digestIds || [];
    writeJson(DIGEST_KEY, [...new Set([...base, ...selIds])]);
    window.location.href = "/connect/digest";
  }
  function deleteFromDigest() {
    const base = digestIds || items.map((o) => o.id);
    const next = base.filter((id) => !selected[id]);
    setDigestIds(next); writeJson(DIGEST_KEY, next);
    setSelected({}); writeJson(SEL_KEY, {});
  }

  const nextOptions = digest
    ? [
        { id: "details", icon: "eyeView", label: "View Selection(s)", href: firstSel ? `/connect/${firstSel.id}` : "/connect/digest", def: true },
        { id: "add", icon: "addNew", label: "ADD New Listing", href: "/connect/submit" },
        { id: "edit", icon: "editMode", label: "EDIT Selection(s)", href: firstSel ? `/connect/submit?id=${firstSel.id}` : "/connect/submit" },
        { id: "del", icon: "delete", label: "DELETE Selection(s) from My Connect Digest", onClick: deleteFromDigest },
      ]
    : [
        { id: "details", icon: "eyeView", label: "View Selection(s)", href: firstSel ? `/connect/${firstSel.id}` : "/connect", def: true },
        { id: "digest", icon: "plusBold", label: "ADD Selection(s) to My Connect Digest", onClick: addToDigest },
        { id: "signup", icon: "login", label: "Sign Up / Log In to ADD Listings to My Connect Digest", href: "/registration" },
      ];

  return (
    <>
      <PageTemplate
        section="connections"
        title={digest ? <>Connect&nbsp;&nbsp;<i className="pb-sub">My Digest</i></> : <>Connect&nbsp;&nbsp;<i className="pb-sub">Profiles</i></>}
        typeIcon={digest ? "connections" : undefined}
        legend={false}
        activeAction={digest ? "digest" : viewing ? "details" : null}
      />

      {/* Dec 5 (Cesar, Connect Profiles): step bar + "OR" replace the "Get Connected!" box */}
      <div className="page conn-step-wrap">
        <div className="conn-stepbar">
          <span className="step-badge" aria-hidden="true">{digest ? 3 : 2}</span>
          <b>{digest ? <>Connect&nbsp;&nbsp;My Digest</> : "Connect"}</b>
          <em>Select all that apply</em>
          <button type="button" className="conn-stepbar-right" onClick={() => { setShowFilters(true); document.querySelector(".filter-panel")?.scrollIntoView({ block: "start", behavior: "smooth" }); }}>Display Filters</button>
        </div>
        <div className="conn-or">OR</div>
      </div>

      <div className={`page browse-page ${showFilters ? "" : "filters-hidden"}`}>
        <div className="layout-with-sidebar">
          {showFilters && (
            <OrgFilterPanel items={pool} filters={filters} setFilters={setFilters} ctx={ctx} digest={digest}
              setName={setName} onPickSet={pickSet} onSaveSet={saveSet} onClearSet={clearSet} sets={sets}
              onHide={() => setShowFilters(false)} onDisplay={scrollToResults} />
          )}

          <div className="timeline-col" id="results">
            <ResultsHead step={digest ? 3 : 2} title={digest ? "My Connect Digest" : "Connect"} q={qRaw} setQ={setQRaw}
              showFilters={showFilters} onShowFilters={() => setShowFilters(true)} />

            <SendToMasoud load={localOrgs} noun="organizations" format={fmtOrg} subject="onebigHUB - my organizations" />

            {pageItems.length === 0 && (
              <div className="empty-state">
                {digest && digestIds && digestIds.length === 0
                  ? <>Your digest is empty. <a href="/connect">Browse Connections</a> and ADD Selection(s).</>
                  : <>Nothing matches yet.{" "}
                    <button type="button" className="clear-filters-link" onClick={() => setFilters(EMPTY_ORG_FILTERS)}>Clear filters</button></>}
              </div>
            )}

            <ListingTable rows={pageItems.map((o) => profileRow(o, {
              selected: !!selected[o.id],
              onToggle: () => toggle(o.id),
              // Dec 5 (Cesar): no Status column on the Digest rows
            }))} />

            <Pager page={safePage} totalPages={totalPages} onGo={(p) => setPage(Math.min(Math.max(1, p), totalPages))} />

            <NextStep step={4} options={nextOptions} />
          </div>
        </div>
      </div>
    </>
  );
}

export default function ConnectionsView({ digest = false }) {
  return <Suspense fallback={null}><Inner digest={digest} /></Suspense>;
}
