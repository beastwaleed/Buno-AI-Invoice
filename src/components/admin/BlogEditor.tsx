"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface BlogEditorProps {
  initial?: any;
  id?: string;
}

export function BlogEditor({ initial, id }: BlogEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title || "");
  const [slug, setSlug] = useState(initial?.slug || "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt || "");
  const [content, setContent] = useState(initial?.content || "");
  const [featuredImage, setFeaturedImage] = useState(initial?.featuredImage || "");
  const [imageAlt, setImageAlt] = useState(initial?.imageAlt || "");
  const [categories, setCategories] = useState(initial?.categories || "");
  const [tags, setTags] = useState(initial?.tags || "");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle || "");
  const [metaDescription, setMetaDescription] = useState(initial?.metaDescription || "");
  const [canonicalUrl, setCanonicalUrl] = useState(initial?.canonicalUrl || "");
  const [status, setStatus] = useState(initial?.status || "draft");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const payload = {
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      excerpt,
      content,
      featuredImage: featuredImage || null,
      imageAlt: imageAlt || null,
      categories: categories || null,
      tags: tags || null,
      seoTitle: seoTitle || null,
      metaDescription: metaDescription || null,
      canonicalUrl: canonicalUrl || null,
      status,
    };

    const url = id ? `/api/admin/blog/${id}` : "/api/admin/blog";
    const method = id ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (res.ok) {
      router.push("/admin/blog");
      router.refresh();
    } else {
      alert("Save failed");
    }
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-lg font-semibold"
      />
      <input
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
        placeholder="slug"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
      />
      <textarea
        value={excerpt}
        onChange={(e) => setExcerpt(e.target.value)}
        placeholder="Excerpt"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
        rows={2}
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Markdown content"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm font-mono"
        rows={16}
      />
      <input
        value={featuredImage}
        onChange={(e) => setFeaturedImage(e.target.value)}
        placeholder="Featured image URL"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
      />
      <input
        value={imageAlt}
        onChange={(e) => setImageAlt(e.target.value)}
        placeholder="Image alt text"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
      />
      <input
        value={categories}
        onChange={(e) => setCategories(e.target.value)}
        placeholder="Categories (comma separated)"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
      />
      <input
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="Tags (comma separated)"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
      />
      <input
        value={seoTitle}
        onChange={(e) => setSeoTitle(e.target.value)}
        placeholder="SEO title"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
      />
      <textarea
        value={metaDescription}
        onChange={(e) => setMetaDescription(e.target.value)}
        placeholder="Meta description"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
        rows={2}
      />
      <input
        value={canonicalUrl}
        onChange={(e) => setCanonicalUrl(e.target.value)}
        placeholder="Canonical URL"
        className="w-full px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
      />
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
      >
        <option value="draft">Draft</option>
        <option value="published">Published</option>
        <option value="scheduled">Scheduled</option>
      </select>
      <button
        onClick={save}
        disabled={saving}
        className="px-5 py-2.5 bg-[#4468E8] text-white rounded-lg text-sm"
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </div>
  );
}
