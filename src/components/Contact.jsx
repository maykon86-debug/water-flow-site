import { useLayoutEffect, useRef, useState } from "react";
import { gsap, revealOnScroll } from "../motion";
import { imageAsset, whatsappUrl } from "../content";

export default function Contact({ motion }) {
  const [capacity, setCapacity] = useState(5);
  const root = useRef(null);
  useLayoutEffect(() => {
    if (!motion) return;
    const context = gsap.context(() => {
      gsap.from(".contact-title .word", {
        opacity: 0,
        yPercent: 105,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
      });
      revealOnScroll(
        root.current.querySelectorAll(
          ".section-topline, .product-portrait, .contact-choice, .footer, .asset-note",
        ),
      );
    }, root);
    return () => context.revert();
  }, [motion]);
  return (
    <section className="contact" id="sua-waterflow" ref={root} tabIndex="-1">
      <div className="section-topline">
        <span className="micro">03 — Seu próximo destino</span>
      </div>
      <h2 className="contact-title">
        <span className="line">
          <span className="word">Seu próximo destino</span>
        </span>
        <span className="line">
          <em className="word">começa aqui.</em>
        </span>
      </h2>
      <div className="contact-layout">
        <figure className="product-portrait">
          <div className="product-image">
            <img
              src={imageAsset("product.png")}
              width="320"
              height="320"
              alt="Imagem original da ducha Waterflow: reservatório branco, alça azul e esguicho preto."
              loading="lazy"
            />
          </div>
          <figcaption>Waterflow · Ducha portátil</figcaption>
        </figure>
        <div className="contact-choice">
          <p className="micro">Encontre a sua Waterflow</p>
          <div
            className="capacities"
            role="group"
            aria-label="Capacidade desejada"
          >
            {[5, 8, 10].map((size) => (
              <button
                className={capacity === size ? "selected" : ""}
                onClick={() => setCapacity(size)}
                key={size}
                aria-pressed={capacity === size}
                aria-label={`${size} litros`}
              >
                <span className="capacity-value" aria-hidden="true">
                  <span className="capacity-number">{size}</span>
                  <span className="capacity-unit">L</span>
                </span>
              </button>
            ))}
          </div>
          <p className="contact-description">
            Consulte modelos e valores pelo WhatsApp.
          </p>
          <a
            className="pill primary"
            href={whatsappUrl(capacity)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Conversar sobre a Waterflow <span aria-hidden="true">↗</span>
            <span className="sr-only">
              {" "}
              de {capacity} litros, abre WhatsApp em nova aba
            </span>
          </a>
          <p className="contact-phone">Atendimento direto · (41) 99176-1003</p>
        </div>
      </div>
      <footer className="footer">
        <a className="footer-brand" href="#inicio">
          <img src={imageAsset("brand.webp")} alt="" width="66" height="66" />
          <span>Waterflow</span>
        </a>
        <p>Água. Liberdade. Natureza.</p>
        <a className="back-top" href="#inicio">
          Voltar ao início <span aria-hidden="true">↑</span>
        </a>
      </footer>
      <p className="asset-note">
        Cenários e composição da abertura são imagens ilustrativas geradas. A
        imagem do produto nesta seção foi fornecida pela Waterflow.
      </p>
    </section>
  );
}
