// Valores de salário com página pronta em /salario-liquido/<valor>-reais/ e /decimo-terceiro/<valor>-reais/.
// Piloto (dez/2026): começar com estes, medir indexação e cliques antes de criar mais.
// Usado pelas páginas e pelo astro.config.mjs (lastmod do sitemap).
export const VALORES_SALARIO = [
  1621, 1700, 1800, 1900, 2000, 2200, 2400, 2500, 2800, 3000, 3200, 3500, 3800, 4000, 4500,
  5000, 5500, 6000, 6500, 7000, 7500, 8000, 8500, 9000, 10000, 12000, 15000, 18000, 20000, 25000,
];
export const slugValor = (v) => `${v}-reais`;
