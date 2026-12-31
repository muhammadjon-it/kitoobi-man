import { notFound } from "next/navigation";
import { queries } from "@/data/queries";
import { load } from "@/data/server";

// Messages of the local SMS and mail stand-ins. Not part of the site: never in production.
export const dynamic = "force-dynamic";

export default async function OutboxPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const { messages } = await load(queries.outbox);
  return (
    <main style={{ padding: 20, display: "grid", gap: 12 }}>
      <h1>Outbox</h1>
      {messages.length === 0 && <p>No messages yet.</p>}
      {messages.map((message, index) => (
        <article key={index} data-to={message.to} style={{ border: "1px solid var(--line)", borderRadius: 14, padding: 14 }}>
          <p className="muted">
            {message.kind} → {message.to} · {message.at}
          </p>
          {message.subject && <h3>{message.subject}</h3>}
          <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{message.text}</p>
        </article>
      ))}
    </main>
  );
}
