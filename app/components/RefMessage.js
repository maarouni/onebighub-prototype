"use client";

import { useEffect, useState } from "react";
import { ReferralShell, ReferralPicker, ConnectorNote, Parties, useReferralPicker } from "./ReferralShell";
import { INTRO_TEMPLATE, REMINDER_TEMPLATE, REMINDER_DAYS, logEvent } from "../lib/referrals";

// 2a Send Message / 2b Send Auto-Reminder Message(s) (Figma, Cesar Nov 29).
// With no referral selected the page still shows the Figma form, placeholders and sample people.
// Send opens your email / text app; it's logged on Submit Referral Status.
const fmt = (d) => d.toLocaleString("en-US", { month: "2-digit", day: "2-digit", year: "numeric", hour: "numeric", minute: "2-digit" });

// Figma wording (Send Introduction Message / Send Reminder Message(s)), shown before a referral is picked.
const FIGMA_INTRO =
  `Got Business? I would like to introduce you to each other.\n\n` +
  `I believe you could possibly collaborate and/or do business together.\n` +
  `I am using the onebigHUB.com 3-Way Introductions Feature to automatically track our messages and referral status.\n` +
  `Please click on the link below to view the online profiles, evaluations, and other details of this potential connection.\n\n` +
  `onebigHUB.com/UserName/Introduction/YYMMDD/###\n\n` +
  `Please contact me if you have any questions.\nThank you for your consideration,`;
const FIGMA_REMINDER = FIGMA_INTRO.replace("Please contact me",
  "Note: I sent you a message several days ago.\nThe system sends reminder emails after 5, 10 and 20 days, respectively.\n\nPlease contact me");

// Figma sample people (Angel Claus = Connector A, Holly Claus = B, Jack Frost = C).
const FIGMA_PEOPLE = {
  a: { name: "Angel Claus", title: "President", business: "NorthPoleTech.com", phone: "1-976-GOT-TECH", email: "Angel.Claus@NorthPoleTech.com", city: "Xmasville, North Pole, Earth" },
  b: { name: "Mrs Holly Claus", title: "Da Boss", business: "SugarMama.com", phone: "1 800 GET-BAKD", email: "MrsClaus@SugarMama.com", city: "Xmasville, North Pole, Earth" },
  c: { name: "Jack Frost", title: "Owner", business: "Jack Frost Heating & Cooling", phone: "1-800-TOO-COOL", email: "jack@jackfrost.com", city: "Xmasville, North Pole, Earth" },
};

export default function MessageStep({ kind }) {
  const reminder = kind === "reminder";
  const { list, id, setId, current, refresh } = useReferralPicker();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState(reminder ? FIGMA_REMINDER : FIGMA_INTRO);
  const [via, setVia] = useState("both");
  const [flash, setFlash] = useState("");
  useEffect(() => { if (current) setBody((reminder ? REMINDER_TEMPLATE : INTRO_TEMPLATE)(current)); }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const log = current?.log || [];
  const intro = log.find((e) => e.kind === "intro");
  const sentReminders = log.filter((e) => e.kind === "reminder");
  const emails = current ? [current.b?.email, current.c?.email].filter(Boolean) : [];
  const phones = current ? [current.b?.phone, current.c?.phone].filter(Boolean) : [];

  function send() {
    if (!current) return;
    const s = reminder ? `Reminder: ${subject || "Referral Introduction"}` : (subject || "Referral Introduction");
    if (via !== "text") window.location.href = `mailto:${emails.join(",")}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(body)}`;
    else window.location.href = `sms:${phones.join(",")}?&body=${encodeURIComponent(body)}`;
    logEvent(current, { kind, item: reminder ? "Auto-Reminder Msg" : "01. Sent Intro Message", by: "A", to: "B, C", type: via === "text" ? "Txt" : "Em" });
    refresh();
    setFlash(reminder ? "Reminder logged on Submit Referral Status." : "Logged on Submit Referral Status as 01. Sent Intro Message.");
  }

  const due = intro ? REMINDER_DAYS.map((d, i) => {
    const t = new Date(intro.atIso || current.created); t.setDate(t.getDate() + d);
    return { d, at: t, sent: sentReminders[i] };
  }) : [];

  const people = current || FIGMA_PEOPLE;

  return (
    <ReferralShell>
      {list.length > 0 && <ReferralPicker list={list} id={id} setId={setId} />}
      <div className="cw-bar"><span className="step-badge">{reminder ? "2b" : "2a"}</span>
        <b>{reminder ? "Send Auto-Reminder Message(s)" : "Send Message"}</b>
        <em>{reminder ? "from Connector (A)" : "Connector (A) Introduces Participants (B, C) to Each Other"}</em></div>
      <p className="ref-sub"><i>Edit / Select / Submit all that apply</i></p>
      {reminder && current && (
        <div className="cw-box">
          <b>Reminder schedule</b> <i>after 5, 10 and 20 days</i>
          {!intro ? <span className="cw-muted">Send the introduction first (step 2a).</span>
            : due.map((r) => <span key={r.d}>{r.d} days — {r.sent ? <>sent {r.sent.at}</> : <>due {fmt(r.at)}</>}</span>)}
        </div>
      )}
      <div className="ref-head">
        <div className="cw-box">
          <span className="cw-red">{current ? fmt(new Date()) : "MM/DD/YYYY xx:xx am"}</span>
          <span><b>From:</b> <span className="cw-red">{current ? (current.a?.name || "Connector (A)") : "Name of Connector (A)"}</span></span>
          <span><b>To:</b> <span className="cw-red">{current ? `${current.b?.name || "Vendor (B)"}, ${current.c?.name || "Potential Client (C)"}` : "Name of Vendor (B), Name of Potential Client (C)"}</span></span>
          <label className="ref-subj"><b>Subject:</b> <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Submit Here ex. Referral Introduction" /></label>
        </div>
        <div className="cw-box">
          <span><b>Contact by</b> <i>Select one</i></span>
          {[["both", "Both", true], ["email", "Email"], ["text", "Text"]].map(([v, l, def]) => (
            <label key={v} className="fp-option ct-opt"><input type="radio" name="ref-via" checked={via === v} onChange={() => setVia(v)} /> <span className="fp-label">{l}{def && <i> Default</i>}</span></label>
          ))}
        </div>
      </div>
      <div className="cw-box"><textarea rows={14} value={body} onChange={(e) => setBody(e.target.value)} /></div>
      <ConnectorNote />
      {current && (via !== "text" && !emails.length) && <p className="nt-hint">No email on file for B or C — add it in your email app.</p>}
      <div className="em-center"><button type="button" className="cw-submit" onClick={send} disabled={!current || (reminder && !intro)}>Submit</button></div>
      {flash && <div className="fp-flash fp-flash-block">{flash}</div>}
      <Parties r={people} />
      {/* Figma: "OR" option to add a new participant (not yet in the system) */}
      <p className="cw-red" style={{ textAlign: "center", fontWeight: 700, margin: "10px 0" }}>------------------------- OR -------------------------</p>
      <div className="cw-box" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <b className="cw-red">Name, Title</b><br />
          <b className="cw-red">Business / Organization / Group</b><br />
          <span className="cw-red">(xxx) xxx-xxxx</span><br />
          <span className="cw-blue">Email</span><br />
          City, State
        </div>
        <div>
          <b className="cw-red">Elevator Pitch Title</b><br />
          <span className="cw-red">Text</span>
        </div>
      </div>
      <div className="cw-box"><b>My Relationship</b> <i>None</i> <span className="cw-muted">Referral Brief Description If applicable</span></div>
      {current && <p className="proto-note">Prototype: Submit opens your email (or text) app. Automatic reminders need the database and a mail service.</p>}
    </ReferralShell>
  );
}
