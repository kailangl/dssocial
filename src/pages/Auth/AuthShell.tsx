import type { ReactNode } from "react";

export function AuthShell({
  sideTitle,
  sideDescription,
  sideItems,
  illustration,
  sidePosition,
  children,
}: {
  sideTitle: ReactNode;
  sideDescription: string;
  sideItems: string[];
  illustration: string;
  sidePosition: "left" | "right";
  children: ReactNode;
}) {
  // Painel visual (somente a partir de 1024px). Ocupa exatamente a altura da tela e fica
  // fixo enquanto o formulário rola. Os textos usam o espaço de que precisam e a
  // ilustração ocupa apenas o espaço restante (nunca invade os textos nem sai do painel).
  const side = (
    <section
      className={`relative hidden overflow-hidden bg-[#07132f] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-1/2 lg:shrink-0 ${
        sidePosition === "left" ? "lg:rounded-r-[72px]" : "lg:rounded-l-[72px]"
      }`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(119,0,255,.58),transparent_34%),radial-gradient(circle_at_92%_92%,rgba(121,0,255,.62),transparent_38%)]" />

      <div className="absolute inset-0 bg-gradient-to-br from-[#28105f]/75 via-[#07132f]/20 to-[#17083d]/70" />

      <div className="auth-side-content relative z-10 flex h-full w-full flex-col justify-center px-10 pt-12 xl:px-14">
        <div className="shrink-0">
          <h2 className="max-w-[600px] text-4xl font-bold leading-[1.05] tracking-tight text-white xl:text-[54px]">
            {sideTitle}
          </h2>

          <p className="mt-7 max-w-[590px] text-lg leading-relaxed text-white/80">
            {sideDescription}
          </p>

          <ul className="mt-7 space-y-5 text-lg text-white/90">
            {sideItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        {/* A área da ilustração encolhe quando falta altura (min-h-0) e a imagem se
            ajusta a ela (max-h-full), mantendo a proporção. A parte inferior
            transparente do PNG funciona como margem até a borda do painel. */}
        <div className="auth-illustration-area flex min-h-0 shrink basis-auto items-end justify-center pt-6">
          <img
            src={illustration}
            alt=""
            className="auth-illustration h-auto max-h-full w-auto min-w-0 max-w-[min(100%,560px)] object-contain object-bottom xl:max-w-[min(100%,620px)]"
          />
        </div>
      </div>
    </section>
  );

  const form = (
    <section className="flex min-h-screen w-full items-center justify-center overflow-y-auto bg-[#080b11] px-6 py-12 lg:w-1/2 lg:px-12">
      <div className="w-full">{children}</div>
    </section>
  );

  return (
    <main className="min-h-screen bg-[#080b11] text-white">
      <style>{`
                @keyframes authFloat {
                    0%, 100% {
                        transform: translate3d(0, 0, 0);
                    }

                    50% {
                        transform: translate3d(0, -8px, 0);
                    }
                }

                @keyframes authEnter {
                    from {
                        opacity: 0;
                        transform: translate3d(0, 16px, 0) scale(.97);
                    }

                    to {
                        opacity: 1;
                        transform: translate3d(0, 0, 0) scale(1);
                    }
                }

                .auth-illustration {
                    animation:
                        authEnter .7s ease-out,
                        authFloat 5s ease-in-out 0.7s infinite;
                    will-change: transform;
                }

                @media (prefers-reduced-motion: reduce) {
                    .auth-illustration {
                        animation: none;
                    }
                }

                /* Monitores grandes (2K ou mais): ilustração maior; a altura continua
                   limitada ao espaço livre abaixo dos textos. */
                @media (min-width: 2000px) and (min-height: 1200px) {
                    .auth-illustration {
                        max-width: min(100%, 760px);
                    }
                }

                /* Telas baixas: menos espaço acima do título. */
                @media (max-height: 760px) and (min-width: 1024px) {
                    .auth-side-content {
                        padding-top: 2rem;
                    }
                }

                /* Altura insuficiente para uma ilustração legível: o painel mostra só os
                   textos, centralizados. */
                @media (max-height: 640px) and (min-width: 1024px) {
                    .auth-illustration-area {
                        display: none;
                    }

                    .auth-side-content {
                        padding-bottom: 2rem;
                    }
                }
            `}</style>

      <div className="flex min-h-screen w-full">
        {sidePosition === "left" ? (
          <>
            {side}
            {form}
          </>
        ) : (
          <>
            {form}
            {side}
          </>
        )}
      </div>
    </main>
  );
}
