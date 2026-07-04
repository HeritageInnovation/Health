import { describe, expect, it } from "vitest";
import { analyzeIntake } from "./navigation-engine";
import {
  INSURANCE_SAFETY_DISCLAIMER,
  MEDICAL_SAFETY_DISCLAIMER,
} from "./safety-copy";
import { saveRecommendation, type MemoryClient } from "./user-memory";

describe("saved recommendation summaries", () => {
  it("stores recommendation-oriented English summaries for medical guidance", async () => {
    const recommendation = analyzeIntake(
      "medical",
      "我皮膚痕咗兩個星期，應該睇咩醫生？",
    );
    const { client, getInsertedPayload } = createSavedRecommendationClient();

    await saveRecommendation("user-1", "session-1", recommendation, client);

    const payload = getInsertedPayload();
    expect(payload.summary_en).not.toBe(MEDICAL_SAFETY_DISCLAIMER);
    expect(payload.summary_en).toContain("Non-urgent symptom navigation");
    expect(payload.summary_en).toContain("Level 3");
    expect(payload.summary_en).toContain("Family Medicine");
    expect(payload.summary_zh).toContain(recommendation.nextAction);
    expect(payload).toEqual(
      expect.objectContaining({
        recommendation_type: "department",
        urgency: recommendation.urgency.label,
        requires_human_review: false,
      }),
    );
  });

  it("stores recommendation-oriented English summaries for insurance guidance", async () => {
    const recommendation = analyzeIntake(
      "insurance",
      "我 35 歲，自僱，住香港，沒有僱主醫療，應該買咩保險？",
    );
    const { client, getInsertedPayload } = createSavedRecommendationClient();

    await saveRecommendation("user-1", null, recommendation, client);

    const payload = getInsertedPayload();
    expect(payload.summary_en).not.toBe(INSURANCE_SAFETY_DISCLAIMER);
    expect(payload.summary_en).toContain("Insurance planning");
    expect(payload.summary_en).toContain("Level 4");
    expect(payload.summary_en).toContain("Licensed insurance adviser");
    expect(payload.summary_en).toContain("自願醫保");
    expect(payload).toEqual(
      expect.objectContaining({
        recommendation_type: "insurance",
        urgency: recommendation.urgency.label,
        requires_human_review: true,
      }),
    );
  });
});

function createSavedRecommendationClient() {
  let insertedPayload: Record<string, unknown> | null = null;

  const client = {
    from(table: string) {
      if (table !== "saved_recommendations") {
        throw new Error(`Unexpected table ${table}`);
      }

      return {
        insert(payload: Record<string, unknown>) {
          insertedPayload = payload;

          return {
            select() {
              return {
                single: async () => ({ data: payload, error: null }),
              };
            },
          };
        },
      };
    },
  } as unknown as MemoryClient;

  return {
    client,
    getInsertedPayload() {
      if (!insertedPayload) {
        throw new Error("Expected a saved recommendation payload.");
      }

      return insertedPayload;
    },
  };
}
