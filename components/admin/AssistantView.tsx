"use client";
import { useEffect, useState } from "react";
import "./assistant.css";
import AssistantUsage from "./AssistantUsage";
type Profile = {
  name: string;
  knowledge: string;
  enabled?: boolean;
  autoOpen?: boolean;
  autoOpenDelay?: number;
};
type Lead = {
  reference: string;
  name: string;
  email: string;
  phone: string;
  type: string;
  preferred: string;
  details: string;
  consentAt: number;
};
type Conversation = {
  id: string;
  visitorName?: string;
  brand: string;
  status: string;
  notes: string;
  updated: number;
  lead: Lead | null;
  preview?: string;
  messages?: { role: string; text: string; at: number }[];
};
type Settings = {
  profiles: Record<string, Profile>;
  configured: boolean;
  retentionDays: number;
};
async function api<T>(
  path: string,
  method = "GET",
  data?: unknown,
): Promise<T> {
  const r = await fetch("/api/assistant-admin/" + path, {
    method,
    headers: { "Content-Type": "application/json", "X-Assistant-Admin": "1" },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  const value = await r.json();
  if (!r.ok) throw Error(value.error || "Request failed");
  return value;
}
const when = (n: number) => new Date(n).toLocaleString();
export default function AssistantView() {
  const [settings, setSettings] = useState<Settings | null>(null),
    [items, setItems] = useState<Conversation[]>([]),
    [current, setCurrent] = useState<Conversation | null>(null);
  const [brand, setBrand] = useState(""),
    [status, setStatus] = useState(""),
    [search, setSearch] = useState(""),
    [leads, setLeads] = useState(false),
    [total, setTotal] = useState(0),
    [offset, setOffset] = useState(0),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState("inbox");
  async function load(at = 0) {
    setBusy(true);
    try {
      const q = new URLSearchParams({
        brand,
        status,
        q: search,
        offset: String(at),
      });
      if (leads) q.set("leads", "1");
      const list = await api<{ items: Conversation[]; total: number }>(
        "conversations?" + q,
      );
      setItems(list.items);
      setTotal(list.total);
      setOffset(at);
      setCurrent(null);
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    api<Settings>("profiles")
      .then(setSettings)
      .catch((e) => setNotice(e.message));
    load();
  }, []); // Explicit filters avoid a request on every keystroke.
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setNotice("");
    try {
      await action();
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="assistant-admin">
      <a href="/admin">← InMoment Admin</a>
      <header>
        <div>
          <p className="eyebrow">ALL FOUR SERVICES · ONE INBOX</p>
          <h1>Chat &amp; callbacks</h1>
          <p>Conversations, contact requests and service knowledge.</p>
        </div>
        <button disabled={busy} onClick={() => load()}>
          Refresh inbox
        </button>
      </header>
      <nav aria-label="Assistant sections">
        <button aria-pressed={tab === "usage"} onClick={() => setTab("usage")}>
          Token usage
        </button>
        <button aria-pressed={tab === "inbox"} onClick={() => setTab("inbox")}>
          Conversations
        </button>
        <button
          aria-pressed={tab === "settings"}
          onClick={() => setTab("settings")}
        >
          Service settings
        </button>
      </nav>
      <p role="status">{notice}</p>
      {tab === "usage" && <AssistantUsage />}
      {settings && !settings.configured && (
        <p className="assistant-note">
          OpenClaw is not configured yet. Contact requests can still be saved.
          Connect the dedicated website agent on the Pi to enable AI replies.
        </p>
      )}
      {tab === "inbox" && (
        <>
          <p className="assistant-note">
            Requests are saved here. No automatic email is sent. A callback
            request is not a confirmed appointment.
          </p>
          <form
            className="assistant-filters"
            onSubmit={(e) => {
              e.preventDefault();
              load();
            }}
          >
            <label>
              Service
              <select value={brand} onChange={(e) => setBrand(e.target.value)}>
                <option value="">All services</option>
                {Object.entries(settings?.profiles || {}).map(([id, p]) => (
                  <option key={id} value={id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All statuses</option>
                {["New", "Contacted", "Closed", "Spam"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Search
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, contact or conversation"
              />
            </label>
            <label className="assistant-check">
              <input
                type="checkbox"
                checked={leads}
                onChange={(e) => setLeads(e.target.checked)}
              />
              Contact requests only
            </label>
            <button disabled={busy}>Apply filters</button>
          </form>
          {current ? (
            <article className="assistant-detail">
              <button onClick={() => setCurrent(null)}>← Results</button>
              <h2>
                {settings?.profiles[current.brand]?.name} ·{" "}
                {current.lead?.name || current.visitorName || "Visitor"}
              </h2>
              {current.lead && (
                <section className="assistant-contact">
                  <h3>
                    {current.lead.type === "callback"
                      ? "Callback requested"
                      : "Enquiry"}{" "}
                    · {current.lead.reference}
                  </h3>
                  <p>
                    {current.lead.email} {current.lead.phone}
                  </p>
                  <p>
                    Preferred time: {current.lead.preferred || "Not specified"}
                  </p>
                  <p>{current.lead.details}</p>
                  <small>
                    Permission to contact recorded{" "}
                    {when(current.lead.consentAt)}
                  </small>
                </section>
              )}
              <div>
                {current.messages?.map((m, i) => (
                  <section className={"assistant-message " + m.role} key={i}>
                    <strong>
                      {m.role === "user" ? "Visitor" : "AI assistant"}
                    </strong>
                    <p>{m.text}</p>
                    <small>{when(m.at)}</small>
                  </section>
                ))}
              </div>
              <label>
                Follow-up status
                <select
                  value={current.status}
                  onChange={(e) =>
                    setCurrent({ ...current, status: e.target.value })
                  }
                >
                  {["New", "Contacted", "Closed", "Spam"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Private team notes
                <textarea
                  rows={4}
                  maxLength={4000}
                  value={current.notes}
                  onChange={(e) =>
                    setCurrent({ ...current, notes: e.target.value })
                  }
                />
              </label>
              <div className="assistant-actions">
                <button
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await api("conversation/" + current.id, "POST", {
                        status: current.status,
                        notes: current.notes,
                      });
                      setNotice(
                        "Follow-up saved. No message was sent to the visitor.",
                      );
                    })
                  }
                >
                  Save follow-up
                </button>
                <button
                  className="danger"
                  disabled={busy}
                  onClick={() => {
                    if (
                      confirm(
                        "Permanently delete this conversation and its contact request?",
                      )
                    )
                      run(async () => {
                        await api("conversation/" + current.id, "DELETE");
                        await load();
                        setNotice(
                          "Conversation deleted from the app. Handle gateway logs/backups separately for full erasure requests.",
                        );
                      });
                  }}
                >
                  Delete conversation &amp; request
                </button>
              </div>
            </article>
          ) : (
            <>
              <p>
                {total} conversations{busy ? " · Loading…" : ""}
              </p>
              <div className="assistant-list">
                {items.map((c) => (
                  <button
                    key={c.id}
                    className="assistant-row"
                    disabled={busy}
                    onClick={() =>
                      run(async () =>
                        setCurrent(
                          await api<Conversation>("conversation/" + c.id),
                        ),
                      )
                    }
                  >
                    <span>
                      <strong>{c.lead?.name || c.visitorName || "Visitor"}</strong>
                      <small>
                        {settings?.profiles[c.brand]?.name || c.brand} ·{" "}
                        {c.status} · {when(c.updated)}
                      </small>
                      <span>
                        {c.lead
                          ? `${c.lead.type === "callback" ? "Callback" : "Enquiry"} · ${c.lead.email || c.lead.phone}`
                          : c.preview}
                      </span>
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
              {!items.length && !busy && (
                <p>No conversations match these filters yet.</p>
              )}
              <div className="assistant-actions">
                {offset > 0 && (
                  <button disabled={busy} onClick={() => load(offset - 50)}>
                    Previous
                  </button>
                )}
                {offset + 50 < total && (
                  <button disabled={busy} onClick={() => load(offset + 50)}>
                    Next
                  </button>
                )}
              </div>
            </>
          )}
        </>
      )}
      {tab === "settings" && settings && (
        <>
          <p>
            Update the facts visitors should receive. Do not put passwords,
            internal instructions or private customer information here. App
            history expires after {settings.retentionDays} days of inactivity;
            gateway/provider logs have separate retention.
          </p>
          <div className="assistant-settings">
            {Object.entries(settings.profiles).map(([id, p]) => (
              <form
                key={id}
                onSubmit={(e) => {
                  e.preventDefault();
                  run(async () => {
                    await api("profiles", "POST", { brand: id, ...p });
                    setNotice(p.name + " settings saved.");
                  });
                }}
              >
                <h2>{p.name}</h2>
                <label className="assistant-check">
                  <input
                    type="checkbox"
                    checked={p.enabled !== false}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        profiles: {
                          ...settings.profiles,
                          [id]: { ...p, enabled: e.target.checked },
                        },
                      })
                    }
                  />
                  Enable assistant
                </label>
                <label className="assistant-check">
                  <input
                    type="checkbox"
                    checked={p.autoOpen !== false}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        profiles: {
                          ...settings.profiles,
                          [id]: { ...p, autoOpen: e.target.checked },
                        },
                      })
                    }
                  />
                  Open automatically for visitors
                </label>
                <label>
                  Open after (seconds)
                  <input
                    type="number"
                    min={3}
                    max={120}
                    value={p.autoOpenDelay || 8}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        profiles: {
                          ...settings.profiles,
                          [id]: { ...p, autoOpenDelay: Number(e.target.value) },
                        },
                      })
                    }
                  />
                </label>
                <label>
                  Approved service knowledge
                  <textarea
                    rows={10}
                    maxLength={8000}
                    required
                    value={p.knowledge}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        profiles: {
                          ...settings.profiles,
                          [id]: { ...p, knowledge: e.target.value },
                        },
                      })
                    }
                  />
                </label>
                <button disabled={busy}>Save {p.name}</button>
              </form>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
