import { StockEntry, MaterialName } from '../types';

/**
 * Ensures strict day-to-day stock continuity across all plants and materials:
 * - Sorts dates chronologically for each (plant, material) pair.
 * - Enforces: Entry[T].opening = Entry[T - 1].closing
 * - Recalculates: Entry[T].closing = round(Entry[T].opening + Entry[T].inward - Entry[T].consumption)
 * - Returns a new list of all entries with complete continuity.
 */
export function cascadeStockContinuity(
  allEntries: StockEntry[],
  modifiedEntries?: StockEntry[]
): { updatedEntries: StockEntry[]; changedCount: number } {
  // Merge any modified entries into the master map
  const entryMap = new Map<string, StockEntry>();
  allEntries.forEach(e => entryMap.set(e.id, { ...e }));
  if (modifiedEntries) {
    modifiedEntries.forEach(e => entryMap.set(e.id, { ...e }));
  }

  // Group by plant_id and material
  const grouped = new Map<string, StockEntry[]>();
  entryMap.forEach(entry => {
    const key = `${entry.plant_id}__${entry.material}`;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(entry);
  });

  let changedCount = 0;
  const resultEntries: StockEntry[] = [];

  // For each plant + material sequence, sort by date ascending and cascade
  grouped.forEach((series) => {
    series.sort((a, b) => a.date.localeCompare(b.date));

    for (let i = 0; i < series.length; i++) {
      const current = series[i];
      let hasChanged = false;
      let newOpening = current.opening;

      if (i > 0) {
        const prev = series[i - 1];
        // Enforce: Today's Opening = Yesterday's Closing
        if (current.opening !== prev.closing) {
          newOpening = prev.closing;
          hasChanged = true;
        }
      }

      // Recalculate closing based on (opening + inward - consumption)
      const inward = Number(current.inward) || 0;
      const consumption = Number(current.consumption) || 0;
      const calculatedClosing = Math.round((newOpening + inward - consumption) * 10) / 10;

      if (hasChanged || current.closing !== calculatedClosing || current.opening !== newOpening) {
        const updated: StockEntry = {
          ...current,
          opening: newOpening,
          closing: calculatedClosing,
          updated_at: new Date().toISOString()
        };
        series[i] = updated;
        resultEntries.push(updated);
        changedCount++;
      } else {
        resultEntries.push(current);
      }
    }
  });

  return { updatedEntries: resultEntries, changedCount };
}

/**
 * Gets the most recent previous day's closing stock for a given plant, material, and date.
 */
export function getPreviousDayClosing(
  entries: StockEntry[],
  plantId: string,
  material: MaterialName,
  targetDate: string
): { closing: number; sourceDate: string | null } {
  const prior = entries.filter(
    e => e.plant_id === plantId && e.material === material && e.date < targetDate
  );

  if (prior.length === 0) {
    return { closing: 0, sourceDate: null };
  }

  prior.sort((a, b) => b.date.localeCompare(a.date));
  const latest = prior[0];
  return { closing: latest.closing, sourceDate: latest.date };
}
