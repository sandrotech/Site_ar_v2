// data/institucional.ts
export const content = {
  heroTitle: "UM POUCO DA NOSSA HISTÓRIA",
  intro: [
    // COLE AQUI os parágrafos exatamente como você quer (os da imagem que você enviou)
    "Ex.: O COMETA Supermercados, ao longo dos anos, foi se expandindo...",
    "Ex.: Buscando ser uma empresa no setor varejista de alimentos...",
  ],
  cta: {
    // Se não quiser CTA, defina como null
    label: "Relatório de Transparência e Igualdade Salarial - Lei nº 14.611/23",
    href: "https://exemplo.com/relatorio", // troque pelo link real
  },

  mission:
    "Ex.: Ser uma empresa no setor varejista de alimentos com atendimento diferenciado...",
  vision:
    "Ex.: Expandir-se no Nordeste, levando crescimento para áreas com menos recursos...",
  values: ["Ética", "Responsabilidade Social", "Integridade", "Qualidade", "União e Respeito"],

  footer: {
    company:
      "Ex.: A história do COMETA Supermercados iniciou-se na década de 80...",
    social: [
      { label: "Facebook", href: "https://facebook.com/..." },
      { label: "Instagram", href: "https://instagram.com/..." },
      { label: "YouTube", href: "https://youtube.com/..." },
      { label: "WhatsApp", href: "https://wa.me/5585..." },
    ],
    info: [
      { label: "SAC: 85 33046575 - 85 987369342" },
      { label: "sac@cometasupermercados.com.br", href: "mailto:sac@cometasupermercados.com.br" },
    ],
  },

  bottomCta: {
    title: "Vamos crescer juntos?",
    subtitle: "Conheça nossas vagas ou fale com a nossa equipe.",
    buttons: [
      {
        label: "Trabalhe conosco",
        href: "https://trabalheconosco.cometasupermercados.com.br/fortesrh/externo/login?empresaId=14",
        external: true,
      },
      { label: "Contato", href: "/contato", external: false },
    ],
  },
} as const;
