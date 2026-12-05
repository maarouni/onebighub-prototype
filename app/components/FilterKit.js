"use client";
import { RegionMap } from "./RegionMaps";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Glyph } from "./Icons";
import CollapseArrow from "./CollapseArrow";
import { CountyMap, CaliforniaMap } from "./Explore";

// One filter sidebar for every section (Oct 15 review — Cesar: "hardcode the
// structure so every page is consistent"). One Big Calendar, Discount / Gift
// Certificates, Organizations and Employment all build their filters from
// these pieces, so a style change here shows up on every page at once.
//
//   Filters [Hide]                      yellow bar
//   (1) Select all that apply   [X]     yellow pill, X clears everything
//   ┌ Box title  hint            (^) ┐  white box, big arrow in a circle
//   │ • All  Default                  │  small dot radios, no check marks
//   └─────────────────────────────────┘
//   (2) Submit  Display Results          yellow pill

// Hide Filters (Figma Rev 261108): any filter page can hide its filter column;
// the results bar then shows "Display Filters". Shared by FilterShell and
// ResultsHead through a tiny store; pages with their own state (One Big
// Calendar) pass onHide / onShowFilters instead.
const hideSubs = new Set();
let filtersHidden = false;
export function setFiltersHidden(v) {
  filtersHidden = v;
  if (typeof document !== "undefined") document.body.classList.toggle("filters-off", v);
  hideSubs.forEach((f) => f());
}
export function useFiltersHidden() {
  return useSyncExternalStore((cb) => { hideSubs.add(cb); return () => hideSubs.delete(cb); }, () => filtersHidden, () => false);
}

export function FilterShell({ onHide, onClear, onDisplay, footer, children, compact, stepOnBar, pillText = "Select all that apply" }) {
  useEffect(() => () => setFiltersHidden(false), []);
  onHide = onHide || (() => setFiltersHidden(true));
  return (
    <aside className="sidebar filter-panel fp-v2">
      {/* Nov 19 (Cesar's Find Figma): "(1) Filters ✕ … Hide" in one bar */}
      {compact ? (
        <div className="fp-bar fp-bar-compact">
          <span className="step-badge" aria-hidden="true">1</span>
          <span className="fp-title"><b>Filters</b></span>
          <button type="button" className="fp-clear-x" data-tip="Clear All" aria-label="Clear all filters" onClick={onClear}>
            <svg width="21" height="21" viewBox="0 0 30 30" aria-hidden="true" fill="none" stroke="#111" strokeWidth="1.6" strokeLinejoin="round">
              <path d="M6 9.2 9.2 6 15 11.8 20.8 6 24 9.2 18.2 15 24 20.8 20.8 24 15 18.2 9.2 24 6 20.8 11.8 15Z" />
            </svg>
          </button>
          {onHide && <button type="button" className="fp-hide" data-tip="Hide filters" onClick={onHide}>Hide</button>}
        </div>
      ) : (
      <div className="fp-bar">
        {/* Dec 5 (Cesar, Connect Profiles): "(1) Filters … Hide"; the pill below loses its number */}
        {stepOnBar && <span className="step-badge" aria-hidden="true">1</span>}
        <span className="fp-title"><b>Filters</b></span>
        {onHide && <button type="button" className="fp-hide" data-tip="Hide filters" onClick={onHide}>Hide</button>}
      </div>
      )}
      {!compact && <div className="fp-step-pill">
        {!stepOnBar && <span className="step-badge" aria-hidden="true">1</span>}
        <em>{pillText}</em>
        <button type="button" className="fp-clear-x" data-tip="Clear All" aria-label="Clear all filters" onClick={onClear}>
          <svg width="25" height="25" viewBox="0 0 30 30" aria-hidden="true" fill="none" stroke="#111" strokeWidth="1.6" strokeLinejoin="round">
            <path d="M6 9.2 9.2 6 15 11.8 20.8 6 24 9.2 18.2 15 24 20.8 20.8 24 15 18.2 9.2 24 6 20.8 11.8 15Z" />
          </svg>
        </button>
      </div>}
      {children}
      {/* Nov 9 (Cesar): "2 Submit Display Results" removed — results update as
          soon as a filter is picked. Digest pages put "2 Save Filter Set" here. */}
      {footer}
    </aside>
  );
}

export function Box({ title, title2, hint, icon, defaultOpen = true, disabled, note, className = "", children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`fp-box ${disabled ? "fp-disabled" : ""} ${className}`}>
      <div className="fp-box-head">
        <span className="fp-box-title">
          <b>{icon}{title}</b>
          {!title2 && hint && <em>{hint}</em>}
        </span>
        {title && <CollapseArrow open={open} onClick={() => setOpen((o) => !o)} label={typeof title === "string" ? title : "section"} />}
      </div>
      {title2 && <div className="fp-box-title2"><b>{title2}</b>{hint && <em> {hint}</em>}</div>}
      {open && (
        <div className="fp-box-body">
          {note && <div className="fp-note">{note}</div>}
          {children}
        </div>
      )}
    </section>
  );
}

// Nov 20 (Cesar's Figma): yellow "<Type> / Select all that apply" header
// that groups the collapsed sub-section boxes below it.
export function GroupHead({ title, open, onToggle }) {
  return (
    <section className="fp-box fp-grouphead">
      <div className="fp-box-head">
        <span className="fp-box-title"><b>{title}</b><em>Select all that apply</em></span>
        <CollapseArrow open={open} onClick={onToggle} label={title} />
      </div>
    </section>
  );
}

// Sub-heading inside a combined box (Figma Nov 9: "Seeking Employment" box
// also holds Employment Level and Minimum Compensation).
export function Sub({ title, hint, children }) {
  return (
    <div className="fp-sub">
      <div className="fp-sub-title"><b>{title}</b>{hint && <em> {hint}</em>}</div>
      {children}
    </div>
  );
}

export function Option({ type = "checkbox", name, checked, onChange, label, def, count, disabled }) {
  const empty = count === 0 && !checked;
  return (
    <label className={`fp-option ${empty ? "fp-empty" : ""} ${checked ? "fp-checked" : ""}`}>
      <input type={type} name={name} checked={checked} onChange={onChange} disabled={disabled} />
      <span className="fp-label">{label}{def && <em> Default</em>}</span>
    </label>
  );
}

const optId = (o) => (typeof o === "string" ? o : o.id);
const optLabel = (o) => (typeof o === "string" ? o : o.icon ? <><b className="org-status-icon">{o.icon}</b> {o.label}</> : o.label);

// "All (Default)" + one option per value, for a multi-select field.
export function CheckList({ field, options, filters, setFilters, count, all = true, allLabel = "All" }) {
  const cur = filters[field] || [];
  const toggle = (v) => setFilters((f) => ({ ...f, [field]: f[field].includes(v) ? f[field].filter((x) => x !== v) : [...f[field], v] }));
  return (
    <>
      {all && (
        <Option type="radio" name={`all-${field}`} checked={!cur.length} onChange={() => setFilters((f) => ({ ...f, [field]: [] }))} label={allLabel} def />
      )}
      {options.map((o) => (
        <Option key={optId(o)} checked={cur.includes(optId(o))} onChange={() => toggle(optId(o))} label={optLabel(o)} def={!!o?.def} count={count ? count(field, optId(o)) : undefined} />
      ))}
    </>
  );
}

// "Both Default / No / Yes" style box (Cesar, Nov 17 — global filter boxes).
// Stored as an array so the matching code is unchanged: [] = Both.
export function BothBox({ title, icon, field, options, filters, setFilters, count }) {
  const cur = filters[field] || [];
  const both = cur.length !== 1;
  return (
    <Box title={title} icon={icon}>
      <Option type="radio" name={`both-${field}`} checked={both} onChange={() => setFilters((f) => ({ ...f, [field]: [] }))} label="Both" def />
      {options.map((o) => (
        <Option key={optId(o)} type="radio" name={`both-${field}`} checked={!both && cur[0] === optId(o)}
          onChange={() => setFilters((f) => ({ ...f, [field]: [optId(o)] }))} label={optLabel(o)} count={count ? count(field, optId(o)) : undefined} />
      ))}
    </Box>
  );
}
// Nov 19 (Cesar): "Ad Types" — o Both Default · o Regular Free · o Premier;
// sits at the bottom of the open boxes (just above Categories / Industries / Regions).
export const AD_TYPE_BOTH = [{ id: "regular", label: <>Regular&nbsp;&nbsp;<i>Free</i></> }, { id: "premier", label: "Premier" }];
export function AdTypesBox({ field = "adtype", title = "Ad Types", ...kit }) {
  return <BothBox title={title} field={field} options={AD_TYPE_BOTH} {...kit} />;
}
export const RefIcon = () => <Glyph name="referral" size={17} className="ref-ico" />;

// Single-choice date box ("All Default", Today, … MM/DD/YY - MM/DD/YY).
// Default end of a custom range: two weeks from today.
function twoWeeksAhead() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function DateBox({ title = "Dates", field, fromKey, toKey, options, filters, setFilters, count }) {
  return (
    <Box title={title} hint="Select one">
      {options.map((o) => (
        <Option key={o.id} type="radio" name={`date-${field}`} checked={filters[field] === o.id}
          onChange={() => setFilters((f) => ({ ...f, [field]: o.id, ...(o.id === "custom" && !f[toKey] ? { [toKey]: twoWeeksAhead() } : {}) }))} label={o.label} def={o.def ?? o.id === "all"}
          count={o.id === "custom" || !count ? undefined : count(field, o.id)} />
      ))}
      {filters[field] === "custom" && (
        <div className="fp-range">
          <input type="date" aria-label="From date" value={filters[fromKey]} onChange={(e) => setFilters((f) => ({ ...f, [fromKey]: e.target.value }))} />
          <span>–</span>
          <input type="date" aria-label="To date" value={filters[toKey] || twoWeeksAhead()} min={filters[fromKey] || undefined} onChange={(e) => setFilters((f) => ({ ...f, [toKey]: e.target.value }))} />
        </div>
      )}
    </Box>
  );
}

// Grouped options (Categories) inside one box.
export function GroupedBox({ title, field, groups, filters, setFilters, count }) {
  const cur = filters[field] || [];
  return (
    <Box title={title} defaultOpen={cur.length > 0}>
      <Option type="radio" name={`all-${field}`} checked={!cur.length} onChange={() => setFilters((f) => ({ ...f, [field]: [] }))} label="All" def />
      {groups.map((g) => (
        <div key={g.group} className="fp-cat-group">
          <div className="fp-cat-title">{g.group}</div>
          <CheckList field={field} options={g.options} filters={filters} setFilters={setFilters} count={count} all={false} />
        </div>
      ))}
    </Box>
  );
}

// "Add Selections to My ___ Digest — Select one: Manually / Automatically".
export function DigestBox({ digest }) {
  const [mode, setMode] = useState("manual");
  const name = `digest-${digest}`;
  return (
    <Box title="Add Selections to" title2={digest} hint="Select one" icon={<Glyph name="select" size={14} />}>
      <Option type="radio" name={name} checked={mode === "manual"} onChange={() => setMode("manual")} label="Manually" def />
      <Option type="radio" name={name} checked={mode === "auto"} onChange={() => setMode("auto")} label="Automatically" />
      <p className="fp-aside">Saves time and is a useful reminder to see updates (My Notification Digest)</p>
    </Box>
  );
}

// The four Regions boxes. The Bay Area and California maps live inside their
// boxes (not at the top of the page); a picked county turns gold.
export function RegionBoxes({ field, groups, filters, setFilters, count, disabled, note }) {
  // Nov 21 (Cesar, "Regions Filters"): International → USA → California →
  // CA Bay Area, each with its default and a color map.
  const cur = filters[field] || [];
  const clear = (opts) => setFilters((f) => ({ ...f, [field]: (f[field] || []).filter((r) => !opts.includes(r)) }));
  const noneOf = (opts) => !opts.some((o) => cur.includes(o));
  const byKey = Object.fromEntries(groups.map((g) => [g.key, g]));
  const map = (g) => {
    if (g.key === "intl") return <RegionMap kind="world" field={field} filters={filters} setFilters={setFilters} defaultRegion="North America" />;
    if (g.key === "usa") return <RegionMap kind="usa" field={field} filters={filters} setFilters={setFilters} defaultRegion="Southwest" />;
    if (g.key === "ca") return <CaliforniaMap compact field={field} filters={filters} setFilters={setFilters} />;
    if (g.key === "bay") return <CountyMap compact field={field} filters={filters} setFilters={setFilters} />;
    return null;
  };
  return (
    <>
      {["intl", "usa", "ca", "bay"].map((k) => byKey[k]).filter(Boolean).map((g, i) => (
        <Box key={g.key} title={g.group} defaultOpen={!noneOf(g.options)} disabled={disabled} note={i === 0 ? note : undefined}>
          <Option type="radio" name={`${field}-${g.key}-def`} checked={noneOf(g.options)} onChange={() => clear(g.options)} label={g.allLabel || "All"} def />
          {map(g)}
          <CheckList field={field} options={g.options} filters={filters} setFilters={setFilters} count={count} all={false} />
        </Box>
      ))}
    </>
  );
}
