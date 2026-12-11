/* Parses the plain-string props of the <Sorter> lesson exercise. Shared by the component and the content check. */
export function parseSorter(bins: string, items: string) {
  return {
    bins: bins.split('|').map((b) => b.trim()).filter(Boolean),
    items: items.split(/\s;\s/).map((raw) => raw.trim()).filter(Boolean).map((raw, i) => {
      const [left, why = ''] = raw.split('::');
      const eq = left.lastIndexOf('=');
      return { i, label: left.slice(0, eq).trim(), bin: Number(left.slice(eq + 1).trim()), why: why.trim() };
    }),
  };
}
