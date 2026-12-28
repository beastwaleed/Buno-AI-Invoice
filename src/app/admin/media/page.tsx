"use client";

import { useEffect, useState } from "react";

interface Asset {
  id: string;
  url: string;
  publicId: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  bytes: number | null;
}

export default function AdminMediaPage() {
  const [assets, setAssets] = useState<Asset[]>([]);

  const load = async () => {
    const res = await fetch("/api/admin/media");
    const data = await res.json();
    setAssets(data.assets || []);
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id: string) => {
    if (!confirm("Delete this image?")) return;
    await fetch("/api/admin/media", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  };

  const copy = (url: string) => {
    navigator.clipboard.writeText(url);
    alert("URL copied");
  };

  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      await fetch("/api/upload", { method: "POST", body: formData });
    }
    setUploading(false);
    e.target.value = "";
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#202124]">Media library</h1>
        <label className="px-4 py-2 bg-[#4468E8] text-white rounded-lg text-sm cursor-pointer">
          {uploading ? "Uploading..." : "Upload images"}
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {assets.map((a) => (
          <div key={a.id} className="bg-white rounded-2xl border border-[#E8E8E5] p-2">
            <img src={a.url} alt={a.alt || ""} className="w-full h-32 object-cover rounded-lg" />
            <div className="text-xs text-[#70757A] mt-1 truncate">
              {a.width}x{a.height}
            </div>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => copy(a.url)}
                className="text-xs text-[#4468E8] hover:underline"
              >
                Copy URL
              </button>
              <button
                onClick={() => remove(a.id)}
                className="text-xs text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
