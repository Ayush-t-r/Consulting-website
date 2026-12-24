import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { PostsManager } from "@/components/admin/posts-manager";

export const dynamic = "force-dynamic";

export default async function AdminPostsPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const posts = await prisma.post.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  const serialized = posts.map((p) => ({
    ...p,
    publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
  }));

  return (
    <AdminShell user={session}>
      <PostsManager initialPosts={serialized} />
    </AdminShell>
  );
}
