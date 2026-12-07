# quiz.rendaonline.org

Site estático de quizzes (Astro), separado do site principal.

- Quizzes: `src/data/quizzes.ts` (cada quiz tem 10 perguntas: enunciado, alternativas, índice da certa e explicação).
- Categorias: `src/data/categorias.ts`.
- Imagens de compartilhamento: `npx tsx scripts/gerar-og.ts` (gera `public/og/<slug>.png`). Rode depois de criar um quiz.
- Publicação: `.github/workflows/deploy-quiz.yml` envia `dist/` por rsync para /home/rendaonline.org/quiz.rendaonline.org (QUIZ_PATH no workflow).

Para testar localmente: `npm install`, depois `npm run dev` (se der erro de tsconfig, rode de uma cópia da pasta `quiz/` fora do repositório).
