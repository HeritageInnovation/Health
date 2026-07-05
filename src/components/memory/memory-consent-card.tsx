"use client";

import { DatabaseZap, Eye, Save } from "lucide-react";
import { useState } from "react";
import styles from "@/components/navigation-workspace.module.css";

type InterfaceLanguage = "zh" | "en";

type MemoryConsentCardProps = {
  canSave: boolean;
  isSaved: boolean;
  isSaving: boolean;
  status: string | null;
  interfaceLanguage?: InterfaceLanguage;
  onSave: () => void;
  onDecline: () => void;
};

const memoryConsentCopy: Record<
  InterfaceLanguage,
  {
    ariaLabel: string;
    title: string;
    introPrimary: string;
    introSecondary: string;
    savedButton: string;
    saveButton: string;
    declineButton: string;
    detailsButton: string;
    savedTitle: string;
    savedBody: string;
    notSavedTitle: string;
    notSavedBody: string;
  }
> = {
  zh: {
    ariaLabel: "記憶保存同意",
    title: "保存今次建議 / Save this recommendation",
    introPrimary:
      "我可以記住你的語言偏好、公私營醫療偏好、今次導航建議和保存同意設定，方便下次提供更貼近你的建議。是否保存？",
    introSecondary:
      "I can remember your language preference, public/private healthcare preference, this recommendation, and your save-consent setting so I can give more relevant suggestions next time. Save this?",
    savedButton: "已保存 / Saved",
    saveButton: "保存 / Save",
    declineButton: "今次不要 / Not now",
    detailsButton: "查看會保存甚麼 / See what will be saved",
    savedTitle: "會保存 / Saved with consent",
    savedBody:
      "語言偏好、公私營醫療偏好、今次建議摘要、建議類型、緊急程度、可能科別或保障分類，以及保存同意紀錄。Language preference, care preference, recommendation summary, recommendation type, urgency, possible department or coverage category, and consent record.",
    notSavedTitle: "不會自動保存 / Not saved automatically",
    notSavedBody:
      "原始自由文字症狀描述、未確認診斷、詳細敏感病歷、精神健康危機細節、HKID、完整保單號碼、信用卡或付款資料。Raw free-text symptom details, unconfirmed diagnoses, sensitive medical history, mental health crisis details, HKID, full policy numbers, credit card, or payment details.",
  },
  en: {
    ariaLabel: "Memory consent",
    title: "Save this recommendation / 保存今次建議",
    introPrimary:
      "I can remember your language preference, public/private healthcare preference, this recommendation, and your save-consent setting so I can give more relevant suggestions next time. Save this?",
    introSecondary:
      "我可以記住你的語言偏好、公私營醫療偏好、今次導航建議和保存同意設定，方便下次提供更貼近你的建議。是否保存？",
    savedButton: "Saved / 已保存",
    saveButton: "Save / 保存",
    declineButton: "Not now / 今次不要",
    detailsButton: "See what will be saved / 查看會保存甚麼",
    savedTitle: "Saved with consent / 會保存",
    savedBody:
      "Language preference, care preference, recommendation summary, recommendation type, urgency, possible department or coverage category, and consent record. 語言偏好、公私營醫療偏好、今次建議摘要、建議類型、緊急程度、可能科別或保障分類，以及保存同意紀錄。",
    notSavedTitle: "Not saved automatically / 不會自動保存",
    notSavedBody:
      "Raw free-text symptom details, unconfirmed diagnoses, sensitive medical history, mental health crisis details, HKID, full policy numbers, credit card, or payment details. 原始自由文字症狀描述、未確認診斷、詳細敏感病歷、精神健康危機細節、HKID、完整保單號碼、信用卡或付款資料。",
  },
};

export function MemoryConsentCard({
  canSave,
  isSaved,
  isSaving,
  status,
  interfaceLanguage = "zh",
  onSave,
  onDecline,
}: MemoryConsentCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const copy = memoryConsentCopy[interfaceLanguage];

  return (
    <section className={styles.memoryCard} aria-label={copy.ariaLabel}>
      <div className={styles.memoryHeader}>
        <DatabaseZap size={18} aria-hidden="true" />
        <div>
          <h3>{copy.title}</h3>
          <p>{copy.introPrimary}</p>
          <p>{copy.introSecondary}</p>
        </div>
      </div>

      <div className={styles.memoryActions}>
        <button
          className={styles.primaryAction}
          type="button"
          disabled={!canSave || isSaved || isSaving}
          onClick={onSave}
        >
          <Save size={15} aria-hidden="true" />
          {isSaved ? copy.savedButton : copy.saveButton}
        </button>
        <button type="button" disabled={isSaving} onClick={onDecline}>
          {copy.declineButton}
        </button>
        <button
          type="button"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((current) => !current)}
        >
          <Eye size={15} aria-hidden="true" />
          {copy.detailsButton}
        </button>
      </div>

      {showDetails ? (
        <div className={styles.memoryDetails}>
          <div>
            <strong>{copy.savedTitle}</strong>
            <span>{copy.savedBody}</span>
          </div>
          <div>
            <strong>{copy.notSavedTitle}</strong>
            <span>{copy.notSavedBody}</span>
          </div>
        </div>
      ) : null}

      {status ? (
        <p className={styles.memoryStatus} role="status" aria-live="polite" aria-atomic="true">
          {status}
        </p>
      ) : null}
    </section>
  );
}
