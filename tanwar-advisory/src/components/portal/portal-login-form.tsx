"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export function PortalLoginForm() {
  const router = useRouter();
  const [email, setEmail] = React.useState("client@vermapack.example.in");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      router.push(data.redirectTo || "/portal");
      router.refresh();
    } catch {
      setError("Connection error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Client Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <Input
        label="Password"
        type="password"
        placeholder="Enter portal password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error ? (
        <p role="alert" className="border-l-2 border-oxblood bg-oxblood/5 px-3 py-2 text-xs text-oxblood">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={loading} size="lg" className="w-full">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Enter Client Portal
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
