# Hong Kong AI Healthcare & Insurance Navigation

A Hong Kong-focused AI healthcare guide and insurance navigation prototype.

The product posture is intentionally narrow: it helps users understand next steps,
possible care routes, insurance coverage categories, and escalation points. It is
not a doctor, insurer, broker, or licensed insurance intermediary.

## MVP Surface

- Bilingual Traditional Chinese-first intake for medical routing, insurance planning, and policy explanation.
- Safety-first triage with deterministic emergency red-flag handling before any future AI orchestration.
- Department and first-step routing with safe wording such as "possible department" and "if referred".
- Insurance guidance at coverage-category level only, with licensed-adviser escalation.
- Lightweight virtual healthcare guide state UI for idle, listening, analyzing, explaining, reassurance, and emergency states.
- Anonymous-first entry points with account-upgrade and memory-consent copy.
- Audit trail preview for classification, safety decision, disclaimer, and handoff logic.

## Privacy-First Memory

Memory is optional and consent-based. Users can start anonymously, turn save
history on or off, save a recommendation explicitly, and clear a saved session.

The current memory helpers are intentionally conservative:

- Conversation sessions use safe generic titles rather than raw user prompts.
- User free-text messages are replaced with safety-level placeholders before storage.
- Saved recommendations store structured summaries, urgency, type, and relevant care or coverage categories.
- Preferences are screened to avoid unsafe keys or values such as diagnoses, crisis details, HKID, policy numbers, and payment data.
- Memory summaries redact inferred sensitive medical detail before display.

The implementation lives in `src/lib/user-memory.ts`, with user-facing consent
copy in `src/components/memory/memory-consent-card.tsx`.

## Safety Rules

- Level 1 emergency signals stop intake and escalate to 999 or Accident & Emergency.
- Immediate self-harm, overdose, or suicide-risk wording is treated as Level 1 and escalates to 999 or Accident & Emergency.
- Level 2 same-day signals recommend same-day medical assessment.
- Level 3 non-urgent symptoms route to GP or family doctor first, with possible specialist follow-up.
- Level 4 planning questions cover prevention, insurance, claims, and document explanation.

The rule engine lives in `src/lib/navigation-engine.ts` and is covered by
`src/lib/navigation-engine.test.ts`.

## Safe Demo Prompts

Use these non-emergency examples when demoing or QA-testing the intake flow. They
exercise the main product modes without encouraging crisis roleplay as a first
interaction.

- Symptom check: `頭痛兩日、有少少發燒，應該點做？`
- Find department: `小朋友發燒出疹兩日，應該睇咩科？`
- Insurance guidance: `自僱、沒有僱主醫療，想了解保障類型。`
- Policy and claims: `想理解住院保單的不保事項、等候期和索償流程。`
- Wellness planning: `想建立每週運動習慣和飲食計劃，應該點開始？`

For emergency-path testing, prefer focused automated tests against the navigation
engine instead of placing crisis examples in first-run demo scripts.

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Verification

```bash
npm run lint
npm run test
npm run build
```

## Source Notes

The prototype copy uses the product brief plus official Hong Kong reference points:

- Hong Kong emergency assistance: [999 emergency hotline](https://www.police.gov.hk/ppp_en/contact_us.html).
- Hospital Authority public healthcare context: [Accident & Emergency services](https://www.ha.org.hk/visitor/ha_visitor_index.asp?Content_ID=10051&Dimension=1&Lang=ENG), [A&E department list](https://www.ha.org.hk/visitor/ha_visitor_index.asp?Content_ID=200246&lang=ENG), and [general out-patient clinics](https://www.ha.org.hk/visitor/ha_visitor_index.asp?Content_ID=10052&Dimension=1&Lang=ENG).
- VHIS as a Health Bureau policy initiative regulating individual indemnity hospital insurance plans: [About VHIS](https://www.vhis.gov.hk/en/about_us/index.html).
- GovHK notes qualifying VHIS premiums may be tax deductible subject to rules and limits: [Tax deduction for qualifying VHIS premiums](https://www.gov.hk/en/residents/taxes/salaries/allowances/deductions/vhis.htm).
