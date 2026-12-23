import type { LabTestCatalogItem, MedicineCatalogItem, Patient } from "@/types/hospital";

/**
 * Smart ranked search for Lab Tests:
 * Supports typing shortcuts like "cue", "cbc", "lft" OR 1-3 leading letters
 * of the test name. Exact shortcut match always rises to the very top!
 */
export function searchLabTests(
  catalog: LabTestCatalogItem[],
  rawQuery: string,
  limit = 12
): LabTestCatalogItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return catalog.slice(0, limit);

  const scored: { item: LabTestCatalogItem; score: number }[] = [];

  for (const item of catalog) {
    const code = item.code.toLowerCase();
    const name = item.name.toLowerCase();
    const category = item.category.toLowerCase();
    const words = name.split(/[\s\-(),/]+/).filter(Boolean);
    const acronym = words.map((w) => w[0]).join("");

    let score = 0;

    if (code === q) {
      score = 1000;
    } else if (code.startsWith(q)) {
      score = 850 - code.length;
    } else if (acronym === q) {
      score = 780;
    } else if (acronym.startsWith(q)) {
      score = 700;
    } else if (name.startsWith(q)) {
      score = 620;
    } else if (words.some((w) => w.startsWith(q))) {
      score = 520;
    } else if (code.includes(q)) {
      score = 400;
    } else if (name.includes(q)) {
      score = 300;
    } else if (category.startsWith(q)) {
      score = 200;
    } else if (category.includes(q)) {
      score = 120;
    }

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.item.name.localeCompare(b.item.name);
  });

  return scored.slice(0, limit).map((s) => s.item);
}

/**
 * Smart alphabetical autocomplete for Pharmacy medicines:
 * Matches name prefix, name substring, form ("tab", "syrup"), or composition.
 * Always displays prefix matches first in strict A->Z order, followed by
 * remaining matches in strict A->Z order.
 */
export function searchMedicines(
  catalog: MedicineCatalogItem[],
  rawQuery: string,
  limit = 16
): MedicineCatalogItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return [...catalog]
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, limit);
  }

  const prefixMatches: MedicineCatalogItem[] = [];
  const otherMatches: MedicineCatalogItem[] = [];

  for (const item of catalog) {
    const name = item.name.toLowerCase();
    const form = item.form.toLowerCase();
    const comp = item.composition.toLowerCase();

    if (name.startsWith(q)) {
      prefixMatches.push(item);
    } else if (
      name.includes(q) ||
      form.startsWith(q) ||
      form.includes(q) ||
      comp.includes(q)
    ) {
      otherMatches.push(item);
    }
  }

  prefixMatches.sort((a, b) => a.name.localeCompare(b.name));
  otherMatches.sort((a, b) => a.name.localeCompare(b.name));

  return [...prefixMatches, ...otherMatches].slice(0, limit);
}

/**
 * Search patients prioritizing exact 6-digit Ref. No match on top.
 */
export function searchPatients(
  patients: Patient[],
  rawQuery: string
): Patient[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return [...patients].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const scored: { patient: Patient; score: number }[] = [];

  for (const p of patients) {
    const ref = p.refNo.toLowerCase();
    const name = p.name.toLowerCase();
    const phone = p.phone.toLowerCase();

    let score = 0;
    if (ref === q) score = 1000;
    else if (ref.startsWith(q)) score = 850;
    else if (ref.includes(q)) score = 600;
    else if (phone.startsWith(q) || phone.includes(q)) score = 450;
    else if (name.startsWith(q)) score = 350;
    else if (name.includes(q)) score = 200;

    if (score > 0) scored.push({ patient: p, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return new Date(b.patient.createdAt).getTime() - new Date(a.patient.createdAt).getTime();
  });

  return scored.map((s) => s.patient);
}
