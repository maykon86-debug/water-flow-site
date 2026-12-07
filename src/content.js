export const WHATSAPP = "5541991761003";
export const imageAsset = (name) => `${import.meta.env.BASE_URL}images/${name}`;

export function whatsappUrl(capacity) {
  const message = capacity
    ? `Olá! Quero conhecer a Waterflow de ${capacity} litros. Pode me informar os detalhes e o valor?`
    : "Olá! Quero conhecer a ducha portátil Waterflow. Pode me contar mais?";
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export const chapters = [
  {
    name: "Praia",
    title: ["Leve a água.", "Siga a"],
    emphasis: "natureza.",
    description:
      "Depois do mar, um momento só seu. Leve sua ducha para onde o dia acontecer.",
    image: imageAsset("coast.webp"),
    detail: imageAsset("trail.webp"),
    alt: "Representação ilustrativa da Waterflow apoiada em uma pedra à beira-mar.",
  },
  {
    name: "Trilhas",
    title: ["Seu caminho.", "No seu"],
    emphasis: "ritmo.",
    description:
      "Portátil e fácil de carregar. Uma pausa para se refrescar entre um caminho e outro.",
    image: imageAsset("trail.webp"),
    detail: imageAsset("remote.webp"),
    alt: "Cenário ilustrativo de uma trilha na mata, entre pedras e samambaias.",
  },
  {
    name: "Lugares isolados",
    title: ["Sem tomada.", "Perto do"],
    emphasis: "essencial.",
    description:
      "Uma ducha movida por pressão manual. Sem bateria, sem eletricidade. Mais liberdade para explorar.",
    image: imageAsset("remote.webp"),
    detail: imageAsset("coast.webp"),
    alt: "Cenário ilustrativo de montanhas e litoral vistos de um mirante isolado.",
  },
];
