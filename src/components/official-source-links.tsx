import { ExternalLink, Landmark } from "lucide-react";
import styles from "./official-source-links.module.css";

const officialSources = [
  {
    href: "https://www.gov.hk/en/nonresidents/visitinghk/usefulinfo/emergency.htm",
    titleZh: "999 緊急求助",
    titleEn: "999 emergency help",
    noteZh: "香港警察、消防或救護緊急求助資料。",
    noteEn: "Official Hong Kong emergency help information for police, fire, or ambulance assistance.",
  },
  {
    href: "https://www.ha.org.hk/visitor/ha_visitor_index.asp?Content_ID=10051&Dimension=1&Lang=ENG",
    titleZh: "醫管局急症室",
    titleEn: "Hospital Authority A&E",
    noteZh: "公立醫院急症服務概覽。",
    noteEn: "Hospital Authority overview of public Accident & Emergency services.",
  },
  {
    href: "https://www.vhis.gov.hk/en/",
    titleZh: "自願醫保計劃",
    titleEn: "Voluntary Health Insurance Scheme",
    noteZh: "香港政府自願醫保計劃官方網站。",
    noteEn: "Official Hong Kong Government VHIS website.",
  },
  {
    href: "https://www.gov.hk/en/residents/taxes/salaries/allowances/deductions/vhis.htm",
    titleZh: "自願醫保扣稅資料",
    titleEn: "VHIS tax deduction",
    noteZh: "GovHK 合資格自願醫保保費扣稅資料。",
    noteEn: "GovHK information on tax deductions for qualifying VHIS premiums.",
  },
];

export function OfficialSourceLinks() {
  return (
    <section className={styles.sources} aria-labelledby="official-source-links-title">
      <div className={styles.inner}>
        <div className={styles.heading}>
          <span className={styles.iconWrap}>
            <Landmark size={21} aria-hidden="true" />
          </span>
          <div>
            <p>官方參考 / Official references</p>
            <h2 id="official-source-links-title">核對安全及保險資料來源</h2>
            <span>
              These links are for source-checking only. They do not replace medical,
              insurance, legal, or tax advice.
            </span>
          </div>
        </div>

        <div className={styles.linkGrid}>
          {officialSources.map((source) => (
            <a
              className={styles.sourceLink}
              href={source.href}
              key={source.href}
              rel="noreferrer"
              target="_blank"
            >
              <span>
                <strong>{source.titleZh}</strong>
                <small>{source.titleEn}</small>
              </span>
              <span>
                {source.noteZh}
                <small>{source.noteEn}</small>
              </span>
              <ExternalLink size={17} aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
