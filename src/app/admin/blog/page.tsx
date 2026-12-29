"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Post {
  id: string;
  title: string;
  slug: string;
  status: string;
  updatedAt: string;
}

export default function AdminBlogListPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [q, setQ] = useState("");

  const load = async () => {
    const res = await fetch(`/api/admin/blog?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setPosts(data.posts || []);
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    await fetch(`/api/admin/blog/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#202124]">Blog</h1>
        <Link
          href="/admin/blog/new"
          className="px-4 py-2 bg-[#4468E8] text-white rounded-lg text-sm"
        >
          New post
        </Link>
      </div>
      <div className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search posts"
          className="px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm flex-1"
        />
        <button
          onClick={load}
          className="px-4 py-2 bg-[#4468E8] text-white rounded-lg text-sm"
        >
          Search
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E8E5] overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8E8E5] text-[#70757A]">
              <th className="p-3 text-left">Title</th>
              <th className="p-3 text-left">Slug</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Updated</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => (
              <tr key={p.id} className="border-b border-[#F0F0EE]">
                <td className="p-3">{p.title}</td>
                <td className="p-3">{p.slug}</td>
                <td className="p-3">{p.status}</td>
                <td className="p-3">
                  {new Date(p.updatedAt).toLocaleDateString()}
                </td>
                <td className="p-3">
                  <div className="flex gap-3">
                    <Link
                      href={`/blog/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#202124] hover:underline"
                    >
                      View
                    </Link>
                    <Link
                      href={`/admin/blog/${p.id}/edit`}
                      className="text-[#4468E8] hover:underline"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => remove(p.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
