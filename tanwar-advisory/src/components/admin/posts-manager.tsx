"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, PenSquare, Plus, Trash2 } from "lucide-react";
import { formatShortDate, safeJsonParse } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { Badge } from "@/components/ui/editorial";

interface PostRecord {
  id: string;
  slug: string;
  issueNumber: string;
  title: string;
  excerpt: string;
  body: string;
  authorName: string;
  authorRole: string;
  category: string;
  tags: string;
  readingMinutes: number;
  seoTitle: string | null;
  seoDescription: string | null;
  featured: boolean;
  published: boolean;
  publishedAt: string | null;
}

const EMPTY_FORM = {
  id: "",
  title: "",
  issueNumber: "",
  category: "Operations",
  authorName: "Ayush Tanwar",
  authorRole: "Principal",
  tagsText: "Operations, Cash Flow",
  excerpt: "",
  body: "",
  seoTitle: "",
  seoDescription: "",
  featured: false,
  published: false,
};

export function PostsManager({ initialPosts }: { initialPosts: PostRecord[] }) {
  const [posts, setPosts] = React.useState(initialPosts);
  const [editing, setEditing] = React.useState(false);
  const [form, setForm] = React.useState(EMPTY_FORM);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  function openNew() {
    setForm(EMPTY_FORM);
    setFeedback(null);
    setEditing(true);
  }

  function openEdit(post: PostRecord) {
    const tags = safeJsonParse<string[]>(post.tags, []);
    setForm({
      id: post.id,
      title: post.title,
      issueNumber: post.issueNumber,
      category: post.category,
      authorName: post.authorName,
      authorRole: post.authorRole,
      tagsText: tags.join(", "),
      excerpt: post.excerpt,
      body: post.body,
      seoTitle: post.seoTitle || "",
      seoDescription: post.seoDescription || "",
      featured: post.featured,
      published: post.published,
    });
    setFeedback(null);
    setEditing(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const payload = {
      title: form.title,
      issueNumber: form.issueNumber || undefined,
      category: form.category,
      authorName: form.authorName,
      authorRole: form.authorRole,
      tags: form.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      excerpt: form.excerpt,
      body: form.body,
      seoTitle: form.seoTitle || null,
      seoDescription: form.seoDescription || null,
      featured: form.featured,
      published: form.published,
    };

    const url = form.id ? `/api/posts/${form.id}` : "/api/posts";
    const method = form.id ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setFeedback(data.error || "Could not save essay.");
      return;
    }

    const savedPost: PostRecord = {
      ...data.post,
      publishedAt: data.post.publishedAt || null,
    };

    setPosts((prev) =>
      form.id
        ? prev.map((p) => (p.id === savedPost.id ? savedPost : p))
        : [savedPost, ...prev]
    );
    setEditing(false);
    setFeedback(savedPost.published ? "Published to live site." : "Saved as draft.");
  }

  async function togglePublish(post: PostRecord) {
    const res = await fetch(`/api/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !post.published }),
    });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? { ...data.post, publishedAt: data.post.publishedAt || null }
            : p
        )
      );
    }
  }

  async function handleDelete(post: PostRecord) {
    if (!confirm(`Delete "${post.title}"?`)) return;
    const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
            Headless CMS
          </p>
          <h1 className="mt-1 font-serif text-[2rem] font-normal text-ink">
            Journal Essays
          </h1>
        </div>
        {!editing ? (
          <Button type="button" onClick={openNew}>
            <Plus className="h-4 w-4" />
            New Essay
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={() => setEditing(false)}>
            Cancel Editing
          </Button>
        )}
      </div>

      {feedback ? (
        <p className="border-l-2 border-forest bg-forest/5 px-4 py-2.5 text-xs text-forest">
          {feedback}
        </p>
      ) : null}

      {editing ? (
        <form
          onSubmit={handleSave}
          className="space-y-6 border border-rule bg-sheet p-6 sm:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <Input
                label="Headline"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Why procurement delays stall factory utilization"
                required
              />
            </div>
            <div className="sm:col-span-4">
              <Select
                label="Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                options={[
                  { value: "Operations", label: "Operations" },
                  { value: "Strategy", label: "Strategy" },
                  { value: "Pricing", label: "Pricing" },
                  { value: "Systems", label: "Systems" },
                ]}
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-4">
            <Input
              label="Issue Label"
              value={form.issueNumber}
              onChange={(e) => setForm({ ...form, issueNumber: e.target.value })}
              placeholder="NO. 10"
            />
            <Input
              label="Author Name"
              value={form.authorName}
              onChange={(e) => setForm({ ...form, authorName: e.target.value })}
            />
            <Input
              label="Author Role"
              value={form.authorRole}
              onChange={(e) => setForm({ ...form, authorRole: e.target.value })}
            />
            <Input
              label="Tags (comma-separated)"
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
            />
          </div>

          <Textarea
            label="Excerpt / Deck"
            rows={2}
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            placeholder="One or two concise sentences shown on archive cards."
            required
          />

          <Textarea
            label="Body (Markdown)"
            rows={14}
            className="font-mono text-[13px]"
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            placeholder="Write your essay using ## subheadings, lists, and > blockquotes..."
            required
          />

          <div className="grid gap-5 border-t border-rule pt-5 sm:grid-cols-2">
            <Input
              label="SEO Title"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            />
            <Input
              label="SEO Meta Description"
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
            <div className="flex items-center gap-6 text-sm text-ink">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  className="accent-forest"
                />
                Publish immediately
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="accent-forest"
                />
                Featured
              </label>
            </div>
            <div className="flex items-center gap-3">
              <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : form.id ? "Save Essay" : "Create Essay"}
              </Button>
            </div>
          </div>
        </form>
      ) : (
        <div className="divide-y divide-rule border border-rule bg-sheet">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-oxblood">
                    {post.issueNumber}
                  </span>
                  <Badge tone={post.published ? "forest" : "muted"}>
                    {post.published ? "Published" : "Draft"}
                  </Badge>
                  <span className="font-mono text-[10.5px] text-muted">
                    {post.category} &middot; {post.readingMinutes}m &middot;{" "}
                    {formatShortDate(post.publishedAt)}
                  </span>
                </div>
                <h2 className="mt-1.5 font-serif text-xl font-normal text-ink">
                  {post.title}
                </h2>
                <p className="mt-1 truncate text-xs text-muted">{post.excerpt}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {post.published ? (
                  <Link
                    href={`/insights/${post.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-[2px] border border-rule px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink hover:border-ink"
                  >
                    View
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => togglePublish(post)}
                  className="rounded-[2px] border border-rule px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink hover:border-forest hover:text-forest cursor-pointer"
                >
                  {post.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-rule px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink hover:border-ink cursor-pointer"
                >
                  <PenSquare className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post)}
                  className="inline-flex items-center rounded-[2px] border border-oxblood/30 p-1.5 text-oxblood hover:bg-oxblood hover:text-paper cursor-pointer"
                  aria-label={`Delete ${post.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
