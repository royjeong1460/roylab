"use client";

import { useSyncExternalStore } from "react";
import { resolveDisplayLocale, type DisplayLocale } from "@/app/lib/locale";

const statusCopy: Record<
  DisplayLocale,
  {
    title: string;
    description: string;
  }
> = {
  ko: {
    title: "작은 실험실",
    description: "직접 만져 보고, 플레이하며 만들어 가는 Roy의 실험실입니다.",
  },
  en: {
    title: "Roy’s lab",
    description: "A portfolio for experiments, products, and work taking shape.",
  },
};

function subscribeToLanguageChange(onStoreChange: () => void) {
  window.addEventListener("languagechange", onStoreChange);

  return () => {
    window.removeEventListener("languagechange", onStoreChange);
  };
}

function getBrowserLocaleSnapshot() {
  const browserLanguages =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language;

  return resolveDisplayLocale(browserLanguages);
}

function getServerLocaleSnapshot(): DisplayLocale {
  return "en";
}

export function LocalizedStatusCard() {
  const locale = useSyncExternalStore(
    subscribeToLanguageChange,
    getBrowserLocaleSnapshot,
    getServerLocaleSnapshot,
  );
  const copy = statusCopy[locale];

  return (
    <section className="status-card" aria-label="roylab status">
      <p className="status-eyebrow">roylab</p>
      <h1>{copy.title}</h1>
      <p className="status-subcopy">{copy.description}</p>
      <a className="demo-card" href="/games/ball/">
        <strong>{locale === "ko" ? "볼 vs 볼" : "Ball vs Ball"}</strong>
        <span>{locale === "ko" ? "공 3개를 골라 배치하고 상대 팀과 자동 대결하세요." : "Pick three balls, set your formation, and watch the teams battle."}</span>
        <b>{locale === "ko" ? "경기장 입장 →" : "Enter the arena →"}</b>
      </a>
      <a className="demo-card" href="/planet-patchup/play/">
        <span className="demo-tag">FREE ZONE · 01</span>
        <strong>Planet Patchup</strong>
        <span>{locale === "ko" ? "폭파하고, 블랙홀로 모으고. 첫 구역을 청소해 보세요." : "Blast. Pull. Upgrade. Clean up the first zone."}</span>
        <b>{locale === "ko" ? "무료 데모 플레이 →" : "Play the free demo →"}</b>
      </a>
      <a href="/planet-patchup/">{locale === "ko" ? "모든 버전 · 테스트 목록 →" : "All versions & experiments →"}</a>
    </section>
  );
}
