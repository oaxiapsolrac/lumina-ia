# Universo DELLAS

Página de entrada do Projeto ELLAS: uma roda de telas 3D (Three.js) que leva à Lumina, ao site do ELLAS, aos perfis de mulheres inspiradoras em STEM e ao painel de curiosidades. É um site separado da Lumina (`../novodesign`), com projeto e publicação próprios. Os dois sites só se ligam por links.

## Rodar na máquina

```bash
cd universo-dellas
npm install
npm run dev        # http://localhost:5175
```

Para testar os links entre os dois sites, rode também a Lumina (`cd novodesign && npm run dev`, porta 5173).

## Variável de ambiente

| Variável | Para que serve | Sem ela |
|---|---|---|
| `VITE_LUMINA_URL` | endereço da Lumina, usado no link "Ir para a Lumina" e na tela da Lumina | `http://localhost:5173` no desenvolvimento e `https://lumina-ia-nu.vercel.app` no build |

O tema claro ou escuro passa de um site para o outro pelo endereço (`?tema=claro` ou `?tema=escuro`), porque cada site guarda a própria preferência no navegador.

## Publicar no Vercel

Crie um projeto novo no Vercel ligado a este repositório:

- **Root Directory:** `universo-dellas`
- **Framework Preset:** Vite (build `npm run build`, saída `dist`)
- **Variável de ambiente:** `VITE_LUMINA_URL` com o endereço publicado da Lumina

Depois, no projeto da Lumina, defina `VITE_UNIVERSO_URL` com o endereço publicado do Universo e publique de novo. Sem essa variável, o link "Universo DELLAS" não aparece na Lumina publicada.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `src/UniversoDellas.tsx` | página: cabeçalho, título, roda, setas e textos para leitor de tela |
| `src/RodaTelas.ts` | roda 3D: telas curvas de vidro, câmera, giro com inércia e encaixe, arraste, rolagem e clique |
| `src/texturas.ts` | arte de cada tela (canvas), nos temas claro e escuro |
| `src/destinos.ts` | as quatro telas e para onde cada uma leva. Para ativar uma tela "em breve", troque a ação por `{ tipo: 'link', url: '...' }` |
| `src/PainelLateral.tsx` | painel de vidro que abre ao lado da roda nas telas com ação `painel` |
| `src/PerfisStem.tsx`, `src/perfis.ts`, `src/avatar.ts`, `src/AvatarFeminino.tsx` | painel "Mulheres Inspiradoras em STEM": grade de perfis, biografias e avatares |
| `src/CuriosidadesDados.tsx`, `src/curiosidades.json` | painel "Curiosidades em Dados", com números da base do Projeto ELLAS |
| `scripts/gerar-curiosidades.mjs` | gera `src/curiosidades.json` a partir de `../backend/base_ellas_ttl_completa.json` (ontologia ELLAS) e `../backend/base_inep_extraida.json` (Censo INEP na base ELLAS-INEP). Rode `npm run gerar:curiosidades` quando as bases mudarem |
| `src/Ceu.tsx` | céu estrelado do fundo |
| `src/enderecos.ts` | endereço da Lumina, com o tema |
| `src/ui.tsx`, `src/useTema.ts` | botão com dica, logo e tema, iguais aos da Lumina |
| `src/assets/` | logos do ELLAS e da Lumina (sem fundo) |

Sem WebGL (por exemplo, com a aceleração gráfica desligada no navegador), a página mostra a tela da frente como imagem plana, que também gira com arraste, rolagem e setas.
