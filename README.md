# XC3 — Rumo ao time final

Página para acompanhar um save novo de **Xenoblade Chronicles 3** até o time final de pós-jogo, montado com base no guia da comunidade, considerando todas as DLCs. Ela mostra:

- **o time final:** os 6 personagens, cada um com classe, montagem, Master Arts, Master Skills, gemas e acessórios, mais o herói;
- **a lista de passos na ordem da história**, cada um com o motivo e a fonte: missões de herói, missões de ascensão, ranks, almas do Soulhacker, gemas e acessórios;
- **o progresso de cada personagem** num relógio de chama, e o próximo passo em destaque.

Página: https://cayorangel.github.io/xc3-progresso/

O progresso fica salvo no navegador. Para guardar uma cópia ou levar para outro computador, use "Exportar progresso" e "Importar progresso".

## Fontes
- Montagens e time: [Xenoblade Chronicles 3 Postgame Combat: Guide and Mechanics](https://docs.google.com/document/d/1jk31xdLvfPrOjoQtGr-6PRH_4Cd2B_k_dFGSS6vSJ1g/mobilebasic) (beta382 e Discord do Xenoblade).
- Classes, ranks, missões e itens: [Xenoblade Wiki](https://xenoblade.fandom.com/wiki/Xenoblade_Chronicles_3).
- Detalhes e decisões: [docs/fontes.md](docs/fontes.md) e o campo `notes` de `data/team.json`.

## Corrigir ou acrescentar passos
1. Edite `data/steps.json` (os passos, na ordem em que se joga) ou `data/team.json` (o time e as peças de cada personagem).
2. Rode `npm run validate`. Ele recusa id repetido, capítulo ou personagem inválido, passo sem fonte e peça que aponta para um passo que não existe.
   O texto do passo segue o formato dos que já existem (ex.: `Noah: liberar X (...)`, `Missão de herói "Nome" (Herói, Local, Nv. N; requer "Outra") → Classe`): a página usa isso para separar título, nível e requisito, e `npm test` reclama se algum título ficar longo demais.
   No campo `character` de um passo vale um nome (`"noah"`), uma lista de quem precisa dele (`["noah", "sena"]`) ou `"todos"`. Cada nome da lista precisa ter uma peça que usa o passo.
3. Rode `npm test` para testar a lógica.

Não troque o `id` de um passo já publicado: é por ele que o progresso salvo encontra o passo.

## Rodar localmente
```
npx http-server -p 8123
```
Depois abra http://localhost:8123.
