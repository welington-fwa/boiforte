/**
 * Catálogo BOI FORTE — edite preços, imagens e o número do WhatsApp em js/config.js
 */
window.BOI_FORTE_PRODUCTS = [
  {
    id: "pic-1",
    category: "cortes-premium",
    name: "Picanha Premium",
    shortDesc: "Marmorização selecionada, ideal para churrasco.",
    detail:
      "Picanha Angus com capa de gordura uniforme, maturação controlada e sabor marcante. Corte nobre para quem exige o melhor da grelha.",
    price: 89.9,
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80",
    weights: [0.5, 1, 2],
    extras: [
      { id: "emb", label: "Embalagem a vácuo", price: 5 },
      { id: "tempero", label: "Tempero da casa (pacote)", price: 8 },
    ],
  },
  {
    id: "pic-2",
    category: "cortes-premium",
    name: "Costela Premium",
    shortDesc: "Cozimento lento, desmancha na boca.",
    detail:
      "Costela inteira com osso, perfeita para defumador ou panela de pressão. Textura suculenta e sabor profundo.",
    price: 42.5,
    image:
      "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=800&q=80",
    weights: [1, 2, 3],
    extras: [
      { id: "emb", label: "Embalagem a vácuo", price: 5 },
      { id: "lenha", label: "Sugestão de defumação (guia)", price: 0 },
    ],
  },
  {
    id: "bov-1",
    category: "carnes-bovinas",
    name: "Alcatra em Bife",
    shortDesc: "Cortes regulares, prontos para a frigideira.",
    detail:
      "Alcatra fatiada no ponto certo para grelha rápida. Carne macia e versátil para o dia a dia.",
    price: 48.9,
    image:
      "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800&q=80",
    weights: [0.5, 1, 1.5],
    extras: [{ id: "emb", label: "Embalagem a vácuo", price: 5 }],
  },
  {
    id: "bov-2",
    category: "carnes-bovinas",
    name: "Contra Filé",
    shortDesc: "Equilíbrio entre maciez e sabor.",
    detail:
      "Contra filé com fibras curtas, excelente para bife à role ou churrasco rápido.",
    price: 56.0,
    image:
      "https://images.unsplash.com/photo-1558030006-450675393462?w=800&q=80",
    weights: [0.5, 1, 2],
    extras: [
      { id: "emb", label: "Embalagem a vácuo", price: 5 },
      { id: "tempero", label: "Tempero da casa (pacote)", price: 8 },
    ],
  },
  {
    id: "bov-3",
    category: "carnes-bovinas",
    name: "Músculo / Lagarto",
    shortDesc: "Corte econômico e saboroso para panela.",
    detail:
      "Ideal para cozidos lentos e desfiados. Rendimento excelente para família.",
    price: 36.9,
    image:
      "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=800&q=80",
    weights: [1, 2],
    extras: [{ id: "emb", label: "Embalagem a vácuo", price: 5 }],
  },
  {
    id: "promo-1",
    category: "promocoes",
    name: "Kit Economia do Dia",
    priceMode: "fixed",
    unitLabel: "kit",
    shortDesc: "Seleção do açougueiro com preço especial.",
    detail:
      "Combinação variada de cortes do dia, frescos e com o melhor custo-benefício. Conteúdo pode variar conforme disponibilidade.",
    price: 79.9,
    image:
      "https://images.unsplash.com/photo-1551183053-bf46a62107c5?w=800&q=80",
    weights: [1],
    extras: [],
  },
  {
    id: "promo-2",
    category: "promocoes",
    name: "Linguiça Artesanal (kg)",
    shortDesc: "Promoção por tempo limitado.",
    detail:
      "Linguiça defumada com temperos selecionados. Ótima para churrasco e lanches.",
    price: 32.9,
    image:
      "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=800&q=80",
    weights: [0.5, 1, 2],
    extras: [{ id: "emb", label: "Embalagem a vácuo", price: 3 }],
  },
  {
    id: "kit-1",
    category: "kits-churrasco",
    name: "Kit Churrasco Família",
    priceMode: "fixed",
    unitLabel: "kit",
    shortDesc: "Picanha, linguiça e acompanhamentos.",
    detail:
      "Monte o churrasco completo: cortes variados na proporção ideal para 6 a 8 pessoas. Consulte composição na loja.",
    price: 249.0,
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
    weights: [1],
    extras: [
      { id: "carvao", label: "Sugestão de carvão (5kg)", price: 25 },
      { id: "tempero", label: "Kit temperos BOI FORTE", price: 15 },
    ],
  },
  {
    id: "kit-2",
    category: "kits-churrasco",
    name: "Kit Weekend Premium",
    priceMode: "fixed",
    unitLabel: "kit",
    shortDesc: "Cortes nobres + sobremesa parceira.",
    detail:
      "Experiência premium para o fim de semana: seleção de cortes premium e brinde surpresa conforme campanha.",
    price: 389.0,
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80",
    weights: [1],
    extras: [
      { id: "emb", label: "Embalagem térmica", price: 12 },
      { id: "tempero", label: "Kit temperos BOI FORTE", price: 15 },
    ],
  },
];

window.BOI_FORTE_CATEGORIES = [
  { id: "carnes-bovinas", label: "Carnes Bovinas" },
  { id: "cortes-premium", label: "Cortes Premium" },
  { id: "promocoes", label: "Promoções" },
  { id: "kits-churrasco", label: "Kits churrasco" },
];
