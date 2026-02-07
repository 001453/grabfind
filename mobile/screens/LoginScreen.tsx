import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ViewStyle,
  TextStyle,
} from "react-native";

type Palette = { card: string; input: string; text: string; textMuted: string };

export type LoginScreenProps = {
  styles: {
    card: ViewStyle;
    cardTitle: TextStyle;
    cardText: TextStyle;
    input: ViewStyle;
    btn: ViewStyle;
    btnDisabled: ViewStyle;
    btnText: TextStyle;
    linkButton: ViewStyle;
    linkText: TextStyle;
    loginError: TextStyle;
  };
  palette: Palette;
  theme: "dark" | "light";
  lang: "tr" | "en";
  t: (key: string) => string;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  passwordConfirm: string;
  setPasswordConfirm: (v: string) => void;
  isSignUp: boolean;
  loading: boolean;
  loginError: string;
  onLogin: () => void;
  onSignUp: () => void;
  onResetPassword: () => void;
  onToggleMode: () => void;
};

export function LoginScreen(props: LoginScreenProps) {
  const {
    styles,
    palette,
    theme,
    lang,
    t,
    email,
    setEmail,
    password,
    setPassword,
    passwordConfirm,
    setPasswordConfirm,
    isSignUp,
    loading,
    loginError,
    onLogin,
    onSignUp,
    onResetPassword,
    onToggleMode,
  } = props;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.card, { backgroundColor: palette.card }]}
    >
      <Text style={[styles.cardTitle, { color: palette.text }]}>{isSignUp ? t("signUp") : t("login")}</Text>
      <Text style={[styles.cardText, { color: palette.textMuted }]}>
        {isSignUp
          ? lang === "tr"
            ? "E-posta ve şifre ile yeni hesap oluşturun."
            : "Create an account with email and password."
          : lang === "tr"
            ? "E-posta ve şifrenizle giriş yapın."
            : "Sign in with your email and password."}
      </Text>
      <TextInput
        style={[styles.input, { backgroundColor: palette.input, color: palette.text }]}
        placeholder={t("email")}
        placeholderTextColor={palette.textMuted}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel={t("email")}
        accessibilityHint={lang === "tr" ? "Giriş için e-posta adresinizi girin" : "Enter your email to sign in"}
      />
      <TextInput
        style={[styles.input, { backgroundColor: palette.input, color: palette.text }]}
        placeholder={t("password")}
        placeholderTextColor={palette.textMuted}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {isSignUp && (
        <TextInput
          style={[styles.input, { backgroundColor: palette.input, color: palette.text }]}
          placeholder={t("passwordAgain")}
          placeholderTextColor={palette.textMuted}
          value={passwordConfirm}
          onChangeText={setPasswordConfirm}
          secureTextEntry
        />
      )}
      {loginError ? <Text style={[styles.loginError, { color: "#f87171" }]}>{loginError}</Text> : null}
      <TouchableOpacity
        style={[styles.btn, loading && styles.btnDisabled]}
        onPress={isSignUp ? onSignUp : onLogin}
        disabled={loading}
        accessibilityLabel={isSignUp ? t("signUp") : t("login")}
        accessibilityRole="button"
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{isSignUp ? t("signUp") : t("login")}</Text>}
      </TouchableOpacity>
      {!isSignUp && (
        <TouchableOpacity style={styles.linkButton} onPress={onResetPassword} disabled={loading}>
          <Text style={[styles.linkText, { color: theme === "dark" ? "#10b981" : "#059669" }]}>{t("forgotPassword")}</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity style={styles.linkButton} onPress={onToggleMode}>
        <Text style={[styles.linkText, { color: theme === "dark" ? "#10b981" : "#059669" }]}>{isSignUp ? t("haveAccountLogin") : t("haveAccount")}</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}
