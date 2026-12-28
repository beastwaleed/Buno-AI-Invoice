"use client";

import { useEffect, useState } from "react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<{ key: string; value: string }[]>([]);
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/settings");
    const data = await res.json();
    setSettings(data.settings || []);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    setKey("");
    setValue("");
    load();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-[#202124]">Settings</h1>
      <div className="flex gap-2">
        <input
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="Key"
          className="px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm"
        />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Value"
          className="px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm flex-1"
        />
        <button
          onClick={save}
          className="px-4 py-2 bg-[#4468E8] text-white rounded-lg text-sm"
        >
          Save
        </button>
      </div>
      <div className="bg-white rounded-2xl border border-[#E8E8E5] p-4 space-y-2">
        {settings.map((s) => (
          <div key={s.key} className="text-sm">
            <span className="font-semibold">{s.key}</span>: {s.value}
          </div>
        ))}
      </div>
    </div>
  );
}
