"use client";

import { useEffect, useState } from "react";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  disabled: boolean;
  createdAt: string;
  lastActiveAt: string | null;
  _count: { invoices: number };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/users?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setUsers(data.users || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (u: UserRow) => {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, disabled: !u.disabled }),
    });
    load();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-[#202124]">Users</h1>
      <div className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search users"
          className="px-3 py-2 border border-[#E8E8E5] rounded-lg text-sm flex-1"
        />
        <button
          onClick={load}
          className="px-4 py-2 bg-[#4468E8] text-white rounded-lg text-sm"
        >
          Search
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#70757A]">Loading...</p>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E8E8E5] overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8E8E5] text-[#70757A]">
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Role</th>
                <th className="p-3 text-left">Invoices</th>
                <th className="p-3 text-left">Joined</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[#F0F0EE]">
                  <td className="p-3">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">{u.role}</td>
                  <td className="p-3">{u._count.invoices}</td>
                  <td className="p-3">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-3">{u.disabled ? "Disabled" : "Active"}</td>
                  <td className="p-3">
                    <button
                      onClick={() => toggle(u)}
                      className="text-xs text-[#4468E8] hover:underline"
                    >
                      {u.disabled ? "Enable" : "Disable"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
