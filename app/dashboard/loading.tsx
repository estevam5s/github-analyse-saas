/** Esqueleto da tela enquanto o GitHub responde. */
export default function Carregando() {
  return (
    <div role="status" aria-label="Carregando">
      <div className="flex justify-between"><div className="pn-esq h-8 w-48" /><div className="pn-esq h-8 w-36" /></div>
      <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="pn-esq h-[82px]" />)}</div>
      <div className="mt-3 grid gap-3 xl:grid-cols-3"><div className="pn-esq h-[340px] xl:col-span-2" /><div className="pn-esq h-[340px]" /></div>
      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="pn-esq h-[280px]" />)}</div>
    </div>
  );
}
