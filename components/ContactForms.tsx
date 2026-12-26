"use client";

import Link from "next/link";
import { type FormEvent, useRef, useState, useSyncExternalStore } from "react";

type Field = {
  name: string;
  label: string;
  kind: "text" | "email" | "select" | "area";
  auto?: string;
  options?: string[];
  placeholder?: string;
  /** What to say when a needed answer is missing. Fields without this are optional. */
  missing?: string;
  /** Has a ready answer, so it is not marked optional. */
  preset?: boolean;
};
type FormSpec = { id: "company" | "invest"; tab: string; action: string; lead: string; subject: string; fields: Field[] };

const NAME: Field = { name: "name", label: "Your name", kind: "text", auto: "name", missing: "Please add your name." };
const EMAIL: Field = { name: "email", label: "Email", kind: "email", auto: "email", missing: "Please add an email we can reply to." };

const FORMS: FormSpec[] = [
  {
    id: "company",
    tab: "I run or work in a company",
    action: "https://formspree.io/f/mgonvprv",
    lead: "A 15 minute call is enough. You do not need to prepare anything or share any figures.",
    subject: "Company conversation · Redstocks",
    fields: [
      NAME,
      EMAIL,
      { name: "firm", label: "Company", kind: "text", auto: "organization", missing: "Please add your company." },
      {
        name: "registration_type",
        label: "What does your company do?",
        kind: "select",
        options: [
          "Select one", "Banks and lending", "Markets and insurance", "IT services", "Telecom and media", "Manufacturing",
          "Chemicals", "Metals, mining and cement", "Autos", "Farming and food", "Oil and gas", "Power", "Construction",
          "Real estate", "Consumer goods", "Healthcare", "Transport", "Defence", "Travel and services",
          "Trade and public services", "Something else",
        ],
      },
      {
        name: "team_size",
        label: "How many people work there?",
        kind: "select",
        options: ["Select range", "Up to 50", "51 to 250", "251 to 1,000", "More than 1,000"],
      },
      {
        name: "message",
        label: "What outside change hurt you most in the last two years?",
        kind: "area",
        placeholder: "Fuel, raw material, the rupee, freight, a new rule",
      },
    ],
  },
  {
    id: "invest",
    tab: "I invest or mentor",
    action: "https://formspree.io/f/mvzwgvda",
    lead: "For people who want to back or guide the company itself. We do not manage money for anyone.",
    subject: "Investor Inquiry · Redstocks",
    fields: [
      NAME,
      EMAIL,
      {
        name: "background",
        label: "Background",
        kind: "select",
        options: ["Select one", "Angel investor", "Venture capital or fund", "Grant or fellowship", "Industry mentor or advisor", "Other"],
        missing: "Please pick one.",
      },
      { name: "message", label: "What interests you about Redstocks?", kind: "area", missing: "Please write a line or two." },
      {
        name: "request_deck",
        label: "Would you like our deck?",
        kind: "select",
        options: ["Yes, please send the deck", "No, just connect for now"],
        preset: true,
      },
    ],
  },
];

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Messages are sent from the real site only. Previews and laptops pretend. */
const isLive = () => /(^|\.)redstockstechnology\.com$/.test(location.hostname);

const noChange = () => () => undefined;

function OneForm({ spec, hidden, onSent }: { spec: FormSpec; hidden: boolean; onSent: () => void }) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [state, setState] = useState<"ready" | "sending" | "failed">("ready");

  const check = (form: HTMLFormElement) =>
    spec.fields.filter((f) => {
      const el = form.elements.namedItem(f.name) as Control;
      if (!(el instanceof HTMLSelectElement)) el.value = el.value.trim();
      return f.missing && !el.checkValidity();
    });

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    const bad = check(form);
    setWrong(bad.map((f) => f.name));
    if (bad.length) {
      setState("ready");
      (form.elements.namedItem(bad[0].name) as Control).focus();
      return;
    }
    setState("sending");
    let good = false;
    try {
      if (isLive()) {
        good = (await fetch(spec.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })).ok;
      } else {
        await new Promise((r) => setTimeout(r, 900));
        good = true;
      }
    } catch {
      good = false;
    }
    setState(good ? "ready" : "failed");
    if (!good) return;
    form.reset();
    onSent();
  }

  return (
    <form className={`answers f_${spec.id}`} action={spec.action} method="post" noValidate hidden={hidden} onSubmit={submit}>
      <p className="lead">{spec.lead}</p>
      {spec.fields.map((f) => {
        const id = `${spec.id}_${f.name}`;
        const isWrong = wrong.includes(f.name);
        const shared = {
          id,
          name: f.name,
          required: Boolean(f.missing),
          "aria-invalid": isWrong || undefined,
          "aria-describedby": isWrong ? `e_${id}` : undefined,
          onChange: (e: { currentTarget: Control }) => {
            if (isWrong && e.currentTarget.checkValidity()) setWrong((w) => w.filter((n) => n !== f.name));
          },
        };
        return (
          <div key={f.name} className={`q q_${f.name}`}>
            <label htmlFor={id}>
              {f.label}
              {f.missing || f.preset ? null : <span>Optional</span>}
            </label>
            {f.kind === "select" ? (
              <select {...shared}>
                {f.options?.map((o) => (
                  <option key={o} value={o.startsWith("Select ") ? "" : o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : f.kind === "area" ? (
              <textarea {...shared} rows={2} placeholder={f.placeholder} />
            ) : (
              <input {...shared} type={f.kind} autoComplete={f.auto} />
            )}
            {isWrong ? (
              <p className="e" id={`e_${id}`}>
                {f.missing}
              </p>
            ) : null}
          </div>
        );
      })}
      <input type="hidden" name="_subject" value={spec.subject} />
      <div className="pot" aria-hidden="true">
        <input name="_gotcha" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="go">
        <button className="send" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending" : "Send to the founders"}
        </button>
        <p className="bad" role="alert">
          {state === "failed" ? "Something went wrong. Please try again in a moment." : null}
        </p>
      </div>
    </form>
  );
}

export function ContactForms() {
  const search = useSyncExternalStore(noChange, () => location.search, () => "");
  const [chosen, setChosen] = useState<FormSpec["id"] | null>(null);
  const [sent, setSent] = useState(false);
  const thanks = useRef<HTMLDivElement>(null);
  const tab = chosen ?? (new URLSearchParams(search).get("form") === "invest" ? "invest" : "company");

  const done = () => {
    setSent(true);
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    requestAnimationFrame(() => thanks.current?.focus({ preventScroll: true }));
  };

  if (sent) {
    return (
      <div className="sent rise" tabIndex={-1} ref={thanks}>
        <h2>Thank you. One of us will reply within two working days.</h2>
        {isLive() ? null : <p>This is a preview, so nothing was sent.</p>}
      </div>
    );
  }

  return (
    <div className="forms">
      <p className="intro">Your message comes to the three of us, not to a sales team. We reply within two working days.</p>
      <div className="who" role="group" aria-label="Who you are">
        {FORMS.map((f) => (
          <button key={f.id} type="button" aria-pressed={tab === f.id} onClick={() => setChosen(f.id)}>
            {f.tab}
          </button>
        ))}
      </div>
      {FORMS.map((f) => (
        <OneForm key={f.id} spec={f} hidden={tab !== f.id} onSent={done} />
      ))}
      <p className="fine">
        By sending this form you agree to our <Link href="/privacy">Privacy policy</Link>. We use your details only to
        reply to you.
      </p>
    </div>
  );
}
