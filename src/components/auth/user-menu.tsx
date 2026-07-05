"use client";

import { LogOut, ShieldAlert, Trash2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSafeAuthCallbackErrorMessage } from "@/lib/auth-flow";
import type { Profile } from "@/lib/user-memory";
import styles from "@/components/navigation-workspace.module.css";

type InterfaceLanguage = "zh" | "en";

type UserMenuProps = {
  user: User | null;
  profile: Profile | null;
  saveHistory: boolean;
  hasSavedSession: boolean;
  interfaceLanguage?: InterfaceLanguage;
  onToggleSaveHistory: (enabled: boolean) => void;
  onSignOut: () => void;
  onClearSession: () => void;
  onUpgradeAccount: () => void;
};

const userMenuCopy: Record<
  InterfaceLanguage,
  {
    ariaLabel: string;
    anonymousUser: string;
    loggedInUser: string;
    notSignedIn: string;
    safetyNote: string;
    saveHistoryOn: string;
    saveHistoryOff: string;
    anonymousWarning: string;
    upgrade: string;
    clear: string;
    signOut: string;
  }
> = {
  zh: {
    ariaLabel: "用戶資料",
    anonymousUser: "匿名用戶 / Anonymous user",
    loggedInUser: "已登入 / Logged-in user",
    notSignedIn: "未登入 / Not signed in",
    safetyNote:
      "AI 醫療導航，不取代醫生診斷 / AI healthcare navigation, not a replacement for doctor diagnosis.",
    saveHistoryOn: "保存紀錄：開啟 / Save history: on",
    saveHistoryOff: "保存紀錄：關閉 / Save history: off",
    anonymousWarning:
      "匿名帳戶登出時會清除已保存的匿名雲端紀錄；如在升級前清除瀏覽器資料或更換裝置，亦可能無法取回。Anonymous saved cloud memory is cleared on sign out, and browser clearing or device changes before upgrade may still make it unrecoverable.",
    upgrade: "保存紀錄並建立帳戶 / Upgrade",
    clear: "清除今次紀錄 / Clear",
    signOut: "登出 / Sign out",
  },
  en: {
    ariaLabel: "User profile",
    anonymousUser: "Anonymous user / 匿名用戶",
    loggedInUser: "Logged-in user / 已登入",
    notSignedIn: "Not signed in / 未登入",
    safetyNote:
      "AI healthcare navigation, not a replacement for doctor diagnosis. AI 醫療導航，不取代醫生診斷。",
    saveHistoryOn: "Save history: on / 保存紀錄：開啟",
    saveHistoryOff: "Save history: off / 保存紀錄：關閉",
    anonymousWarning:
      "Anonymous saved cloud memory is cleared on sign out, and browser clearing or device changes before upgrade may still make it unrecoverable. 匿名帳戶登出時會清除已保存的匿名雲端紀錄；如在升級前清除瀏覽器資料或更換裝置，亦可能無法取回。",
    upgrade: "Upgrade / 保存紀錄並建立帳戶",
    clear: "Clear this session / 清除今次紀錄",
    signOut: "Sign out / 登出",
  },
};

export function UserMenu({
  user,
  profile,
  saveHistory,
  hasSavedSession,
  interfaceLanguage = "zh",
  onToggleSaveHistory,
  onSignOut,
  onClearSession,
  onUpgradeAccount,
}: UserMenuProps) {
  const [authError, setAuthError] = useState<string | null>(null);
  const isAnonymous = Boolean(user?.is_anonymous || profile?.is_anonymous);
  const copy = userMenuCopy[interfaceLanguage];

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

    setAuthError(nextError);
    url.searchParams.delete("auth_error");
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  return (
    <div className={styles.userMenu} aria-label={copy.ariaLabel}>
      <div className={styles.userIdentity}>
        <span className={styles.avatar}>
          <UserRound size={17} aria-hidden="true" />
        </span>
        <div>
          <strong>
            {user ? (isAnonymous ? copy.anonymousUser : copy.loggedInUser) : copy.notSignedIn}
          </strong>
          <small>{copy.safetyNote}</small>
        </div>
      </div>

      <label className={styles.saveToggle}>
        <input
          type="checkbox"
          checked={saveHistory}
          disabled={!user}
          onChange={(event) => onToggleSaveHistory(event.target.checked)}
        />
        <span>{saveHistory && user ? copy.saveHistoryOn : copy.saveHistoryOff}</span>
      </label>

      {isAnonymous ? (
        <div className={styles.anonymousWarning}>
          <ShieldAlert size={15} aria-hidden="true" />
          <span>{copy.anonymousWarning}</span>
        </div>
      ) : null}

      {authError ? (
        <p className={styles.errorText} role="alert">
          {authError}
        </p>
      ) : null}

      <div className={styles.userActions}>
        {isAnonymous ? (
          <button type="button" onClick={onUpgradeAccount}>
            {copy.upgrade}
          </button>
        ) : null}
        <button type="button" disabled={!hasSavedSession} onClick={onClearSession}>
          <Trash2 size={14} aria-hidden="true" />
          {copy.clear}
        </button>
        <button type="button" disabled={!user} onClick={onSignOut}>
          <LogOut size={14} aria-hidden="true" />
          {copy.signOut}
        </button>
      </div>
    </div>
  );
}
