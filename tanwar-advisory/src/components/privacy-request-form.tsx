"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";

export function PrivacyRequestForm() {
  const [email, setEmail] = React.useState("");
  const [requestType, setRequestType] = React.useState("EXPORT");
  const [details, setDetails] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/privacy/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, requestType, details }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Submission failed.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <p className="inline-flex items-center gap-2 border border-forest/30 bg-forest/5 px-4 py-3 text-sm text-forest">
        <Check className="h-4 w-4" />
        Privacy request logged. We respond within 14 calendar days.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border border-rule bg-sheet p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Select
          label="Request Type"
          value={requestType}
          onChange={(e) => setRequestType(e.target.value)}
          options={[
            { value: "EXPORT", label: "Export my data (GDPR Art. 20)" },
            { value: "ACCESS", label: "Access stored records" },
            { value: "DELETE", label: "Erase my personal data (Right to Erasure)" },
          ]}
        />
      </div>
      <Textarea
        label="Additional Context (Optional)"
        rows={2}
        value={details}
        onChange={(e) => setDetails(e.target.value)}
      />
      {error ? <p className="text-xs text-oxblood">{error}</p> : null}
      <Button type="submit">Submit Data Request</Button>
    </form>
  );
}
