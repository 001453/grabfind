"use client";

import { useState, useEffect } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function DesktopAuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [successTokens, setSuccessTokens] = useState<{ access: string; refresh: string } | null>(null);

  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          setSuccessTokens({ access: session.access_token, refresh: session.refresh_token ?? "" });
        }
      });
    }
  }, []);

  function getDeepLink(accessToken: string, refreshToken: string) {
    return `grabfind://auth?access_token=${encodeURIComponent(accessToken)}&refresh_token=${encodeURIComponent(refreshToken)}`;
  }

  function redirectToDesktop(accessToken: string, refreshToken: string) {
    window.location.href = getDeepLink(accessToken, refreshToken);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!isSupabaseConfigured || !supabase) {
      setError("Supabase yapılandırılmamış.");
      setLoading(false);
      return;
    }

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    if (data.session) {
      setSuccessTokens({
        access: data.session.access_token,
        refresh: data.session.refresh_token ?? "",
      });
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
        <div className="bg-zinc-900 rounded-xl p-8 max-w-md w-full text-center">
          <h1 className="text-xl font-semibold text-white mb-2">Supabase Gerekli</h1>
          <p className="text-zinc-400 text-sm">
            Masaüstü bağlantısı için Supabase yapılandırılması gerekir.
            .env.local dosyasında NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY tanımlayın.
          </p>
        </div>
      </div>
    );
  }

  if (successTokens) {
    const link = getDeepLink(successTokens.access, successTokens.refresh);
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
        <div className="bg-zinc-900 rounded-xl p-8 max-w-md w-full text-center space-y-4">
          <h1 className="text-xl font-semibold text-white">Giriş başarılı</h1>
          <p className="text-zinc-400 text-sm">
            Mobil uygulamaya dönmek için aşağıdaki düğmeye basın. Uygulama açılmazsa GrabFind uygulamasını elle açın; oturum kaydedilmiş olacaktır.
          </p>
          <a
            href={link}
            className="inline-block w-full py-3 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-500"
          >
            GrabFind uygulamasında aç
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="bg-zinc-900 rounded-xl p-8 max-w-md w-full">
        <h1 className="text-xl font-semibold text-white mb-2">GrabFind Bağlantısı</h1>
        <p className="text-zinc-400 text-sm mb-6">
          Masaüstü veya mobil uygulamasına bağlanmak için giriş yapın. Giriş sonrası uygulama otomatik açılacak.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-posta"
            required
            className="w-full px-4 py-2 rounded-lg bg-zinc-800 text-white placeholder-zinc-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Şifre"
            required
            className="w-full px-4 py-2 rounded-lg bg-zinc-800 text-white placeholder-zinc-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          {message && <p className="text-emerald-400 text-sm">{message}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-500 disabled:opacity-50"
          >
            {loading ? "Bekleyin..." : "Giriş Yap"}
          </button>
        </form>
      </div>
    </div>
  );
}
