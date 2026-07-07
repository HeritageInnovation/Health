"use client";

import { Mail, ShieldCheck, UserRoundPlus } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import {
  GOOGLE_OAUTH_ENABLED,
  anonymousModeCopy,
  getAnonymousStartState,
  getSafeAuthCallbackErrorMessage,
} from "@/lib/auth-flow";
import { bootstrapAnonymousSession } from "@/lib/auth-session-bootstrap";
import { getAuthRedirectTo } from "@/lib/supabase/client";
import { getSafeUserVisibleErrorMessage } from "@/lib/user-visible-error";
import type { Profile } from "@/lib/user-memory";
import styles from "@/components/navigation-workspace.module.css";

type InterfaceLanguage = "zh" | "en";

type AuthPanelProps = {
  supabase: SupabaseClient | null;
  user: User | null;
  variant?: "start" | "upgrade";
  interfaceLanguage?: InterfaceLanguage;
  onUserReady: (user: User) => void;
  onProfileReady: (profile: Profile) => void;
};

const memoryScopeCopy = {
  zh:
    "只會在你同意後保存語言偏好、公私營醫療偏好、建議摘要、建議類型、緊急程度及可能科別或保障分類。不會自動保存原始自由文字症狀、未確認診斷、詳細病歷、HKID、完整保單號碼或付款資料。",
  en:
    "Memory is saved only with consent: language preference, public/private care preference, recommendation summary/type, urgency, and possible department or coverage category. Raw free-text symptoms, unconfirmed diagnoses, detailed medical history, HKID, full policy numbers, and payment details are not saved automatically.",
};

const authPanelCopy: Record<
  InterfaceLanguage,
  {
    ariaLabel: string;
    startKicker: string;
    upgradeKicker: string;
    startTitle: string;
    upgradeTitle: string;
    supabaseNotice: string;
    anonymousButton: string;
    emailLabel: string;
    emailButton: string;
    upgradeEmailButton: string;
    googleButton: string;
    googleDisabled: string;
  }
> = {
  zh: {
    ariaLabel: "身份驗證",
    startKicker: "Optional login",
    upgradeKicker: "Account upgrade",
    startTitle: "先用，再決定是否登入 / Use first, log in when ready",
    upgradeTitle: "保存紀錄並建立帳戶 / Save history and create account",
    supabaseNotice:
      "尚未設定 Supabase public URL / publishable key。你仍可使用導航，但不會保存雲端紀錄。Supabase is not configured, so navigation works without cloud memory.",
    anonymousButton: "匿名開始 / Start anonymously",
    emailLabel: "電郵 / Email",
    emailButton: "使用電郵登入 / Continue with email",
    upgradeEmailButton: "升級 / Upgrade",
    googleButton: "使用 Google 登入 / Continue with Google",
    googleDisabled: "（待 Supabase provider 啟用 / disabled）",
  },
  en: {
    ariaLabel: "Authentication",
    startKicker: "Optional login",
    upgradeKicker: "Account upgrade",
    startTitle: "Use first, log in when ready / 先用，再決定是否登入",
    upgradeTitle: "Save history and create account / 保存紀錄並建立帳戶",
    supabaseNotice:
      "Supabase is not configured, so navigation works without cloud memory. 尚未設定 Supabase public URL / publishable key；你仍可使用導航，但不會保存雲端紀錄。",
    anonymousButton: "Start anonymously / 匿名開始",
    emailLabel: "Email / 電郵",
    emailButton: "Continue with email / 使用電郵登入",
    upgradeEmailButton: "Upgrade / 升級",
    googleButton: "Continue with Google / 使用 Google 登入",
    googleDisabled: " (disabled until Supabase provider is enabled / 待 Supabase provider 啟用)",
  },
};

function languagePair(language: InterfaceLanguage, zh: string, en: string) {
  return language === "zh" ? `${zh} ${en}` : `${en} ${zh}`;
}

export function AuthPanel({
  supabase,
  user,
  variant = "start",
  interfaceLanguage = "zh",
  onUserReady,
  onProfileReady,
}: AuthPanelProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const isUpgrade = variant === "upgrade" || Boolean(user?.is_anonymous);
  const anonymousStart = getAnonymousStartState(email);
  const isDisabled = !supabase || isPending;
  const copy = authPanelCopy[interfaceLanguage];

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const url = new URL(window.location.href);
    const nextError = getSafeAuthCallbackErrorMessage(
      url.searchParams.get("auth_error"),
    );

    if (!nextError) {
      return;
    }

    setStatus(null);
    setError(nextError);
    url.searchParams.delete("auth_error");
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  function handleEmailChange(nextEmail: string) {
    setEmail(nextEmail);
    setStatus(null);
    setError(null);
  }

  function startAnonymous() {
    if (!supabase) {
      setError(languagePair(interfaceLanguage, "Supabase 尚未設定。", "Supabase is not configured yet."));
      return;
    }

    startTransition(async () => {
      setError(null);
      setStatus(languagePair(interfaceLanguage, "正在建立匿名帳戶...", "Creating anonymous account..."));

      const { data, error: signInError } =
        await supabase.auth.signInAnonymously();

      if (signInError || !data.user) {
        setError(
          getSafeUserVisibleErrorMessage(
            signInError,
            languagePair(interfaceLanguage, "未能建立匿名帳戶。", "Could not create anonymous account."),
          ),
        );
        setStatus(null);
        return;
      }

      try {
        const profile = await bootstrapAnonymousSession(data.user, supabase);
        onUserReady(data.user);
        onProfileReady(profile);
        setStatus(languagePair(interfaceLanguage, "已匿名開始，可選擇保存今次紀錄。", "Anonymous mode is ready."));
      } catch (error) {
        setError(
          getSafeUserVisibleErrorMessage(
            error,
            languagePair(interfaceLanguage, "未能完成匿名開始。", "Could not finish anonymous start."),
          ),
        );
        setStatus(null);
      }
    });
  }

  function continueWithEmail() {
    if (!supabase) {
      setError(languagePair(interfaceLanguage, "Supabase 尚未設定。", "Supabase is not configured yet."));
      return;
    }

    if (!email.trim()) {
      setError(languagePair(interfaceLanguage, "請輸入電郵地址。", "Enter an email address."));
      return;
    }

    startTransition(async () => {
      setError(null);
      setStatus(
        isUpgrade
          ? languagePair(interfaceLanguage, "正在發送帳戶升級確認電郵...", "Sending account upgrade email...")
          : languagePair(interfaceLanguage, "正在發送登入連結...", "Sending magic link..."),
      );

      const redirectTo = getAuthRedirectTo();
      const result =
        isUpgrade && user?.is_anonymous
          ? await supabase.auth.updateUser(
              { email: email.trim() },
              { emailRedirectTo: redirectTo },
            )
          : await supabase.auth.signInWithOtp({
              email: email.trim(),
              options: { emailRedirectTo: redirectTo },
            });

      if (result.error) {
        setError(
          getSafeUserVisibleErrorMessage(
            result.error,
            isUpgrade
              ? languagePair(interfaceLanguage, "未能發送帳戶升級確認。", "Could not send the account upgrade confirmation.")
              : languagePair(interfaceLanguage, "未能發送登入連結。", "Could not send the sign-in link."),
          ),
        );
        setStatus(null);
        return;
      }

      setStatus(
        isUpgrade
          ? languagePair(
              interfaceLanguage,
              "請查看電郵完成升級；如專案未啟用身份連結，系統不會破壞現有匿名紀錄。",
              "Check your email to finish upgrading. Existing anonymous history is kept intact.",
            )
          : languagePair(interfaceLanguage, "請查看電郵登入連結。", "Check your email for the magic link."),
      );
    });
  }

  function continueWithGoogle() {
    if (!supabase || !GOOGLE_OAUTH_ENABLED) {
      return;
    }

    startTransition(async () => {
      const redirectTo = getAuthRedirectTo();
      const result =
        isUpgrade && user?.is_anonymous
          ? await supabase.auth.linkIdentity({
              provider: "google",
              options: { redirectTo },
            })
          : await supabase.auth.signInWithOAuth({
              provider: "google",
              options: { redirectTo },
            });

      if (result.error) {
        setError(
          getSafeUserVisibleErrorMessage(
            result.error,
            isUpgrade
              ? languagePair(interfaceLanguage, "未能開始 Google 帳戶升級。", "Could not start the Google account upgrade.")
              : languagePair(interfaceLanguage, "未能開始 Google 登入。", "Could not start Google sign-in."),
          ),
        );
      }
    });
  }

  return (
    <section className={styles.authPanel} aria-label={copy.ariaLabel}>
      <div className={styles.authHeader}>
        <span className={styles.authIcon}>
          <UserRoundPlus size={18} aria-hidden="true" />
        </span>
        <div>
          <p className={styles.panelKicker}>
            {isUpgrade ? copy.upgradeKicker : copy.startKicker}
          </p>
          <h2>{isUpgrade ? copy.upgradeTitle : copy.startTitle}</h2>
        </div>
      </div>

      {!supabase ? <p className={styles.authNotice}>{copy.supabaseNotice}</p> : null}

      {!isUpgrade ? (
        <button
          className={styles.primaryAction}
          type="button"
          disabled={isDisabled || !anonymousStart.canStart}
          onClick={startAnonymous}
        >
          {copy.anonymousButton}
        </button>
      ) : null}

      <div className={styles.authCopy}>
        <p>{interfaceLanguage === "zh" ? anonymousModeCopy.zh : anonymousModeCopy.en}</p>
        <p>{interfaceLanguage === "zh" ? anonymousModeCopy.en : anonymousModeCopy.zh}</p>
      </div>

      <div className={styles.authCopy}>
        <p>{interfaceLanguage === "zh" ? memoryScopeCopy.zh : memoryScopeCopy.en}</p>
        <p>{interfaceLanguage === "zh" ? memoryScopeCopy.en : memoryScopeCopy.zh}</p>
      </div>

      <label className={styles.authLabel} htmlFor={isUpgrade ? "upgrade-email" : "auth-email"}>
        {copy.emailLabel}
      </label>
      <div className={styles.emailRow}>
        <input
          id={isUpgrade ? "upgrade-email" : "auth-email"}
          className={styles.emailInput}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => handleEmailChange(event.target.value)}
          placeholder="name@example.com"
        />
        <button
          className={styles.secondaryAction}
          type="button"
          disabled={isDisabled}
          onClick={continueWithEmail}
        >
          <Mail size={16} aria-hidden="true" />
          {isUpgrade ? copy.upgradeEmailButton : copy.emailButton}
        </button>
      </div>

      <button
        className={styles.googleAction}
        type="button"
        disabled={isDisabled || !GOOGLE_OAUTH_ENABLED}
        onClick={continueWithGoogle}
      >
        <ShieldCheck size={16} aria-hidden="true" />
        {copy.googleButton}
        {!GOOGLE_OAUTH_ENABLED ? copy.googleDisabled : ""}
      </button>

      {status ? (
        <p className={styles.successText} role="status">
          {status}
        </p>
      ) : null}
      {error ? (
        <p className={styles.errorText} role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
