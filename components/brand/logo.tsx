// Logo do GitAnalytica: um nó de commit metade aceso, metade invertido dentro de uma placa
// ("metade código, metade métrica"). Arte-mestre em brand/simbolo.svg; guia em brand/README.md.
const ESQ = "M128 68A60 60 0 0 0 128 188L128 156A28 28 0 0 1 128 100Z M42 114H68V142H42A14 14 0 0 1 42 114Z";
const DIR = "M128 32H192A32 32 0 0 1 224 64V192A32 32 0 0 1 192 224H128Z M128 68A60 60 0 0 1 128 188L128 156A28 28 0 0 0 128 100Z M188 114H196A14 14 0 0 1 196 142H188Z";

export const MARCA = { nome: "GitAnalytica", tinta: "#0E1116", menta: "#3DD6A3", verde: "#0F8A62" } as const;

/** Só o símbolo. `cor` pinta as duas metades; `cores` permite pintar a esquerda e a placa separadas. */
export function LogoSimbolo({ className = "size-7", cor, cores, titulo }: { className?: string; cor?: string; cores?: [string, string]; titulo?: string }) {
  const [a, b] = cores ?? [cor ?? "currentColor", cor ?? "currentColor"];
  return (
    <svg viewBox="0 0 256 256" className={className} role={titulo ? "img" : undefined} aria-hidden={titulo ? undefined : true} aria-label={titulo}>
      <path d={ESQ} fill={a} />
      <path d={DIR} fill={b} fillRule="evenodd" />
    </svg>
  );
}

/** Ícone de aplicativo: placa escura com o símbolo em menta (favicon, barra lateral, avatar). */
export function LogoIcone({ className = "size-9", raio = "rounded-[28%]" }: { className?: string; raio?: string }) {
  return (
    <span className={`inline-grid shrink-0 place-items-center bg-[#0E1116] ${raio} ${className}`} aria-hidden>
      <LogoSimbolo className="size-[82%]" cor="#3DD6A3" />
    </span>
  );
}
