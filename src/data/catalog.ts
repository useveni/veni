export type ProductCategory = "oversized" | "regular" | "quadros";

export interface ProductColor {
  id: string;
  label: string;
  hex: string;
  stroke: string;
  print: string;
  images?: {
    front?: string;
    back?: string;
    detail?: string;
    worn?: string;
  };
}

export interface ProductSize {
  id: string;
  inStock: boolean;
  /** SKU da variante na YouDraw (preencher apos cadastrar o produto no painel YouDraw) */
  youdrawSku?: string;
}

export interface Product {
  slug: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  categoryLabel: string;
  gsm?: string;
  format?: string;
  price: number;
  colors: ProductColor[];
  sizes: ProductSize[];
  badge?: { text: string; kind: "solid" | "accent" | "muted" };
  artTitle: string;
  artSub: string;
  chestText: string;
  artReference?: string;
  collections: string[];
  featured?: boolean;
  copy: {
    fabric: string;
    art: string;
    shipping: string;
  };
  soldOut: boolean;
}

export interface CollectionInfo {
  slug: string;
  title: string;
  description: string;
  defaultCategory?: ProductCategory | "todos";
}

export const STORE_RULES = {
  currency: "BRL",
  freeShippingThreshold: 249.0,
  pixDiscountRate: 0.05,
  maxInstallmentsNoInterest: 3,
  productionDaysRange: [3, 5] as const,
  exchangeDays: 7,
  defaultShippingStandard: {
    id: "padrao",
    label: "Padrão",
    price: 18.9,
    minTotalDays: 7,
    maxTotalDays: 10,
  },
  defaultShippingExpress: {
    id: "expresso",
    label: "Expresso",
    price: 34.9,
    minTotalDays: 5,
    maxTotalDays: 7,
  },
} as const;

export const STORE_CONFIG = {
  brandName: "Veni",
  domain: "useveni.com.br",
  instagram: "@usevenibr",
  whatsappNumber:
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "5500000000000",
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contato@useveni.com.br",
  legalEntity:
    process.env.NEXT_PUBLIC_LEGAL_ENTITY ||
    "Veni · CNPJ [00.000.000/0000-00] · [Cidade/UF]",
} as const;

export const COLOR_FILTERS = [
  { id: "off-white", label: "Off-white", hex: "#F3EFE7" },
  { id: "preto", label: "Preto", hex: "#1C1B19" },
  { id: "areia", label: "Areia", hex: "#CFC4B0" },
  { id: "oliva", label: "Oliva", hex: "#5A5E4A" },
] as const;

export const SIZE_CHART = {
  note: "Medidas reais da peça, em centímetros, com a camiseta esticada sobre uma superfície plana.",
  modelRef: "Compare com uma camiseta sua que veste bem.",
  oversizedTip:
    "A modelagem oversized já é ampla. Prefere menos folga? Escolha um tamanho abaixo do seu.",
  regularTip:
    "Modelagem tradicional ajustada. Entre dois tamanhos, escolha o maior.",
  oversized: [
    { size: "PP", largura: "55", comprimento: "70,5" },
    { size: "P", largura: "58", comprimento: "73" },
    { size: "M", largura: "61", comprimento: "75,5" },
    { size: "G", largura: "64", comprimento: "78" },
    { size: "GG", largura: "67", comprimento: "80,5" },
    { size: "G1", largura: "70", comprimento: "84" },
    { size: "G2", largura: "73", comprimento: "86,5" },
    { size: "G3", largura: "76", comprimento: "89" },
  ],
  regular: [
    { size: "P", largura: "49,5", comprimento: "70,5" },
    { size: "M", largura: "52,5", comprimento: "72" },
    { size: "G", largura: "54", comprimento: "76" },
    { size: "GG", largura: "60,5", comprimento: "81,5" },
  ],
} as const;

export const COUPONS: Record<string, { type: "percent"; rate: number; label: string }> = {
  VENI10: { type: "percent", rate: 0.1, label: "Cupom VENI10 (10% OFF)" },
};

const DEFAULT_SHIPPING_COPY =
  "Cada peça é produzida depois do seu pedido, em 3 a 5 dias úteis. O código de rastreio chega por e-mail assim que ela é postada. Você tem 7 dias depois de receber para trocar ou devolver.";

const OVERSIZED_FABRIC_COPY =
  "Malha 100% algodão fio 30.1 penteado com gramatura de 180 g/m². Modelagem oversized ampla, ombro caído e bom caimento sem pesar no corpo. Estampa em DTF de alta definição. Lave do avesso em água fria, não use alvejante, seque à sombra e não passe o ferro sobre a estampa.";

const REGULAR_FABRIC_COPY =
  "Malha 100% algodão fio 30.1 penteado com toque macio. Modelagem tradicional ajustada, gola ribana canelada e reforço ombro a ombro para durar no uso diário. Estampa em DTF de alta definição. Lave do avesso em água fria, não use alvejante e não passe o ferro sobre a estampa.";

const FRAME_FABRIC_COPY =
  "Quadro com moldura filete fina (preta, natural ou tabaco), pôster impresso em papel premium de alta definição, proteção em vidro acrílico e gancho traseiro pronto para pendurar.";

export const PRODUCTS: Product[] = [
  {
    slug: "oversized-vem-e-ve",
    name: "Oversized “Vem, e vê”",
    shortName: "Vem, e vê",
    category: "oversized",
    categoryLabel: "Camiseta oversized",
    gsm: "180g",
    price: 139.9,
    colors: [
      {
        id: "preto",
        label: "Preto",
        hex: "#1C1B19",
        stroke: "#1C1B19",
        print: "#EEEAE2",
      },
      {
        id: "off-white",
        label: "Off-white",
        hex: "#F3EFE7",
        stroke: "#C9C2B6",
        print: "#1C1B19",
      },
    ],
    sizes: [
      { id: "P", inStock: true, youdrawSku: "VN-OVS-VEMVE-P" },
      { id: "M", inStock: true, youdrawSku: "VN-OVS-VEMVE-M" },
      { id: "G", inStock: true, youdrawSku: "VN-OVS-VEMVE-G" },
      { id: "GG", inStock: true, youdrawSku: "VN-OVS-VEMVE-GG" },
      { id: "XGG", inStock: true, youdrawSku: "VN-OVS-VEMVE-XGG" },
    ],
    badge: { text: "Novo", kind: "solid" },
    artTitle: "Vinde e vede",
    artSub: "JO 1, 39",
    chestText: "VENI",
    artReference: "Jo 1, 39",
    collections: ["advento", "oversized", "todos"],
    featured: true,
    copy: {
      fabric: OVERSIZED_FABRIC_COPY,
      art: "Resposta direta de Jesus aos dois discípulos que perguntam onde ele mora (Jo 1, 39). Na frente, apenas o nome da marca no peito; nas costas, a frase em serifa itálica e um único traço vertical.",
      shipping: DEFAULT_SHIPPING_COPY,
    },
    soldOut: false,
  },
  {
    slug: "oversized-veni-sancte",
    name: "Oversized “Veni Sancte”",
    shortName: "Veni Sancte",
    category: "oversized",
    categoryLabel: "Camiseta oversized",
    gsm: "180g",
    price: 139.9,
    colors: [
      {
        id: "off-white",
        label: "Off-white",
        hex: "#F3EFE7",
        stroke: "#C9C2B6",
        print: "#7A2A22",
      },
      {
        id: "preto",
        label: "Preto",
        hex: "#1C1B19",
        stroke: "#1C1B19",
        print: "#EEEAE2",
      },
      {
        id: "areia",
        label: "Areia",
        hex: "#CFC4B0",
        stroke: "#B9AE98",
        print: "#1C1B19",
      },
    ],
    sizes: [
      { id: "P", inStock: true, youdrawSku: "VN-OVS-SANCTE-P" },
      { id: "M", inStock: true, youdrawSku: "VN-OVS-SANCTE-M" },
      { id: "G", inStock: true, youdrawSku: "VN-OVS-SANCTE-G" },
      { id: "GG", inStock: true, youdrawSku: "VN-OVS-SANCTE-GG" },
      { id: "XGG", inStock: false, youdrawSku: "VN-OVS-SANCTE-XGG" },
    ],
    artTitle: "Veni, Sancte",
    artSub: "VEM, ESPÍRITO SANTO",
    chestText: "VENI SANCTE",
    collections: ["advento", "oversized", "todos"],
    featured: true,
    copy: {
      fabric: OVERSIZED_FABRIC_COPY,
      art: "Veni, Sancte Spiritus quer dizer “Vem, Espírito Santo”. É o começo da sequência de Pentecostes, cantada desde o século XIII. Nas costas, a frase em serifa; na frente, só o nome, pequeno, no peito.",
      shipping: DEFAULT_SHIPPING_COPY,
    },
    soldOut: false,
  },
  {
    slug: "quadro-magnificat",
    name: "Quadro “Magnificat”",
    shortName: "Magnificat",
    category: "quadros",
    categoryLabel: "Pôster autoral",
    format: "A3 · 29,7 × 42 cm",
    price: 119.9,
    colors: [
      {
        id: "off-white",
        label: "Papel Off-white",
        hex: "#F3EFE7",
        stroke: "#C9C2B6",
        print: "#7A2A22",
      },
    ],
    sizes: [
      { id: "A4", inStock: true, youdrawSku: "VN-QDR-MAGNIFICAT-A4" },
      { id: "A3", inStock: true, youdrawSku: "VN-QDR-MAGNIFICAT-A3" },
    ],
    badge: { text: "Advento", kind: "accent" },
    artTitle: "Magnificat",
    artSub: "LC 1, 46",
    chestText: "",
    artReference: "Lc 1, 46",
    collections: ["advento", "quadros", "todos"],
    featured: true,
    copy: {
      fabric: FRAME_FABRIC_COPY,
      art: "Primeira palavra do cântico de Maria em Lucas 1, 46. Composição vertical com margem ampla, fácil de combinar com moldura clara ou preta.",
      shipping: DEFAULT_SHIPPING_COPY,
    },
    soldOut: false,
  },
  {
    slug: "regular-pax",
    name: "Regular “Pax”",
    shortName: "Pax",
    category: "regular",
    categoryLabel: "Camiseta regular",
    gsm: "100% algodão",
    price: 99.9,
    colors: [
      {
        id: "areia",
        label: "Areia",
        hex: "#CFC4B0",
        stroke: "#B9AE98",
        print: "#1C1B19",
      },
      {
        id: "off-white",
        label: "Off-white",
        hex: "#F3EFE7",
        stroke: "#C9C2B6",
        print: "#1C1B19",
      },
    ],
    sizes: [
      { id: "P", inStock: true, youdrawSku: "VN-REG-PAX-P" },
      { id: "M", inStock: true, youdrawSku: "VN-REG-PAX-M" },
      { id: "G", inStock: true, youdrawSku: "VN-REG-PAX-G" },
      { id: "GG", inStock: true, youdrawSku: "VN-REG-PAX-GG" },
      { id: "XGG", inStock: true, youdrawSku: "VN-REG-PAX-XGG" },
    ],
    artTitle: "Pax",
    artSub: "PAZ",
    chestText: "pax",
    collections: ["advento", "camisetas", "regular", "todos"],
    featured: false,
    copy: {
      fabric: REGULAR_FABRIC_COPY,
      art: "Pax quer dizer “paz”, saudação antiga dos mosteiros beneditinos e primeira palavra de Cristo ressuscitado aos discípulos. Discreta no peito e limpa nas costas.",
      shipping: DEFAULT_SHIPPING_COPY,
    },
    soldOut: false,
  },
  {
    slug: "oversized-fiat",
    name: "Oversized “Fiat”",
    shortName: "Fiat",
    category: "oversized",
    categoryLabel: "Camiseta oversized",
    gsm: "180g",
    price: 139.9,
    colors: [
      {
        id: "oliva",
        label: "Oliva",
        hex: "#5A5E4A",
        stroke: "#5A5E4A",
        print: "#EEEAE2",
      },
    ],
    sizes: [
      { id: "P", inStock: false },
      { id: "M", inStock: false },
      { id: "G", inStock: false },
      { id: "GG", inStock: false },
      { id: "XGG", inStock: false },
    ],
    badge: { text: "Esgotado", kind: "muted" },
    artTitle: "Fiat",
    artSub: "FAÇA-SE · LC 1, 38",
    chestText: "FIAT",
    artReference: "Lc 1, 38",
    collections: ["advento", "oversized", "todos"],
    featured: false,
    copy: {
      fabric: OVERSIZED_FABRIC_COPY,
      art: "Fiat quer dizer “faça-se” (Lc 1, 38). Peça em algodão oliva com estampa clara nas costas. No momento está esgotada; avise seu e-mail para saber quando voltar.",
      shipping: DEFAULT_SHIPPING_COPY,
    },
    soldOut: true,
  },
  {
    slug: "quadro-lumen",
    name: "Quadro “Lumen”",
    shortName: "Lumen",
    category: "quadros",
    categoryLabel: "Pôster autoral",
    format: "A3 · 29,7 × 42 cm",
    price: 119.9,
    colors: [
      {
        id: "off-white",
        label: "Papel Off-white",
        hex: "#F3EFE7",
        stroke: "#C9C2B6",
        print: "#1C1B19",
      },
    ],
    sizes: [
      { id: "A4", inStock: true, youdrawSku: "VN-QDR-LUMEN-A4" },
      { id: "A3", inStock: true, youdrawSku: "VN-QDR-LUMEN-A3" },
    ],
    artTitle: "Lumen",
    artSub: "LUZ",
    chestText: "",
    collections: ["advento", "quadros", "todos"],
    featured: false,
    copy: {
      fabric: FRAME_FABRIC_COPY,
      art: "Lumen quer dizer “luz”, do canto da Vigília Pascal (Lumen Christi). Arte limpa para sala, quarto ou escritório.",
      shipping: DEFAULT_SHIPPING_COPY,
    },
    soldOut: false,
  },
];

export const COLLECTIONS: Record<string, CollectionInfo> = {
  advento: {
    slug: "advento",
    title: "Advento",
    description:
      "Camisetas e quadros para as quatro semanas de espera antes do Natal.",
    defaultCategory: "todos",
  },
  todos: {
    slug: "todos",
    title: "Todas as peças",
    description:
      "Camisetas de algodão pesado e quadros autorais, produzidos sob demanda no Brasil.",
    defaultCategory: "todos",
  },
  oversized: {
    slug: "oversized",
    title: "Oversized",
    description:
      "Malha 180 g/m², ombro caído e caimento amplo, do P ao XGG.",
    defaultCategory: "oversized",
  },
  camisetas: {
    slug: "camisetas",
    title: "Camisetas",
    description:
      "Modelagem regular e oversized em 100% algodão com medidas reais em centímetros.",
    defaultCategory: "regular",
  },
  quadros: {
    slug: "quadros",
    title: "Quadros",
    description:
      "Pôsteres e quadros autorais em A3 e A4, impressos sob demanda.",
    defaultCategory: "quadros",
  },
};

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getFeaturedProducts(): Product[] {
  return PRODUCTS.filter((p) => p.featured);
}

export function getRelatedProducts(excludeSlug: string, limit = 3): Product[] {
  return PRODUCTS.filter((p) => p.slug !== excludeSlug && !p.soldOut).slice(
    0,
    limit,
  );
}
