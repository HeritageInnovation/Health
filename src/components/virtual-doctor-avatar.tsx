"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "./navigation-workspace.module.css";

export type DoctorAvatarState =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "emergency"
  | "reassuring";

type InterfaceLanguage = "zh" | "en";

type AvatarResultLike = {
  urgency?:
    | "emergency"
    | {
        level?: number;
        tone?: string;
      };
} | null;

export function getDoctorAvatarState({
  result,
  isSubmitting,
  input,
}: {
  result?: AvatarResultLike;
  isSubmitting: boolean;
  input: string;
}): DoctorAvatarState {
  if (isEmergencyResult(result)) {
    return "emergency";
  }

  if (isSubmitting) {
    return "thinking";
  }

  if (input.trim().length > 0) {
    return "listening";
  }

  if (result) {
    return "speaking";
  }

  return "idle";
}

export function DoctorAvatar({
  state,
  className,
  showSafetyLabel = false,
}: {
  state: DoctorAvatarState;
  className?: string;
  showSafetyLabel?: boolean;
}) {
  const stateCopy = getStateCopy(state);
  const interfaceLanguage = useDocumentInterfaceLanguage();
  const accessibleCopy = getAccessibleAvatarCopy(interfaceLanguage, stateCopy);

  return (
    <div
      className={`${styles.doctorAvatar} ${styles[`doctorAvatar_${state}`]} ${
        className ?? ""
      }`}
      data-avatar-state={state}
      aria-label={accessibleCopy.label}
    >
      <div className={styles.avatarGlow} aria-hidden="true" />
      <Image
        className={styles.avatarPhoto}
        src="/virtual-doctor-avatar.png"
        alt={accessibleCopy.alt}
        width={642}
        height={914}
        priority
      />
      <span className={styles.avatarMouth} aria-hidden="true" />
      <span className={styles.avatarBlink} aria-hidden="true" />
      <span className={styles.avatarMicPulse} aria-hidden="true" />
      <span className={styles.avatarStatePill}>
        {stateCopy.zh}
        <small>{stateCopy.en}</small>
      </span>
      {showSafetyLabel ? (
        <span className={styles.avatarSafetyPill}>
          AI 醫療導航，不取代醫生診斷
          <small>AI healthcare navigation, not a replacement for doctor diagnosis</small>
        </span>
      ) : null}
    </div>
  );
}

function useDocumentInterfaceLanguage(): InterfaceLanguage {
  const [interfaceLanguage, setInterfaceLanguage] = useState<InterfaceLanguage>("zh");

  useEffect(() => {
    function syncLanguage() {
      setInterfaceLanguage(
        document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "zh",
      );
    }

    syncLanguage();

    const observer = new MutationObserver(syncLanguage);
    observer.observe(document.documentElement, {
      attributeFilter: ["lang"],
      attributes: true,
    });

    return () => observer.disconnect();
  }, []);

  return interfaceLanguage;
}

function getAccessibleAvatarCopy(
  interfaceLanguage: InterfaceLanguage,
  stateCopy: { zh: string; en: string },
) {
  if (interfaceLanguage === "en") {
    return {
      label: `Virtual AI healthcare guide avatar: ${stateCopy.en}`,
      alt: "Friendly virtual AI healthcare guide, not a real doctor",
    };
  }

  return {
    label: `虛擬 AI 醫療顧問頭像：${stateCopy.zh}`,
    alt: "友善的虛擬 AI 醫療顧問，不是真人醫生",
  };
}

function isEmergencyResult(result: AvatarResultLike | undefined) {
  if (!result) {
    return false;
  }

  if (result.urgency === "emergency") {
    return true;
  }

  return (
    typeof result.urgency === "object" &&
    (result.urgency?.level === 1 || result.urgency?.tone === "danger")
  );
}

function getStateCopy(state: DoctorAvatarState) {
  switch (state) {
    case "listening":
      return { zh: "正在聆聽", en: "Listening" };
    case "thinking":
      return { zh: "正在分析…", en: "Analyzing..." };
    case "speaking":
      return { zh: "正在解釋", en: "Speaking" };
    case "emergency":
      return { zh: "緊急優先", en: "Emergency first" };
    case "reassuring":
      return { zh: "安心跟進", en: "Reassuring" };
    case "idle":
    default:
      return { zh: "準備就緒", en: "Ready" };
  }
}
