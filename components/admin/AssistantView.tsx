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
  mode?: "human" | "ai";
  brand: string;
  status: string;
  notes: string;
  updated: number;
  lead: Lead | null;
  preview?: string;
  messages?: { role: string; sender?: string; text: string; at: number }[];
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
  const [reply, setReply] = useState(""), [replyId, setReplyId] = useState("");
  useEffect(() => { setReply(""); setReplyId(crypto.randomUUID()); }, [current?.id]);
  useEffect(() => {
    if (!current || busy || tab !== "inbox") return;
    const id = current.id;
    let cancelled = false, fetching = false;
    const timer = setInterval(async () => {
      if (fetching || document.hidden) return;
      fetching = true;
      try {
        const fresh = await api<Conversation>("conversation/" + id);
        if (!cancelled) setCurrent(old => old?.id === id
          ? { ...fresh, notes: old.notes, status: old.status } : old);
      } catch { /* Keep drafts while a reply is in flight or the network reconnects. */ }
      finally { fetching = false; }
    }, 3000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [current?.id, busy, tab]);
  async function chatAction(action: "takeover" | "handback" | "reply") {
    if (!current) return;
    const id = current.id;
    await run(async () => {
      const fresh = await api<Conversation>("conversation/" + id, "POST", {
        action, ...(action === "reply" ? { message: reply.trim(), requestId: replyId } : {}),
      });
      setCurrent(old => old?.id === id ? { ...fresh, notes: old.notes, status: old.status } : old);
      if (action === "reply") { setReply(""); setReplyId(crypto.randomUUID()); }
      setNotice(action === "reply" ? "Reply saved. The visitor sees it in their chat when open or when they return."
        : action === "takeover" ? "Team mode enabled. AI replies are paused." : "AI replies resumed, subject to daily limits.");
    });
  }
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
              <button disabled={busy} onClick={() => setCurrent(null)}>← Results</button>
              <h2>
                {settings?.profiles[current.brand]?.name} ·{" "}
                {current.lead?.name || current.visitorName || "Visitor"}
              </h2>
              <div className="assistant-actions">
                <strong>{current.mode === "human" ? "Team is handling this chat" : "AI assistant is handling this chat"}</strong>
                <button disabled={busy} onClick={() => chatAction(current.mode === "human" ? "handback" : "takeover")}>
                  {current.mode === "human" ? "Hand back to AI" : "Take over chat"}
                </button>
              </div>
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
                      {m.role === "user" ? "Visitor" : m.sender === "team" ? "Team" : "AI assistant"}
                    </strong>
                    <p>{m.text}</p>
                    <small>{when(m.at)}</small>
                  </section>
                ))}
              </div>
              {current.mode === "human" && <form onSubmit={e => { e.preventDefault(); chatAction("reply"); }}>
                <label>Reply to visitor
                  <textarea rows={3} required maxLength={3000} disabled={busy} value={reply}
                    onChange={e => { setReply(e.target.value); setReplyId(crypto.randomUUID()); }}
                    placeholder="Write a reply from the InMoment team…" />
                </label>
                <p>Replies appear in this website chat. No email notification is sent. Team replies do not use AI tokens.</p>
                <button disabled={busy || !reply.trim()}>Send reply</button>
              </form>}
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
                        {c.status}{c.mode === "human" ? " · Team mode" : ""} · {when(c.updated)}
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
