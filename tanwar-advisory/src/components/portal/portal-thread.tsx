"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/editorial";

interface PortalMsg {
  id: string;
  senderRole: string;
  senderName: string;
  body: string;
  createdAt: string;
}

export function PortalThread({
  engagementId,
  initialMessages,
}: {
  engagementId: string;
  initialMessages: PortalMsg[];
}) {
  const [messages, setMessages] = React.useState(initialMessages);
  const [text, setText] = React.useState("");
  const [sending, setSending] = React.useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    const res = await fetch("/api/portal/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ engagementId, body: text.trim() }),
    });
    setSending(false);
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { ...data.message, createdAt: data.message.createdAt },
      ]);
      setText("");
    }
  }

  return (
    <div className="border border-rule bg-sheet">
      <div className="border-b border-rule px-6 py-4">
        <h2 className="font-serif text-xl font-normal text-ink">
          Partner Desk Messages
        </h2>
      </div>
      <div className="max-h-[340px] space-y-4 overflow-y-auto p-6">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`border-l-2 pl-4 ${
              m.senderRole === "PARTNER" ? "border-forest" : "border-oxblood"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-ink">{m.senderName}</span>
              <Badge tone={m.senderRole === "PARTNER" ? "forest" : "default"}>
                {m.senderRole}
              </Badge>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{m.body}</p>
          </div>
        ))}
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-rule bg-paper-warm p-4">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a note to your engagement partner..."
          className="flex-1 rounded-[2px] border border-rule bg-sheet px-3.5 py-2 text-sm text-ink focus:border-forest focus:outline-none"
        />
        <Button type="submit" disabled={sending || !text.trim()} size="sm">
          <Send className="h-3.5 w-3.5" />
          Send
        </Button>
      </form>
    </div>
  );
}

export function PortalSignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/portal/login");
        router.refresh();
      }}
      className="inline-flex items-center gap-1.5 rounded-[2px] border border-rule bg-sheet px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink hover:border-ink cursor-pointer"
    >
      <LogOut className="h-3.5 w-3.5" />
      Sign Out
    </button>
  );
}
