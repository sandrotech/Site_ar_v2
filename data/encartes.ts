// data/encartes.ts
export type Encarte = {
  id: string;
  titulo: string;
  descricao?: string;  // descrição individual do encarte (ex.: "Ofertas válidas de 02/02 a 12/02")
  imagem: string;      // arquivo em /public (ex.: "/encartes/2025-10-encarte1.jpg")
  pdf: string;         // link do PDF (interno em /public ou externo)
  validadeDe: string;  // ISO "2025-10-01"
  validadeAte: string; // ISO "2025-10-15"
  lojas?: number[];    // ids das lojas (conforme types/lojas.types.ts). Se omitido => todas
};

export const ENCARTE_LIST: Encarte[] = [
  {
    id: "encarte-001",
    titulo: "Ofertas da Semana",
    imagem: "/encartes/encarte-semana.jpg",
    pdf: "/encartes/encarte-semana.pdf",
    validadeDe: "2025-10-01",
    validadeAte: "2025-10-10",
    lojas: [1, 10, 20],
  },
  {
    id: "encarte-002",
    titulo: "Promoção Hortifruti",
    imagem: "/encartes/hortifruti.jpg",
    pdf: "/encartes/hortifruti.pdf",
    validadeDe: "2025-10-05",
    validadeAte: "2025-10-12",
  },
  {
    id: "encarte-003",
    titulo: "Festival de Limpeza",
    imagem: "/encartes/limpeza.jpg",
    pdf: "/encartes/limpeza.pdf",
    validadeDe: "2025-09-15",
    validadeAte: "2025-09-22",
    lojas: [8, 34, 39],
  },
];
