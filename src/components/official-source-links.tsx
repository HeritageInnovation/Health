"use client";

import { ExternalLink, Landmark } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./official-source-links.module.css";

type InterfaceLanguage = "zh" | "en";

const officialSources = [
  {
    hrefZh: "https://www.gov.hk/tc/nonresidents/visitinghk/usefulinfo/emergency.htm",
    hrefEn: "https://www.gov.hk/en/nonresidents/visitinghk/usefulinfo/emergency.htm",
    titleZh: "999 緊急求助",
    titleEn: "999 emergency help",
    noteZh: "香港警察、消防或救護緊急求助資料。",
    noteEn: "Official Hong Kong emergency help information for police, fire, or ambulance assistance.",
  },
  {
    hrefZh: "https://www.ha.org.hk/visitor/ha_visitor_index.asp?Content_ID=10051&Lang=CH",
    hrefEn: "https://www.ha.org.hk/visitor/ha_visitor_index.asp?Content_ID=10051&Lang=ENG",
    titleZh: "醫管局急症室",
    titleEn: "Hospital Authority A&E",
    noteZh: "公立醫院急症服務概覽。",
    noteEn: "Hospital Authority overview of public Accident & Emergency services.",
  },
  {
    hrefZh: "https://www.ha.org.hk/visitor/ha_visitor_index.asp?Content_ID=200246&lang=CH",
    hrefEn: "https://www.ha.org.hk/visitor/ha_visitor_index.asp?Content_ID=200246&lang=ENG",
    titleZh: "急症室名單",
    titleEn: "A&E department list",
    noteZh: "醫管局公立醫院急症室位置及服務資料。",
    noteEn: "Hospital Authority list of public A&E departments and service details.",
  },
  {
    hrefZh: "https://www.ha.org.hk/visitor/ha_visitor_index.asp?Content_ID=10052&Dimension=1&Lang=CH",
    hrefEn: "https://www.ha.org.hk/visitor/ha_visitor_index.asp?Content_ID=10052&Dimension=1&Lang=ENG",
    titleZh: "普通科門診診所",
    titleEn: "Family Medicine Clinics",
    noteZh: "醫管局普通科門診及家庭醫學診所服務資料。",
    noteEn: "Hospital Authority service information for Family Medicine Clinics.",
  },
  {
    hrefZh: "https://www.vhis.gov.hk/tc/",
    hrefEn: "https://www.vhis.gov.hk/en/",
    titleZh: "自願醫保計劃",
    titleEn: "Voluntary Health Insurance Scheme",
    noteZh: "香港政府自願醫保計劃官方網站。",
    noteEn: "Official Hong Kong Government VHIS website.",
  },
  {
    hrefZh: "https://www.gov.hk/tc/residents/taxes/salaries/allowances/deductions/vhis.htm",
    hrefEn: "https://www.gov.hk/en/residents/taxes/salaries/allowances/deductions/vhis.htm",
    titleZh: "自願醫保扣稅資料",
    titleEn: "VHIS tax deduction",
    noteZh: "GovHK 合資格自願醫保保費扣稅資料。",
    noteEn: "GovHK information on tax deductions for qualifying VHIS premiums.",
  },
];

const sourceCopy: Record<
  InterfaceLanguage,
  { eyebrow: string; heading: string; note: string }
> = {
  zh: {
    eyebrow: "官方參考",
    heading: "核對安全及保險資料來源",
    note: "本連結僅供核對資料來源之用，並不代替醫療、保險、法律或稅務建議。",
  },
  en: {
    eyebrow: "Official references",
    heading: "Verify safety and insurance sources",
    note: "These links are for source-checking only. They do not replace medical, insurance, legal, or tax advice.",
  },
};

function getDocumentLanguage(): InterfaceLanguage {
  return document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "zh";
}

export function OfficialSourceLinks({ lang }: { lang?: InterfaceLanguage }) {
  const [documentLanguage, setDocumentLanguage] = useState<InterfaceLanguage>("zh");

  useEffect(() => {
    if (lang) {
      return;
    }

    const updateLanguage = () => setDocumentLanguage(getDocumentLanguage());
    updateLanguage();

    const observer = new MutationObserver(updateLanguage);
    observer.observe(document.documentElement, {
      attributeFilter: ["lang"],
      attributes: true,
    });

    return () => observer.disconnect();
  }, [lang]);

  const activeLanguage = lang ?? documentLanguage;
  const isZh = activeLanguage === "zh";
  const copy = sourceCopy[activeLanguage];

  return (
    <section className={styles.sources} aria-labelledby="official-source-links-title">
      <div className={styles.inner}>
        <div className={styles.heading}>
          <span className={styles.iconWrap}>
            <Landmark size={21} aria-hidden="true" />
          </span>
          <div>
            <p>{copy.eyebrow}</p>
            <h2 id="official-source-links-title">{copy.heading}</h2>
            <span>{copy.note}</span>
          </div>
        </div>

        <div className={styles.linkGrid}>
          {officialSources.map((source) => {
            const href = isZh ? source.hrefZh : source.hrefEn;
            const title = isZh ? source.titleZh : source.titleEn;
            const note = isZh ? source.noteZh : source.noteEn;

            return (
              <a
                className={styles.sourceLink}
                href={href}
                key={source.titleEn}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span>
                  <strong>{title}</strong>
                </span>
                <span>{note}</span>
                <ExternalLink size={17} aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
