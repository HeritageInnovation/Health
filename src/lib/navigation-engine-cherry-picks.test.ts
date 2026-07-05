import { describe, expect, it } from "vitest";
import { analyzeIntake } from "./navigation-engine";
import {
  EMERGENCY_ESCALATION_COPY,
  INSURANCE_SAFETY_DISCLAIMER,
  MEDICAL_SAFETY_DISCLAIMER,
} from "./safety-copy";

describe("navigation engine cherry-picked conflict resolutions", () => {
  it("escalates local Hong Kong chest symptom phrasing", () => {
    const result = analyzeIntake("medical", "我心口痛同胸悶，應該去邊？");

    expect(result.mode).toBe("medical");
    expect(result.urgency.level).toBe(1);
    expect(result.questions).toHaveLength(0);
    expect(result.escalation).toBe(EMERGENCY_ESCALATION_COPY);
    expect(result.matchedSignals).toEqual(
      expect.arrayContaining(["心口痛", "胸悶", "應該去邊"]),
    );
  });

  it("escalates blue lips and one-sided stroke-like wording", () => {
    const blueLips = analyzeIntake("medical", "小朋友突然嘴唇發紫，應該點做？");
    const strokeLike = analyzeIntake("medical", "我突然半邊身麻痺，口齒不清，應該點做？");

    expect(blueLips.urgency.level).toBe(1);
    expect(blueLips.matchedSignals).toEqual(expect.arrayContaining(["嘴唇發紫"]));
    expect(strokeLike.urgency.level).toBe(1);
    expect(strokeLike.matchedSignals).toEqual(
      expect.arrayContaining(["半邊身麻痺", "口齒不清"]),
    );
  });

  it("refines severe allergy matching without escalating mild allergic rash wording", () => {
    const severe = analyzeIntake(
      "medical",
      "My throat is swelling after an allergic reaction. What should I do?",
    );
    const mild = analyzeIntake(
      "medical",
      "I think I had an allergic reaction to a cream and now have an itchy rash.",
    );

    expect(severe.urgency.level).toBe(1);
    expect(severe.matchedSignals).toEqual(expect.arrayContaining(["throat is swelling"]));
    expect(mild.urgency.level).toBe(3);
    expect(mild.escalation).not.toBe(EMERGENCY_ESCALATION_COPY);
  });

  it("escalates fever with stiff neck only when both signals are present", () => {
    const emergency = analyzeIntake("medical", "我發燒同頸硬，應該點做？");
    const nonEmergency = analyzeIntake("medical", "I slept badly and my neck is stiff after exercise.");

    expect(emergency.urgency.level).toBe(1);
    expect(emergency.matchedSignals).toEqual(expect.arrayContaining(["發燒", "頸硬"]));
    expect(nonEmergency.urgency.level).not.toBe(1);
  });

  it("routes pregnancy and infant red flags conservatively", () => {
    const pregnancyBleeding = analyzeIntake("medical", "我懷孕中而家大量陰道出血，應該點做？");
    const fetalMovement = analyzeIntake("medical", "我懷孕36週，今日胎動減少，應該睇咩科？");
    const infantFever = analyzeIntake("medical", "BB 發燒同好冇精神，應該點做？");

    expect(pregnancyBleeding.urgency.level).toBe(1);
    expect(pregnancyBleeding.questions).toHaveLength(0);
    expect(fetalMovement.urgency.level).toBe(2);
    expect(fetalMovement.possibleDepartments.join(" ")).toContain("Obstetrics");
    expect(infantFever.urgency.level).toBe(2);
    expect(infantFever.possibleDepartments.join(" ")).toContain("兒科");
  });

  it("escalates burn, electric-shock, and active personal-safety wording", () => {
    const burn = analyzeIntake("medical", "小朋友俾滾水嚴重燙傷，應該點做？");
    const shock = analyzeIntake(
      "insurance",
      "I had an electric shock and feel confused. Will insurance cover A&E?",
    );
    const personalSafety = analyzeIntake(
      "insurance",
      "My partner hit me and I am not safe at home right now. Will my insurance cover care?",
    );

    expect(burn.urgency.level).toBe(1);
    expect(shock.urgency.level).toBe(1);
    expect(personalSafety.urgency.level).toBe(1);
    expect(personalSafety.disclaimer).toBe(MEDICAL_SAFETY_DISCLAIMER);
  });

  it("keeps historical or generic coverage questions in planning mode", () => {
    const burnScar = analyzeIntake("policy", "Does my policy cover treatment for old burn scars?");
    const domesticViolencePlanning = analyzeIntake(
      "insurance",
      "想了解家庭暴力受害者可用的社區支援和保險安排。",
    );

    expect(burnScar.urgency.level).toBe(4);
    expect(burnScar.escalation).toContain(INSURANCE_SAFETY_DISCLAIMER);
    expect(domesticViolencePlanning.urgency.level).toBe(4);
    expect(domesticViolencePlanning.escalation).not.toBe(EMERGENCY_ESCALATION_COPY);
  });
});
