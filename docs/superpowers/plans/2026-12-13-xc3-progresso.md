# XC3 Progresso Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página web (desktop) que mostra o time final de Xenoblade Chronicles 3 tirado do guia da comunidade e uma lista ordenada de passos marcáveis até chegar nele.

**Architecture:** Site estático sem build (HTML + CSS + ES modules) publicado no GitHub Pages. Os dados ficam em dois JSON (`data/team.json`, `data/steps.json`) separados do código; a lógica pura fica em `src/progress.js` (testada com `node:test`); `src/app.js` só desenha a tela e guarda o progresso no `localStorage`.

**Tech Stack:** HTML/CSS/JS puro, Node 24 (`node --test`) só para testes e validação, sem dependências npm. Coleta de dados pelo navegador do canvas (`maestri portal`).

**Spec:** `C:\Users\Cayo\cerebro\30-projetos\xc3-progresso\2026-12-13-xc3-progresso-design.md`

## Global Constraints

- Repositório local: `C:\Users\Cayo\Projetos\xc3-progresso`; remoto: `github.com/cayorangel/xc3-progresso`, público, GitHub Pages na branch `main`, raiz.
- Foco em computador (web desktop); em tela pequena só não pode quebrar.
- Texto da página em português do Brasil; nomes do jogo (classes, artes, habilidades, missões, gemas, acessórios) em inglês, como no guia.
- Sem DLC Future Redeemed (nem Noponic Champion, Lapidarist, Grand Marshal, Master Driver, Lumen Knight).
- Todo passo tem `source` (URL do guia ou da wiki). Nada da memória: o que não foi conferido leva `status: "a-conferir"` e aparece marcado na página.
- O time final e as missões de herói/ascensão do time têm de estar `confirmado` antes de publicar.
- Ids de passos nunca mudam depois de publicados.
- Créditos ao guia (beta382 e Discord do Xenoblade) e à wiki na página e no README.
- A wiki (Fandom) recusa fetch automático: ler com `maestri portal create/navigate/evaluate "…" "document.querySelector('.mw-parser-output').innerText"`. O guia: `https://docs.google.com/document/d/1jk31xdLvfPrOjoQtGr-6PRH_4Cd2B_k_dFGSS6vSJ1g/mobilebasic`, `document.body.innerText` (seção "Class Builds").
- Commits terminam com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Importar texto inválido (não-JSON, JSON de outro app): mensagem de erro, progresso atual intacto. → teste em Task 1.
- Progresso salvo com id que saiu dos dados: ignorado sem quebrar contagens. → teste em Task 1.
- `localStorage` corrompido ou vazio: começa do zero sem erro. → teste em Task 1.
- Passo com `character: "todos"`: conta no total geral, não em nenhum personagem, e aparece em qualquer filtro. → teste em Task 1.
- Dados com id repetido, capítulo inválido ou sem fonte: o validador recusa. → teste em Task 2.

---

### Task 1: Repositório e lógica de progresso

**Files:**
- Create: `package.json` (`{"type":"module","scripts":{"test":"node --test","validate":"node scripts/validate-data.mjs"}}`), `.gitignore`, `src/progress.js`
- Test: `tests/progress.test.js`

**Interfaces:**
- Produces (todas exportadas de `src/progress.js`):
  - `CHARACTERS = ['noah','mio','eunie','taion','lanz','sena']`
  - `CHAPTERS = [1,2,3,4,5,6,7,'pos']`
  - `STORAGE_KEY = 'xc3-progresso:v1'`
  - `loadDone(storage) -> Set<string>` (storage tem `getItem/setItem`; JSON inválido ou ausente → `Set` vazio)
  - `saveDone(storage, done: Set<string>) -> void` (grava array JSON)
  - `computeProgress(steps, done) -> {done:number,total:number,byCharacter:{[c]:{done,total}}}` (ids em `done` que não existem em `steps` não contam)
  - `nextStep(steps, done) -> step|null` (primeiro na ordem do array ainda não feito)
  - `groupByChapter(steps) -> Array<{chapter, steps}>` na ordem de `CHAPTERS`, só capítulos com passos
  - `filterSteps(steps, {character?: string, hideDone?: boolean}, done) -> steps` (`character` inclui também os `"todos"`)
  - `pieceDone(piece, done) -> boolean` (todos os `piece.stepIds` feitos; lista vazia → false)
  - `exportProgress(done) -> string` = `JSON.stringify({app:'xc3-progresso', v:1, done:[...done].sort()})`
  - `importProgress(text, steps) -> Set<string>` (só ids existentes; lança `Error('Arquivo de progresso inválido')` se não for JSON com `app === 'xc3-progresso'` e `done` array)

- [ ] **Step 1: `git init` em `C:\Users\Cayo\Projetos\xc3-progresso`, criar `package.json` e `.gitignore` (`node_modules/`)**
- [ ] **Step 2: Escrever `tests/progress.test.js`** com um conjunto fixo de 4 passos (`a` noah cap 1, `b` sena cap 1, `c` todos cap 2, `d` mio `pos`) e os testes:
  - `computeProgress` com `done={a,c,'sumiu'}` → `{done:2,total:4}`, `byCharacter.noah={done:1,total:1}`, `byCharacter.sena={done:0,total:1}`, `byCharacter.taion={done:0,total:0}`
  - `nextStep` com `done={a}` → passo `b`; com todos feitos → `null`
  - `groupByChapter` → capítulos `[1,2,'pos']` nessa ordem
  - `filterSteps(steps,{character:'sena'},…)` → ids `['b','c']`; com `hideDone:true` e `done={c}` → `['b']`
  - `pieceDone({stepIds:['a','b']}, {a})` → false; com `{a,b}` → true; `{stepIds:[]}` → false
  - `loadDone` com storage cujo valor é `'{lixo'` → `Set` vazio; ida e volta `saveDone`/`loadDone` preserva ids
  - `importProgress(exportProgress({a,'sumiu'}), steps)` → `Set{a}`; `importProgress('oi', steps)` e `importProgress('{"app":"outro","done":[]}', steps)` lançam `'Arquivo de progresso inválido'`
- [ ] **Step 3: Rodar `npm test`** → FAIL (módulo não existe)
- [ ] **Step 4: Implementar `src/progress.js`** com as assinaturas acima
- [ ] **Step 5: Rodar `npm test`** → todos PASS
- [ ] **Step 6: Commit** `git add -A && git commit -m "lógica de progresso com testes"`

### Task 2: Formato dos dados e validador

**Files:**
- Create: `scripts/validate-data.mjs`, `src/validate.js`, `data/steps.json` e `data/team.json` mínimos (1 passo e 1 membro de exemplo, a substituir na Task 3)
- Test: `tests/validate.test.js`

**Interfaces:**
- Consumes: `CHARACTERS`, `CHAPTERS` da Task 1
- Produces: `validateData(steps, team) -> string[]` (lista de erros; vazia = ok) em `src/validate.js`; `npm run validate` sai com código 1 e imprime os erros se houver.
- Formato `data/steps.json`: array, na ordem em que se joga, de
  `{ "id": "kebab-case-unico", "chapter": 1..7|"pos", "character": um de CHARACTERS|"todos", "kind": "classe"|"rank"|"missao-heroi"|"missao-ascensao"|"master-skill"|"master-art"|"gema"|"acessorio"|"outro", "text": "o que fazer", "reason": "qual peça do time isso destrava", "source": "https://…", "status": "confirmado"|"a-conferir" }`
- Formato `data/team.json`:
  `{ "members": [ { "character", "class", "build", "role", "rating", "pieces": [ { "type": "classe"|"master-skill"|"master-art"|"gema"|"acessorio", "name", "stepIds": [..] } ] } ], "hero": { "name", "class", "reason", "status" }, "notes": [ "decisões e trocas, com motivo" ] }`

- [ ] **Step 1: Escrever `tests/validate.test.js`**: dados válidos → `[]`; e um teste por regra, cada um checando que algum erro contém o texto indicado:
  - id repetido → `"id repetido"`; chapter `8` → `"capítulo inválido"`; character `"melia"` → `"personagem inválido"`; kind fora da lista → `"tipo inválido"`; `source` vazio ou sem `http` → `"sem fonte"`; status fora da lista → `"status inválido"`
  - `team`: `stepIds` com id inexistente → `"passo inexistente"`; `members` sem exatamente os 6 de `CHARACTERS` → `"time incompleto"`; duas `class` iguais em `members` → `"classe repetida"`
- [ ] **Step 2: Rodar `npm test`** → FAIL
- [ ] **Step 3: Implementar `validateData` e `scripts/validate-data.mjs`** (lê os dois JSON, imprime erros, `process.exit(1)` se houver)
- [ ] **Step 4: Rodar `npm test` e `npm run validate`** → PASS e "dados ok"
- [ ] **Step 5: Commit** `"formato dos dados e validador"`

### Task 3: Coleta dos dados (time final e passos)

Pesquisa, não código. Ler as fontes pelo navegador do canvas (ver Global Constraints).

**Files:**
- Modify: `data/team.json`, `data/steps.json`
- Create: `docs/fontes.md` (o que foi lido, de onde, e cada hipótese resolvida)

**Interfaces:**
- Consumes: formato e `npm run validate` da Task 2

- [ ] **Step 1: Resolver as hipóteses do design** e registrar em `team.notes` e `docs/fontes.md`: (a) dois personagens podem ter a mesma classe ao mesmo tempo?; (b) aptidão S–D de cada personagem nas classes do time (página de cada personagem/classe na wiki); (c) herói de suporte recomendado que não repita classe. Trocas permitidas: mudar qual personagem fica com qual classe de suporte, ou trocar montagem por outra do mesmo papel no guia. **Mudar o atacante (Noah Seraph Element Genesis) → parar e avisar o Cayo.**
- [ ] **Step 2: Preencher `team.json`** com o time do design (Noah Seraph Element Genesis; Lanz Soulhacker Buffer; Eunie War Medic AI Buffer/Flagger; Sena Ogre AI Combo; Mio Yumsmith AI Combo; Taion Lifesage AI Healer), cada `pieces` copiado da montagem no guia: Master Skills, gemas, acessórios, Master Arts e artes da classe.
- [ ] **Step 3: Para cada peça, descobrir de onde vem** (wiki da classe de origem: em que rank libera a Master Art/Skill; gema: receita/onde liberar; acessório: onde se consegue) **e qual personagem deve treinar a classe de origem** (o de melhor aptidão no time).
- [ ] **Step 4: Escrever `steps.json` na ordem de jogo**: missão de herói que traz cada classe (capítulo pela wiki do herói), ranks necessários, missões de ascensão quando a montagem depende delas, gemas e acessórios; Lifesage e Royal Summoner ficam em `"pos"`. Ligar cada peça aos seus `stepIds`.
- [ ] **Step 5: `npm run validate`** → "dados ok"; contar quantos `a-conferir` existem e garantir que nenhum é do time final nem de missão de herói/ascensão do time.
- [ ] **Step 6: Commit** `"dados do time final e passos"`

### Task 4: Página (desktop)

**Files:**
- Create: `index.html`, `styles.css`, `src/app.js`

**Interfaces:**
- Consumes: tudo de `src/progress.js` (Task 1); `data/*.json` via `fetch`.

Layout (≥1200px, duas colunas; abaixo de ~900px empilha):
```
[ XC3 — Rumo ao time final ]      42 / 118 passos  ███████░░░   [Exportar] [Importar]
Próximo passo: Cap. 4 · Sena · ...                             [✓ marcar]
┌ Passos ─────────────────────────────┐ ┌ Time final ─────────────────┐
│ Filtro: [Todos][Noah]…[Sena] [ ]esconder feitos │ cartão por personagem:  │
│ ▼ Capítulo 4 (3/12)                  │ classe · montagem · barra   │
│   ☐ texto · por quê · fonte · [a conferir] │ peças ✓/☐               │
│ ▶ Capítulo 5 (0/12)                  │ herói · notas               │
└──────────────────────────────────────┘ └─────────────────────────────┘
Créditos: guia (beta382 / Discord do Xenoblade) · wiki
```
- [ ] **Step 1: `index.html` + `styles.css`** com a estrutura acima; capítulos como `<details>`, abertos se tiverem passo pendente; selo "a conferir" visível; tema escuro discreto.
- [ ] **Step 2: `src/app.js`**: carrega os JSON, `loadDone(localStorage)`, desenha; marcar/desmarcar chama `saveDone` e redesenha barras, próximo passo e cartões; Exportar baixa `xc3-progresso.json` com `exportProgress`; Importar lê arquivo com `importProgress` e mostra a mensagem de erro sem mexer no progresso se lançar.
- [ ] **Step 3: Verificar no navegador do canvas**: `npx --yes http-server -p 8123 -c-1` (em background) e `maestri portal create http://localhost:8123 "XC3 local"`; marcar 2 passos, recarregar (`maestri portal reload`) e conferir que ficaram; importar um arquivo inválido e ver a mensagem; `maestri portal screenshot` em 1900px e com `maestri portal resize "XC3 local" 800 900`.
- [ ] **Step 4: Commit** `"página desktop"`

### Task 5: Publicar

**Files:**
- Create: `README.md` (o que é, link da página, créditos, como corrigir dados: editar `data/*.json` e rodar `npm run validate`)

- [ ] **Step 1: README** e `npm test && npm run validate` → PASS / "dados ok"; commit.
- [ ] **Step 2: Criar o repositório público `cayorangel/xc3-progresso`** — não há `gh` nesta máquina: pedir ao Cayo para criar em github.com/new (vazio, público) ou para instalar o `gh`; depois `git remote add origin https://github.com/cayorangel/xc3-progresso.git` e `git push -u origin main` (pedir confirmação do Cayo antes do push).
- [ ] **Step 3: Ligar o GitHub Pages** (Settings → Pages → branch `main`, `/root`) — pelo Cayo ou pelo navegador do canvas — e abrir `https://cayorangel.github.io/xc3-progresso/` no portal para conferir.
- [ ] **Step 4: Atualizar o cérebro**: criar `C:\Users\Cayo\cerebro\30-projetos\xc3-progresso\xc3-progresso.md` (Objetivo, Estado atual, Próximos passos, Arquivos com links) e a entrada do dia em `70-diario/`.
