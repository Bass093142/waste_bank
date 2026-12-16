export interface EcoLevelInfo {
  level: number;
  rankId: 1 | 2 | 3 | 4 | 5;
  title: string;
  titleEn: string;
  nextTarget: number | null;
  progressPercent: number;
}

export function getEcoLevel(ecoKgOrScore: number): EcoLevelInfo {
  const c = Number.isFinite(ecoKgOrScore) ? Math.max(0, ecoKgOrScore) : 0;

  if (c >= 300) {
    return {
      level: 5,
      rankId: 5,
      title: "มหาตำนานรักษ์โลก (Celestial)",
      titleEn: "Celestial Legend (LV.5)",
      nextTarget: null,
      progressPercent: 100,
    };
  }
  if (c >= 100) {
    return {
      level: 4,
      rankId: 4,
      title: "ระดับสูงสุด (Legend)",
      titleEn: "Legend Rank (LV.4)",
      nextTarget: 300,
      progressPercent: Math.min(100, Math.round(((c - 100) / 200) * 100)),
    };
  }
  if (c >= 50) {
    return {
      level: 3,
      rankId: 3,
      title: "ระดับเชี่ยวชาญ (Expert)",
      titleEn: "Expert Rank (LV.3)",
      nextTarget: 100,
      progressPercent: Math.min(100, Math.round(((c - 50) / 50) * 100)),
    };
  }
  if (c >= 10) {
    return {
      level: 2,
      rankId: 2,
      title: "ระดับมือโปร (Pro)",
      titleEn: "Pro Rank (LV.2)",
      nextTarget: 50,
      progressPercent: Math.min(100, Math.round(((c - 10) / 40) * 100)),
    };
  }
  return {
    level: 1,
    rankId: 1,
    title: "ผู้เริ่มต้น (Seedling)",
    titleEn: "Seedling (LV.1)",
    nextTarget: 10,
    progressPercent: Math.min(100, Math.round((c / 10) * 100)),
  };
}

export function formatTHB(amount: number): string {
  return (Number(amount) || 0).toLocaleString("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatWeight(kg: number): string {
  return (Number(kg) || 0).toLocaleString("th-TH", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });
}

export function formatThaiDateTime(isoString?: string | null): string {
  if (!isoString) return "-";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString);
  return d.toLocaleString("th-TH", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
