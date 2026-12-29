"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IconeWhatsapp } from "@/components/icones";
import { useLoja } from "@/lib/loja";
import { banners, grupoClientes } from "@/lib/config";

/**
 * Banners do topo, em foto ou vídeo (sem som). No celular é um carrossel: a foto passa para a próxima depois de 5 segundos
 * e o vídeo, quando acaba. No computador aparecem três por vez. Só toca o vídeo que está na tela.
 * Embaixo, o convite para o grupo de clientes no WhatsApp (só no catálogo da loja, não no das revendedoras).
 */
export function Banners({ soGrupo = false }: { soGrupo?: boolean }) {
  const { base, revendedora } = useLoja();
  const trilho = useRef<HTMLDivElement>(null);
  const [atual, setAtual] = useState(0);

  // Toca o vídeo que aparece na tela e pausa os outros
  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) v.play().catch(() => {});
          else v.pause();
        }),
      { threshold: 0.6 },
    );
    el.querySelectorAll("video").forEach((v) => observer.observe(v));
    return () => observer.disconnect();
  }, []);

  // Banner de foto: passa para o próximo depois de 5 segundos (o de vídeo passa quando o vídeo acaba)
  useEffect(() => {
    if (banners[atual]?.video) return;
    const id = setInterval(() => {
      const el = trilho.current;
      if (!el || el.scrollWidth <= el.clientWidth + 1) return;
      const fim = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      el.scrollTo({ left: fim ? 0 : el.scrollLeft + el.clientWidth, behavior: "smooth" });
    }, 5000);
    return () => clearInterval(id);
  }, [atual]);

  function acabou(v: HTMLVideoElement, i: number) {
    const el = trilho.current;
    const carrossel = el && el.scrollWidth > el.clientWidth + 1;
    if (el && carrossel) {
      const proximo = (i + 1) % banners.length;
      el.scrollTo({ left: proximo * el.clientWidth, behavior: "smooth" });
      // Se o próximo já estava na tela, o observador não avisa: toca de novo daqui
      v.currentTime = 0;
    } else {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
  }

  return (
    <>
      {/* soGrupo: na Black Friday só fica o banner da Black (pedido da dona, 27/11/2026), sem estes */}
      {!soGrupo && (
      <section className="relative md:mx-auto md:max-w-5xl md:px-4 md:pt-4">
        <div
          ref={trilho}
          onScroll={(e) => setAtual(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] md:gap-3"
        >
          {banners.map((b, i) => (
            <Link
              key={b.capa}
              href={`${base}/produto/${b.produto}`}
              aria-label={b.alt}
              className="relative aspect-[4/5] w-full shrink-0 snap-start overflow-hidden md:w-[calc((100%-1.5rem)/3)] md:rounded-lg"
            >
              {b.video ? (
                <video
                  src={b.video}
                  poster={b.capa}
                  muted
                  playsInline
                  autoPlay={i === 0}
                  preload={i === 0 ? "auto" : "metadata"}
                  onEnded={(e) => acabou(e.currentTarget, i)}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={b.capa}
                  alt={b.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </Link>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2 md:hidden">
          {banners.map((b, i) => (
            <span
              key={b.capa}
              className={`size-2.5 rounded-full border border-white ${i === atual ? "bg-dourado" : "bg-white/70"}`}
            />
          ))}
        </div>
      </section>
      )}
      {!revendedora && (
        <div className="px-4 pt-4 text-center">
          <a
            href={grupoClientes}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white shadow"
          >
            <IconeWhatsapp className="size-5" />
            Entre no grupo de clientes
          </a>
        </div>
      )}
    </>
  );
}
