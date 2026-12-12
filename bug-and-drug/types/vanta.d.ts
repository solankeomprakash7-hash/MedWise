declare module 'vanta/dist/vanta.cells.min' {
  type VantaEffect = { destroy: () => void; resize?: () => void };
  const CELLS: (opts: Record<string, unknown>) => VantaEffect;
  export default CELLS;
}
