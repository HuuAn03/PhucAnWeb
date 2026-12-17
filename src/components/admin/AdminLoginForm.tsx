"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AdminLoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError("Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.");
        setLoading(false);
        return;
      }

      router.push(nextPath && nextPath.startsWith("/admin") ? nextPath : "/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể đăng nhập lúc này."
      );
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg px-3.5 py-2.5 text-xs bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318]">
          {error}
        </div>
      )}

      <div className="space-y-1">
        <label
          htmlFor="admin-email"
          className="block text-xs font-medium text-charcoal"
        >
          Email quản trị
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@phucanhouse.vn"
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="admin-password"
          className="block text-xs font-medium text-charcoal"
        >
          Mật khẩu
        </label>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg bg-sage hover:bg-sage-hover disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
      >
        {loading ? "Đang đăng nhập..." : "Đăng nhập quản trị"}
      </button>
    </form>
  );
}
