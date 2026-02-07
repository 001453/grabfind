import { useState, useCallback, useEffect } from "react";
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { SupabaseClient } from "@supabase/supabase-js";
import { TOKEN_KEY, REFRESH_TOKEN_KEY, WEB_APP_URL } from "../lib/constants";

export type UseAuthOptions = {
  setMessage: (msg: string) => void;
  t: (key: string) => string;
  lang: "tr" | "en";
};

export function useAuth(supabase: SupabaseClient | null, options: UseAuthOptions) {
  const { setMessage, t, lang } = options;
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [tokenLoaded, setTokenLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const access = await AsyncStorage.getItem(TOKEN_KEY);
      const refresh = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
      if (access && supabase && refresh) {
        try {
          await supabase.auth.setSession({ access_token: access, refresh_token: refresh });
        } catch (_) {}
      }
      if (access) setAccessToken(access);
      setTokenLoaded(true);
    })();
  }, [supabase]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [resetPasswordSent, setResetPasswordSent] = useState(false);

  const getAuthUser = useCallback(async (): Promise<{ id: string } | null> => {
    if (!accessToken || !supabase) return null;
    const refresh = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
    if (refresh) {
      try {
        await supabase.auth.setSession({ access_token: accessToken, refresh_token: refresh });
      } catch (_) {}
    }
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;
    return user ? { id: user.id } : null;
  }, [accessToken, supabase]);

  const handleLogin = useCallback(async () => {
    if (!supabase || !email.trim() || !password) return;
    setLoginError("");
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setLoginError(error.message);
        return;
      }
      if (data.session?.access_token) {
        setAccessToken(data.session.access_token);
        await AsyncStorage.setItem(TOKEN_KEY, data.session.access_token);
        if (data.session.refresh_token) {
          await AsyncStorage.setItem(REFRESH_TOKEN_KEY, data.session.refresh_token);
        }
      }
    } catch (e) {
      setLoginError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [supabase, email, password]);

  const handleResetPassword = useCallback(async () => {
    if (!supabase || !email.trim()) {
      Alert.alert(t("emailRequired"), t("resetEmailMessage"));
      return;
    }
    setLoginError("");
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: WEB_APP_URL + "/auth/callback",
      });
      if (error) {
        setLoginError(error.message);
        return;
      }
      setResetPasswordSent(true);
      setMessage(
        lang === "tr"
          ? "E-postanıza şifre sıfırlama linki gönderildi. Gelen kutunuzu kontrol edin."
          : "Password reset link sent. Check your inbox."
      );
    } catch (e) {
      setLoginError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [supabase, email, t, lang, setMessage]);

  const handleSignUp = useCallback(async () => {
    if (!supabase || !email.trim() || !password) return;
    if (password.length < 6) {
      setLoginError(lang === "tr" ? "Şifre en az 6 karakter olmalı." : "Password must be at least 6 characters.");
      return;
    }
    if (password !== passwordConfirm) {
      setLoginError(t("passwordsDontMatch"));
      return;
    }
    setLoginError("");
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      if (error) {
        setLoginError(error.message);
        return;
      }
      if (data.session?.access_token) {
        setAccessToken(data.session.access_token);
        await AsyncStorage.setItem(TOKEN_KEY, data.session.access_token);
        if (data.session.refresh_token) {
          await AsyncStorage.setItem(REFRESH_TOKEN_KEY, data.session.refresh_token);
        }
      } else {
        setMessage(t("signUpSuccess"));
      }
    } catch (e) {
      setLoginError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [supabase, email, password, passwordConfirm, t, lang, setMessage]);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
    setAccessToken(null);
  }, []);

  return {
    accessToken,
    setAccessToken,
    tokenLoaded,
    email,
    setEmail,
    password,
    setPassword,
    passwordConfirm,
    setPasswordConfirm,
    isSignUp,
    setIsSignUp,
    loading,
    setLoading,
    loginError,
    setLoginError,
    resetPasswordSent,
    setResetPasswordSent,
    getAuthUser,
    handleLogin,
    handleSignUp,
    handleResetPassword,
    logout,
  };
}
