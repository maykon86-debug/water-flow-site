import { useRef, useState } from 'react';
import EnvironmentScene from './EnvironmentScene';
import { imageAsset } from '../content';
import '../hero-motion.css';

export default function Hero({ motion }) {
  const [ready, setReady] = useState(false);
  const [source, setSource] = useState(imageAsset('product-hero.webp'));
  const [productHovered, setProductHovered] = useState(false);
  const productMask = useRef(null);
  const hoverActive = useRef(false);

  const setProductHover = (active) => {
    if (hoverActive.current === active) return;
    hoverActive.current = active;
    setProductHovered(active);
  };

  const prepareProduct = ({ currentTarget: image }) => {
    productMask.current = null;
    // Sample once on load: transparent corners and the handle opening aren't hover targets.
    try {
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(image.naturalWidth, 360);
      canvas.height = Math.round(canvas.width * image.naturalHeight / image.naturalWidth);
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      productMask.current = context.getImageData(0, 0, canvas.width, canvas.height);
    } catch { /* Keep the product visible if pixel sampling is unavailable. */ }
    setReady(true);
  };

  const updateProductHover = (event) => {
    const mask = productMask.current;
    if (event.pointerType === 'touch' || !mask) {
      setProductHover(false);
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.floor((event.clientX - bounds.left) / bounds.width * mask.width);
    const y = Math.floor((event.clientY - bounds.top) / bounds.height * mask.height);
    const inside = x >= 0 && x < mask.width && y >= 0 && y < mask.height;
    // A softer exit threshold prevents chatter along antialiased cutout edges.
    const threshold = hoverActive.current ? 12 : 48;
    setProductHover(inside && mask.data[(y * mask.width + x) * 4 + 3] > threshold);
  };

  return (
    <section id="inicio" className="hero hero-choreography" tabIndex="-1" aria-label="Waterflow, ducha portátil" data-ready={ready} data-product-hovered={productHovered}>
      <div className="hero-stage">
        <EnvironmentScene src={imageAsset('shore.webp')} kind="shore" motion={motion} alt="Cenário ilustrativo de uma praia, com água rasa e transparente junto à areia." className="hero-shore" />
        <h1 className="hero-name" aria-label="Waterflow">
          <span className="hero-name-lettering" aria-hidden="true">
            <span className="hero-name-fill">Waterflow</span>
            <span className="hero-name-outline">Waterflow</span>
          </span>
        </h1>
        <div className="hero-landing">
          <div className="hero-contact-shadow" aria-hidden="true" />
          <img className="hero-reflection" src={source} alt="" aria-hidden="true" width="788" height="1444" />
          <img className="hero-product" src={source} width="788" height="1444" fetchPriority="high" alt="Ducha Waterflow branca, com alça azul, mangueira em espiral e esguicho, à beira d’água." draggable="false" onLoad={prepareProduct} onPointerEnter={updateProductHover} onPointerMove={updateProductHover} onPointerLeave={() => setProductHover(false)} onPointerCancel={() => setProductHover(false)} onError={() => { productMask.current = null; setProductHover(false); if (source !== imageAsset('product.png')) setSource(imageAsset('product.png')); else setReady(true); }} />
        </div>
        <div className="hero-bottom">
          <span className="micro">01 — O começo</span>
          <span className="hero-signature">Água. Liberdade. Natureza.</span>
        </div>
      </div>
    </section>
  );
}
