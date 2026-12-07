import { useLayoutEffect, useRef, useState } from "react";
import { gsap, revealOnScroll } from "../motion";

const steps = [
  ["Bombeie.", "O movimento da sua mão aciona a bomba."],
  ["Crie pressão.", "É a pressão manual que faz a água sair."],
  ["Aperte. Refresque.", "Acione o esguicho e aproveite sua pausa."],
];

function ShowerDrawing({ drawing }) {
  return (
    <svg
      ref={drawing}
      className="shower-drawing"
      viewBox="0 0 520 570"
      role="img"
      aria-labelledby="drawing-title drawing-description"
    >
      <title id="drawing-title">
        Funcionamento da ducha portátil Waterflow
      </title>
      <desc id="drawing-description">
        Ilustração esquemática externa. A alça bombeia manualmente e o esguicho
        libera água.
      </desc>
      <defs>
        <clipPath id="tank-clip">
          <path d="M159 197Q139 215 138 249V451Q137 491 161 493L177 487L196 501L218 488L239 497Q266 496 267 455V247Q266 214 244 199L223 184H180Z" />
        </clipPath>
      </defs>
      <g
        className="drawing-base"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="202" cy="514" rx="115" ry="9" strokeOpacity=".15" />
        <path
          d="M159 197Q139 215 138 249V451Q137 491 161 493L177 487L196 501L218 488L239 497Q266 496 267 455V247Q266 214 244 199L223 184H180Z"
          fill="var(--paper)"
        />
        <g clipPath="url(#tank-clip)" stroke="none">
          <path
            className="water-level"
            d="M130 386Q172 371 205 388T279 384V510H130Z"
            fill="var(--water)"
            opacity=".23"
          />
        </g>
        <path d="M161 139H244Q244 166 223 179V186H181V179Q158 164 161 139Z" />
        <g className="pump-handle">
          <path
            d="M174 139V115Q174 104 186 104H219Q231 104 231 115V139M182 139V117H223V139"
            stroke="var(--blue)"
            strokeWidth="3"
          />
        </g>
        <path
          d="M242 195L254 154L278 143M253 139L282 126L294 151L268 164ZM284 123L297 118L311 150L298 155Z"
          fill="var(--paper)"
        />
        <path
          className="sprayer-trigger"
          d="M264 158L253 177L245 174"
          strokeWidth="3"
        />
        <path
          d="M150 207V181H162V202M147 180H165M156 181V171M150 171H163"
          stroke="var(--blue)"
        />
        <circle cx="202" cy="294" r="35" stroke="var(--blue)" />
        <path
          d="M175 299Q192 267 211 281Q221 296 204 294Q210 284 199 287Q187 310 174 307M184 312Q213 292 228 302"
          stroke="var(--blue)"
          strokeWidth="2"
        />
        <path
          d="M158 118H82M82 118V140M304 132H380M380 132V155"
          strokeOpacity=".4"
        />
        <g className="pressure-rings" stroke="var(--blue)" opacity="0">
          <circle cx="202" cy="315" r="68" />
          <circle cx="202" cy="315" r="86" strokeOpacity=".35" />
        </g>
        <g className="spray-water" stroke="var(--blue)" opacity="0">
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`M308 ${125 + i * 5}Q360 ${110 + i * 12} 421 ${140 + i * 18}`}
              strokeDasharray="2 8"
            />
          ))}
        </g>
      </g>
      <g
        fill="currentColor"
        fontFamily="var(--serif)"
        fontSize="28"
        fontStyle="italic"
      >
        <text x="62" y="172">
          01
        </text>
        <text x="370" y="190">
          02
        </text>
      </g>
      <text
        x="202"
        y="352"
        textAnchor="middle"
        fill="var(--blue)"
        fontFamily="var(--sans)"
        fontSize="15"
      >
        WaterFlow
      </text>
    </svg>
  );
}

export default function HowItWorks({ motion }) {
  const root = useRef(null);
  const drawing = useRef(null);
  const playback = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  useLayoutEffect(() => {
    const context = gsap.context(() => {
      if (motion) {
        gsap.from(".how-heading .word", {
          opacity: 0,
          yPercent: 110,
          duration: 1.1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root.current,
            start: "top 70%",
            once: true,
          },
        });
        gsap.from(".drawing-base", {
          opacity: 0,
          y: 28,
          duration: 1.2,
          scrollTrigger: {
            trigger: drawing.current,
            start: "top 75%",
            once: true,
          },
        });
        revealOnScroll(
          root.current.querySelectorAll(
            ".section-topline, .how-intro, .steps li, .pill, .care-number, .care-copy",
          ),
        );
      }
    }, root);
    return () => {
      context.revert();
      playback.current?.kill();
    };
  }, [motion]);
  useLayoutEffect(() => {
    if (!motion) {
      playback.current?.kill();
      setPlaying(false);
      setStep(-1);
      gsap.set(
        drawing.current.querySelectorAll(
          ".pump-handle, .pressure-rings, .spray-water, .sprayer-trigger",
        ),
        { clearProps: "all" },
      );
    }
  }, [motion]);
  const demonstrate = () => {
    if (!motion) {
      setStep((current) => (current + 1) % 3);
      return;
    }
    if (playing) return;
    setPlaying(true);
    const pump = drawing.current.querySelector(".pump-handle");
    const rings = drawing.current.querySelector(".pressure-rings");
    const water = drawing.current.querySelector(".spray-water");
    const trigger = drawing.current.querySelector(".sprayer-trigger");
    playback.current?.kill();
    const tl = gsap.timeline({
      onComplete: () => {
        setPlaying(false);
        setStep(-1);
      },
    });
    playback.current = tl;
    tl.call(() => setStep(0))
      .to(pump, {
        y: -24,
        duration: 0.3,
        repeat: 5,
        yoyo: true,
        ease: "sine.inOut",
      })
      .call(() => setStep(1))
      .fromTo(
        rings,
        { opacity: 0, scale: 0.9, transformOrigin: "center" },
        { opacity: 0.6, scale: 1, duration: 0.55 },
      )
      .to(rings, { opacity: 0, duration: 0.4 }, "+=.25")
      .call(() => setStep(2))
      .to(trigger, { rotate: -9, transformOrigin: "top right", duration: 0.2 })
      .to(water, { opacity: 0.8, duration: 0.25 }, "<")
      .fromTo(
        water.querySelectorAll("path"),
        { strokeDashoffset: 30 },
        { strokeDashoffset: 0, duration: 1.2, ease: "none" },
        "<",
      )
      .to(water, { opacity: 0, duration: 0.35 })
      .to(trigger, { rotate: 0, duration: 0.2 }, "<");
  };
  return (
    <section id="funcionamento" className="how" ref={root} tabIndex="-1">
      <div className="section-topline">
        <span className="micro">02 — O essencial</span>
        <span className="micro">Sem tomada. Sem bateria.</span>
      </div>
      <h2 className="how-heading">
        <span className="line">
          <span className="word">A liberdade</span>
        </span>{" "}
        <span className="line">
          <em className="word">é simples.</em>
        </span>
      </h2>
      <div className="how-layout">
        <div className="drawing-wrap">
          <ShowerDrawing drawing={drawing} />
          <p className="drawing-note">
            Ilustração do funcionamento por pressão manual.
          </p>
        </div>
        <div className="how-content">
          <p className="how-intro">
            Uma ducha portátil.
            <br />
            Movida por você.
          </p>
          <ol className="steps">
            {steps.map(([title, description], i) => (
              <li key={title} data-active={step === i}>
                <span className="step-number">0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <button
            className="pill outline"
            onClick={demonstrate}
            disabled={playing}
          >
            {playing
              ? "Veja o movimento"
              : motion
                ? "Experimentar o movimento"
                : "Explorar as etapas"}
            <span aria-hidden="true">↗</span>
          </button>
          <p className="demo-status" role="status">
            {step >= 0
              ? `${step + 1} de 3 — ${steps[step][0]} ${steps[step][1]}`
              : "Toque para conhecer cada etapa."}
          </p>
        </div>
      </div>
      <div className="care-note">
        <span className="care-number">
          3 <em>anos</em>
        </span>
        <div className="care-copy">
          <h3>Feita para seguir com você.</h3>
          <p>
            Três anos de testes internos relatados pela Waterflow. Componentes
            de encaixe para simplificar a manutenção.
          </p>
          <small>
            Informação da marca; os testes ainda não possuem registros
            documentados. A venda de peças avulsas está em planejamento.
          </small>
        </div>
      </div>
    </section>
  );
}
