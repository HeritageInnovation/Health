"use client";

import { RefreshCw, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getUserMemorySummary,
  type MemorySummary,
} from "@/lib/user-memory";
import styles from "./recent-memory-preview.module.css";

type InterfaceLanguage = "zh" | "en";
type PreviewStatus = "idle" | "loading" | "ready" | "empty" | "error";
type SavedRecommendation = MemorySummary["savedRecommendations"][number];

const typeLabels: Record<
  SavedRecommendation["recommendation_type"],
  Record<InterfaceLanguage, string>
> = {
  department: {
    zh: "醫療導航",
    en: "Care routing",
  },
  emergency: {
    zh: "緊急提示",
    en: "Emergency guidance",
  },
  followup: {
    zh: "跟進建議",
    en: "Follow-up",
  },
  insurance: {
    zh: "保險建議",
    en: "Insurance guidance",
  },
};

export function RecentMemoryPreview({
  interfaceLanguage,
}: {
  interfaceLanguage?: InterfaceLanguage;
}) {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const [authReady, setAuthReady] = useState(() => !supabase);
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<PreviewStatus>("idle");
  const [recommendations, setRecommendations] = useState<SavedRecommendation[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [documentLanguage, setDocumentLanguage] = useState<InterfaceLanguage>(
    interfaceLanguage ?? "zh",
  );
  const activeLanguage = interfaceLanguage ?? documentLanguage;

  const loadPreview = useCallback(
    async (nextUser: User | null) => {
      if (!supabase || !nextUser) {
        setStatus("idle");
        setRecommendations([]);
        setErrorMessage(null);
        return;
      }

      setStatus("loading");
      setErrorMessage(null);

      try {
        const summary = await getUserMemorySummary(nextUser.id, supabase);
        const recentRecommendations = summary.savedRecommendations.slice(0, 3);

        setRecommendations(recentRecommendations);
        setStatus(recentRecommendations.length > 0 ? "ready" : "empty");
      } catch (error) {
        setRecommendations([]);
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load saved recommendation history.",
        );
      }
    },
    [supabase],
  );

  useEffect(() => {
    if (interfaceLanguage || typeof document === "undefined") {
      return;
    }

    function syncDocumentLanguage() {
      setDocumentLanguage(
        document.documentElement.lang.startsWith("en") ? "en" : "zh",
      );
    }

    syncDocumentLanguage();

    const observer = new MutationObserver(syncDocumentLanguage);
    observer.observe(document.documentElement, {
      attributeFilter: ["lang"],
      attributes: true,
    });

    return () => observer.disconnect();
  }, [interfaceLanguage]);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) {
        return;
      }

      const nextUser = data.session?.user ?? null;
      setUser(nextUser);
      setAuthReady(true);
      void loadPreview(nextUser);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      void loadPreview(nextUser);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadPreview, supabase]);

  if (!authReady || !user || !supabase) {
    return null;
  }

  const isChinese = activeLanguage === "zh";

  return (
    <section className={styles.previewSection} aria-live="polite">
      <div className={styles.previewHeader}>
        <div className={styles.previewIcon}>
          <ShieldCheck size={22} aria-hidden="true" />
        </div>
        <div>
          <p>{isChinese ? "已保存紀錄 / Saved history" : "Saved history / 已保存紀錄"}</p>
          <h2>{isChinese ? "最近保存的導航建議" : "Recent saved guidance"}</h2>
          <span>
            {isChinese
              ? "只顯示安全摘要，不顯示原始自由文字症狀或敏感資料。"
              : "Only safe summaries are shown, not raw symptom text or sensitive details."}
          </span>
        </div>
        <button type="button" onClick={() => void loadPreview(user)} disabled={status === "loading"}>
          <RefreshCw size={16} aria-hidden="true" />
          {isChinese ? "重新整理" : "Refresh"}
        </button>
      </div>

      {status === "loading" ? (
        <p className={styles.previewState}>{isChinese ? "正在載入已保存建議..." : "Loading saved guidance..."}</p>
      ) : null}

      {status === "empty" ? (
        <p className={styles.previewState}>
          {isChinese
            ? "暫時未有已保存建議。完成分析後開啟保存紀錄，再按保存即可在這裡看到摘要。"
            : "No saved guidance yet. Turn on save history after an analysis, then save a recommendation to see it here."}
        </p>
      ) : null}

      {status === "error" ? (
        <p className={styles.previewError}>
          {isChinese ? "未能載入已保存建議。" : "Could not load saved guidance."}{" "}
          {errorMessage}
        </p>
      ) : null}

      {status === "ready" ? (
        <ul className={styles.previewList}>
          {recommendations.map((recommendation) => (
            <li key={recommendation.id}>
              <strong>
                {typeLabels[recommendation.recommendation_type][activeLanguage]}
                {recommendation.urgency ? ` · ${recommendation.urgency}` : ""}
              </strong>
              <span>{getSummary(recommendation, activeLanguage)}</span>
              <small>{formatSavedDate(recommendation.created_at, activeLanguage)}</small>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function getSummary(
  recommendation: SavedRecommendation,
  interfaceLanguage: InterfaceLanguage,
) {
  if (interfaceLanguage === "en" && recommendation.summary_en) {
    return recommendation.summary_en;
  }

  return recommendation.summary_zh;
}

function formatSavedDate(value: string, interfaceLanguage: InterfaceLanguage) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat(interfaceLanguage === "zh" ? "zh-HK" : "en-HK", {
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
  }).format(date);
}
