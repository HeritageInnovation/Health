"use client";

import { DatabaseZap, Eye, Save } from "lucide-react";
import { useState } from "react";
import styles from "@/components/navigation-workspace.module.css";

type MemoryConsentCardProps = {
  canSave: boolean;
  isSaved: boolean;
  isSaving: boolean;
  status: string | null;
  onSave: () => void;
  onDecline: () => void;
};

export function MemoryConsentCard({
  canSave,
  isSaved,
  isSaving,
  status,
  onSave,
  onDecline,
}: MemoryConsentCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <section className={styles.memoryCard} aria-label="Memory consent">
      <div className={styles.memoryHeader}>
        <DatabaseZap size={18} aria-hidden="true" />
        <div>
          <h3>保存今次建議 / Save this recommendation</h3>
          <p>
            我可以記住你的語言偏好、公私營醫療偏好、今次導航建議和保存同意設定，方便下次提供更貼近你的建議。是否保存？
          </p>
          <p>
            I can remember your language preference, public/private healthcare preference,
            this recommendation, and your save-consent setting so I can give more relevant
            suggestions next time. Save this?
          </p>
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
          {isSaved ? "已保存 / Saved" : "保存 / Save"}
        </button>
        <button type="button" disabled={isSaving} onClick={onDecline}>
          今次不要 / Not now
        </button>
        <button
          type="button"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((current) => !current)}
        >
          <Eye size={15} aria-hidden="true" />
          查看會保存甚麼 / See what will be saved
        </button>
      </div>

      {showDetails ? (
        <div className={styles.memoryDetails}>
          <div>
            <strong>會保存 / Saved with consent</strong>
            <span>
              語言偏好、公私營醫療偏好、今次建議摘要、建議類型、緊急程度、可能科別或保障分類，以及保存同意紀錄。
              Language preference, care preference, recommendation summary, recommendation
              type, urgency, possible department or coverage category, and consent record.
            </span>
          </div>
          <div>
            <strong>不會自動保存 / Not saved automatically</strong>
            <span>
              原始自由文字症狀描述、未確認診斷、詳細敏感病歷、精神健康危機細節、HKID、完整保單號碼、信用卡或付款資料。
              Raw free-text symptom details, unconfirmed diagnoses, sensitive medical history,
              mental health crisis details, HKID, full policy numbers, credit card, or payment
              details.
            </span>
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
