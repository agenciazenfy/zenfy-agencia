/** Transição suave entre páginas (CSS puro: começa no primeiro paint, sem esperar o JavaScript). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
