"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Engine, PEOPLE, PersonId, SAVERS, Snapshot, dateOf, naira, explainEvents, nameOf, snapshot, toWad, waitDays, type Event, type Outcome } from "@/lib/research/sandbox/engine";
import { STORIES, type Story } from "@/lib/research/sandbox/stories";

type Entry = { id: number; ok: boolean; title: string; lines: string[] };
type Field = { name: string; label: string; kind: "amount" | "number" | "text" | "person" | "check"; value: string; hint?: string };

const ZERO = BigInt(0);

export default function Sandbox() {
  const eng = useRef<Engine | null>(null);
  const counter = useRef(0);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [who, setWho] = useState<PersonId>("ada");
  const [feed, setFeed] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [fatal, setFatal] = useState("");
  const [story, setStory] = useState<{ story: Story; done: number; notes: string[][] } | null>(null);
  const [notice, setNotice] = useState<Record<string, { ok: boolean; text: string }>>({});

  const refresh = useCallback(async () => {
    if (eng.current) setSnap(await snapshot(eng.current));
  }, []);

  const log = useCallback((ok: boolean, title: string, lines: string[] = []) => {
    setFeed((f) => [{ id: ++counter.current, ok, title, lines }, ...f].slice(0, 60));
  }, []);

  const fresh = useCallback(async () => {
    setBusy(true);
    try {
      eng.current = await Engine.create();
      setFeed([]); setStory(null); setNotice({}); setWho("ada");
      await refresh();
    } catch (e) {
      setFatal(e instanceof Error ? e.message : "The sandbox could not start in this browser.");
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  useEffect(() => { fresh(); }, [fresh]);

  const explain = useCallback(async (events: Event[]): Promise<string[]> => explainEvents(eng.current!, events), []);

  /** Run one action, show what it did in plain words, refresh the picture. */
  const act = useCallback(
    async (key: string, title: string, run: (e: Engine) => Promise<Outcome | Event[]>): Promise<{ ok: boolean; lines: string[] }> => {
      const e = eng.current;
      if (!e) return { ok: false, lines: [] };
      setBusy(true);
      try {
        const r = await run(e);
        if (Array.isArray(r)) {
          const lines = await explain(r);
          log(true, title, lines);
          setNotice((n) => ({ ...n, [key]: { ok: true, text: "Done." } }));
          await refresh();
          return { ok: true, lines };
        }
        if (r.ok) {
          const lines = await explain(r.events);
          log(true, title, lines);
          setNotice((n) => ({ ...n, [key]: { ok: true, text: "Done." } }));
          await refresh();
          return { ok: true, lines };
        }
        log(false, `${title}: not allowed`, [r.plain]);
        setNotice((n) => ({ ...n, [key]: { ok: false, text: r.plain } }));
        return { ok: false, lines: [r.plain] };
      } finally {
        setBusy(false);
      }
    },
    [explain, log, refresh],
  );

  const me = PEOPLE[who];
  const mine = snap?.people[who];
  const others = SAVERS.filter((s) => s !== who);
  const num = (v: string) => Number(v.replace(/,/g, "")) || 0;

  const startStory = async (s: Story) => {
    setBusy(true);
    eng.current = await Engine.create();
    setFeed([]); setNotice({});
    const setup = await s.setup(eng.current);
    setStory({ story: s, done: 0, notes: [] });
    setWho(s.start);
    log(true, `Story started: ${s.title}`, setup);
    await refresh();
    setBusy(false);
  };

  const doStep = async () => {
    if (!story || !eng.current) return;
    const step = story.story.steps[story.done];
    setBusy(true);
    const lines = await step.run(eng.current);
    log(true, step.title, lines);
    setStory({ ...story, done: story.done + 1, notes: [...story.notes, lines] });
    await refresh();
    setBusy(false);
  };

  if (fatal) return <p role="alert" className="mx-auto max-w-3xl px-4 py-16 text-red-800">{fatal} Try the real test network version instead.</p>;
  if (!snap) return <p className="mx-auto max-w-3xl px-4 py-16 text-[var(--r-ink-3)]">Starting the sandbox…</p>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* who you are */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Who is acting">
        <span className="r-mono mr-1 text-[var(--r-ink-3)]">Acting as</span>
        {(Object.keys(PEOPLE) as PersonId[]).map((id) => (
          <button key={id} aria-pressed={who === id} onClick={() => setWho(id)}
            className={`rounded-full border px-4 py-2 text-sm transition-colors ${who === id ? "border-[var(--r-ink)] bg-[var(--r-ink)] text-[var(--r-canvas)]" : "border-[var(--r-line)] bg-white hover:border-[var(--r-ink)]"} ${PEOPLE[id].kind === "role" ? "italic" : ""}`}>
            {PEOPLE[id].name}
          </button>
        ))}
        <button className="m-more ml-auto" onClick={fresh} disabled={busy}>Start over</button>
      </div>
      <p className="mt-2 text-sm text-[var(--r-ink-3)]">
        Ada, Bola and Chidi are savers. The fund manager, trustee and market maker run the fund behind the scenes. Switch between them to see every side. Nothing here is sent anywhere: it runs in your browser.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        {/* what you can do */}
        <div className="space-y-4">
          <Stories story={story} busy={busy} start={startStory} next={doStep} />
          <h2 className="r-display pt-4 text-2xl">Or try things yourself: what {me.name} can do</h2>
          <div key={who} className="space-y-4">
          {me.kind === "saver" && (
            <>
              <Form id="save" title="Save money in the fund" hint="You receive fund units worth ₦1 each. They earn about 17% a year, a little every day."
                fields={[{ name: "amount", label: "Amount (₦)", kind: "amount", value: "100000" }]} submit="Save" note={notice.save} busy={busy}
                onSubmit={(v) => act("save", `${me.name} saved ${naira(num(v.amount), 0)}`, (e) => e.send(me.address, "fund", "subscribe", [toWad(num(v.amount))]))} />
              <Form id="send" title="Send to a friend" hint="Move fund units to another saver. Sending soon after saving triggers the early-exit penalty on the income earned."
                fields={[{ name: "to", label: "To", kind: "person", value: others[0] }, { name: "amount", label: "Amount (₦)", kind: "amount", value: "10000" }]} submit="Send" note={notice.send} busy={busy}
                onSubmit={(v) => act("send", `${me.name} sent ${naira(num(v.amount), 0)} to ${PEOPLE[v.to as PersonId].name}`, (e) => e.send(me.address, "fund", "transfer", [PEOPLE[v.to as PersonId].address, toWad(num(v.amount))]))} others={others} />
              <Form id="withdraw" title="Withdraw from the fund" hint="Paid within about 5 working days (10 if many people withdraw the same day). Withdrawing within 30 days of saving costs 25% of the income earned."
                fields={[{ name: "amount", label: "Amount (₦)", kind: "amount", value: "10000" }]} submit="Withdraw" note={notice.withdraw} busy={busy}
                onSubmit={(v) => act("withdraw", `${me.name} withdrew ${naira(num(v.amount), 0)}`, (e) => e.send(me.address, "fund", "requestRedemption", [toWad(num(v.amount))]))} />
              <Form id="sell" title="Sell quickly to the market maker" hint="Faster than waiting for the fund, at a small discount. Orders settle when the day ends, shared fairly with other sellers, so being first gives no advantage."
                fields={[
                  { name: "amount", label: "Amount (₦)", kind: "amount", value: "10000" },
                  { name: "limit", label: "Worst discount you accept (%)", kind: "number", value: "2" },
                  { name: "rest", label: "If it cannot all be sold, withdraw the rest the normal way", kind: "check", value: "true" },
                ]} submit="Place sell order" note={notice.sell} busy={busy}
                onSubmit={(v) => act("sell", `${me.name} placed a sell order for ${naira(num(v.amount), 0)}`, (e) => e.send(me.address, "fund", "placeSellOrder", [toWad(num(v.amount)), toWad(num(v.limit) / 100), v.rest === "true"]))} />
              <Form id="collect" title="Collect the income you have earned" hint="Income builds up daily. Collecting pays it out as cash."
                fields={[]} submit="Collect" note={notice.collect} busy={busy}
                onSubmit={() => act("collect", `${me.name} collected income`, (e) => e.send(me.address, "fund", "claimIncome", []))} />
            </>
          )}
          {who === "manager" && (
            <>
              <Form id="invest" title="Move cash into investments" hint="The manager puts money to work. The fund must always keep at least 10% of what it owes as ready cash."
                fields={[{ name: "amount", label: "Amount (₦)", kind: "amount", value: "500000" }]} submit="Move cash" note={notice.invest} busy={busy}
                onSubmit={(v) => act("invest", `The manager moved ${naira(num(v.amount), 0)} into investments`, (e) => e.send(me.address, "fund", "playMoveToInvestments", [toWad(num(v.amount))]))} />
              <Form id="back" title="Bring cash back from investments" hint="Cash returns to the fund."
                fields={[{ name: "amount", label: "Amount (₦)", kind: "amount", value: "500000" }]} submit="Bring back" note={notice.back} busy={busy}
                onSubmit={(v) => act("back", `The manager brought back ${naira(num(v.amount), 0)}`, (e) => e.send(me.address, "fund", "playReturnFromInvestments", [toWad(num(v.amount))]))} />
              <Form id="pausem" title="Propose pausing the fund (manager signs)" hint="A pause needs both the manager and the trustee to sign the same reason and length."
                fields={[{ name: "reason", label: "Reason", kind: "text", value: "Bank default under review" }, { name: "days", label: "Working days (1 to 10)", kind: "number", value: "3" }]} submit="Sign as manager" note={notice.pausem} busy={busy}
                onSubmit={(v) => act("pausem", "The manager signed a pause", (e) => e.send(me.address, "fund", "playSignPauseAsManager", [v.reason, BigInt(num(v.days))]))} />
            </>
          )}
          {who === "trustee" && (
            <Form id="pauset" title="Agree to pause the fund (trustee signs)" hint="Use exactly the same reason and length the manager used, within a day of each other."
              fields={[{ name: "reason", label: "Reason", kind: "text", value: "Bank default under review" }, { name: "days", label: "Working days (1 to 10)", kind: "number", value: "3" }]} submit="Sign as trustee" note={notice.pauset} busy={busy}
              onSubmit={(v) => act("pauset", "The trustee signed a pause", (e) => e.send(me.address, "fund", "playSignPauseAsTrustee", [v.reason, BigInt(num(v.days))]))} />
          )}
          {who === "maker" && (
            <Form id="fundmaker" title="Add cash to the market maker" hint="The more cash the maker has, the more it can buy and the better the price it offers."
              fields={[{ name: "amount", label: "Amount (₦)", kind: "amount", value: "60000" }]} submit="Add cash" note={notice.fundmaker} busy={busy}
              onSubmit={(v) => act("fundmaker", `The market maker added ${naira(num(v.amount), 0)}`, (e) => e.send(me.address, "fund", "playFundMaker", [toWad(num(v.amount))]))} />
          )}

          </div>

        </div>

        {/* the picture */}
        <div className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="r-display text-2xl">Time</h2>
              <span className="r-mono text-[var(--r-ink-3)]">{dateOf(snap.day)}</span>
            </div>
            <p className="mt-1 text-sm text-[var(--r-ink-3)]">Everything runs on days. Moving time forward earns income and runs the fund's daily routine: sell orders settle and due withdrawals are paid.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[[1, "1 day"], [7, "1 week"], [30, "1 month"]].map(([d, label]) => (
                <button key={label} disabled={busy} className="r-btn r-btn-primary" onClick={() => act("wait", `Time moved forward ${label}`, (e) => waitDays(e, d as number))}>Wait {label}</button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="r-display text-2xl">{me.name}{me.kind === "saver" ? "'s money" : ""}</h2>
            {mine && me.kind === "saver" ? (
              <Cards items={[
                ["In their pocket", naira(mine.pocket, 0), "Pretend naira"],
                ["Saved in the fund", naira(mine.units, 2), mine.onOrder > ZERO ? `${naira(mine.onOrder, 0)} is on a sell order` : "Fund units, ₦1 each"],
                ["Income earned so far", naira(mine.income, 2), "Not yet collected"],
                ["Withdrawals waiting", naira(mine.waiting, 2), "Asked for, not yet paid"],
              ]} />
            ) : mine ? (
              <Cards items={[["In their pocket", naira(mine.pocket, 0), "Pretend naira"]]} />
            ) : null}
          </section>

          <section>
            <h2 className="r-display text-2xl">The fund</h2>
            <Cards items={[
              ["Status", snap.paused ? `Paused until ${dateOf(snap.pausedUntil)}` : "Open", snap.paused ? snap.pauseReason : "Accepting savers"],
              ["Total saved", naira(snap.supply, 0), "Fund units in issue"],
              ["Cash ready to pay out", naira(snap.fundCash, 0), "Withdrawals and income come from here"],
              ["Withdrawals waiting", naira(snap.waiting, 0), "Cancelled units not yet paid"],
              ["Market maker's cash", naira(snap.makerCash, 0), `Price for the next ₦1,000: ${(Number(snap.makerPrice) / 1e16).toFixed(2)}% discount`],
            ]} />
          </section>

          {snap.orders.length > 0 && (
            <section>
              <h2 className="r-display text-xl">Sell orders</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {[...snap.orders].reverse().slice(0, 6).map((o) => (
                  <li key={o.id} className="rounded-lg border border-[var(--r-line)] bg-white px-3 py-2">
                    {nameOf(o.seller)}: {naira(o.units, 0)} ·{" "}
                    {o.status === 0 ? "waiting for the day to end" : o.status === 2 ? "cancelled" : o.filled > ZERO ? `sold ${((Number(o.filled) / Number(o.units)) * 100).toFixed(2)}% at ${(Number(o.discount) / 1e16).toFixed(4)}% discount` : "not filled"}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="r-display text-xl">What happened</h2>
            <ol className="mt-3 space-y-3" aria-live="polite">
              {feed.length === 0 && <li className="text-sm text-[var(--r-ink-3)]">Nothing yet. Try saving some money as Ada, or start a story.</li>}
              {feed.map((f) => (
                <li key={f.id} className={`rounded-lg border px-3 py-2 text-sm ${f.ok ? "border-[var(--r-line)] bg-white" : "border-red-200 bg-red-50 text-red-900"}`}>
                  <p className="font-medium">{f.title}</p>
                  {f.lines.map((l, i) => <p key={i} className="mt-1 text-[var(--r-ink-2)]">{l}</p>)}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}

function Cards({ items }: { items: [string, string, string?][] }) {
  return (
    <dl className="mt-3 grid gap-px overflow-hidden rounded-xl border border-[var(--r-line)] bg-[var(--r-line)] sm:grid-cols-2">
      {items.map(([k, v, n]) => (
        <div key={k} className="bg-white p-4">
          <dt className="r-mono text-[var(--r-ink-3)]">{k}</dt>
          <dd className="r-display mt-1 text-xl">{v}</dd>
          {n && <p className="mt-1 text-xs text-[var(--r-ink-3)]">{n}</p>}
        </div>
      ))}
    </dl>
  );
}

function Form({ id, title, hint, fields, submit, onSubmit, note, busy, others }: {
  id?: string; title: string; hint: string; fields: Field[]; submit: string; busy: boolean;
  onSubmit: (v: Record<string, string>) => void; note?: { ok: boolean; text: string }; others?: PersonId[];
}) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, f.value])));
  return (
    <form className="rounded-xl border border-[var(--r-line)] bg-white p-5" onSubmit={(ev) => { ev.preventDefault(); onSubmit(v); }}>
      <h3 className="r-display text-lg">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-[var(--r-ink-3)]">{hint}</p>
      {fields.length > 0 && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {fields.map((f) => (
            <label key={f.name} className={`block text-sm ${f.kind === "text" || f.kind === "check" ? "sm:col-span-2" : ""}`}>
              {f.kind === "check" ? (
                <span className="flex items-center gap-2">
                  <input type="checkbox" checked={v[f.name] === "true"} onChange={(e) => setV({ ...v, [f.name]: String(e.target.checked) })} />
                  <span>{f.label}</span>
                </span>
              ) : (
                <>
                  <span className="r-mono text-[var(--r-ink-3)]">{f.label}</span>
                  {f.kind === "person" ? (
                    <select value={v[f.name]} onChange={(e) => setV({ ...v, [f.name]: e.target.value })} className="mt-1 block w-full rounded-lg border border-[var(--r-line)] bg-white px-3 py-2">
                      {(others ?? SAVERS).map((p) => <option key={p} value={p}>{PEOPLE[p].name}</option>)}
                    </select>
                  ) : (
                    <input value={v[f.name] ?? ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })} inputMode={f.kind === "text" ? "text" : "decimal"} className="mt-1 block w-full rounded-lg border border-[var(--r-line)] bg-white px-3 py-2" />
                  )}
                </>
              )}
            </label>
          ))}
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" className="r-btn r-btn-primary" disabled={busy}>{submit}</button>
        {note && <span role="status" className={`text-sm ${note.ok ? "text-[var(--r-ink-3)]" : "text-red-700"}`}>{note.text}</span>}
      </div>
    </form>
  );
}

function Stories({ story, busy, start, next }: { story: { story: Story; done: number; notes: string[][] } | null; busy: boolean; start: (s: Story) => void; next: () => void }) {
  return (
    <section>
      <h2 className="r-display text-2xl">New here? Start with a story</h2>
      <p className="mt-1 text-sm text-[var(--r-ink-3)]">Short walk-throughs that set the scene for you and explain each step. Starting one resets the sandbox.</p>
      {!story ? (
        <ul className="mt-4 space-y-3">
          {STORIES.map((s) => (
            <li key={s.id} className="rounded-xl border border-[var(--r-line)] bg-white p-4">
              <p className="font-medium">{s.title}</p>
              <p className="mt-1 text-sm text-[var(--r-ink-3)]">{s.blurb}</p>
              <button className="r-btn r-btn-primary mt-3" disabled={busy} onClick={() => start(s)}>Start this story</button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-xl border border-[var(--r-ink)] bg-white p-5">
          <p className="r-mono text-[var(--r-ink-3)]">Story</p>
          <p className="r-display text-xl">{story.story.title}</p>
          <p className="mt-2 text-sm text-[var(--r-ink-3)]">{story.story.setupText}</p>
          <ol className="mt-4 space-y-3">
            {story.story.steps.map((s, i) => (
              <li key={s.title} className={`rounded-lg border p-3 text-sm ${i < story.done ? "border-[var(--r-line)] bg-[var(--r-canvas)]" : i === story.done ? "border-[var(--r-ink)]" : "border-[var(--r-line)] opacity-60"}`}>
                <p className="font-medium">{i + 1}. {s.title}</p>
                <p className="mt-1 text-[var(--r-ink-3)]">{s.text}</p>
                {i < story.done && story.notes[i].map((l, j) => <p key={j} className="mt-1 text-[var(--r-ink-2)]">→ {l}</p>)}
                {i === story.done && <button className="r-btn r-btn-primary mt-3" disabled={busy} onClick={next}>{s.button}</button>}
              </li>
            ))}
          </ol>
          {story.done >= story.story.steps.length && <p className="mt-4 text-sm"><span className="font-medium">What this shows: </span>{story.story.lesson}</p>}
        </div>
      )}
    </section>
  );
}
