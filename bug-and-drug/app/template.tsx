/* Re-mounts on every page change, so each page's content rises in once. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
