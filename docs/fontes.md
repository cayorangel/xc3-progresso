# Fontes e decisões dos dados

Lido em 13/12/2026 pelo navegador do canvas do Maestri. A wiki (Fandom) recusa leitura automática.

## Fontes
- Guia: "Xenoblade Chronicles 3 Postgame Combat: Guide and Mechanics" (beta382 e Discord do Xenoblade). Seções Party Building, Buildcrafting e Class Builds: https://docs.google.com/document/d/1jk31xdLvfPrOjoQtGr-6PRH_4Cd2B_k_dFGSS6vSJ1g/mobilebasic
- Wiki, página de cada classe: em que rank cada Master Art e cada Master Skill é liberada, e quanto CP cada personagem precisa. Exemplo: https://xenoblade.fandom.com/wiki/Seraph
- Wiki, Hero Quest: capítulo, local, nível e requisitos das missões de herói e de ascensão. https://xenoblade.fandom.com/wiki/Hero_Quest
- Wiki, Battle Arts (seção Master Arts): "A Master Art will be automatically unlocked upon unlocking a class and a second Master Art is unlocked upon reaching Rank 10. Upon reaching the maximum rank for a class, that class's Talent Art is unlocked as a Master Art."
- Wiki, Soulhacker: qual monstro único dá cada arte ou habilidade, e como evoluí-la.
- Wiki, página de cada acessório: onde conseguir.
- Wiki, Gem (XC3): as gemas são fabricadas uma vez e todos os personagens podem usar a mesma.

## Hipóteses do design
- **Dois personagens com a mesma classe:** não confirmei. Não importa para este time, porque as 6 classes são diferentes (o validador recusa classe repetida).
- **Aptidão:** a wiki mostra a nota em imagem, mas mostra o CP que cada personagem precisa para liberar a classe. Usei o CP no lugar da nota. As escolhas estão explicadas nas notas de `data/team.json`.
- **Herói:** Nia (Lifesage), para cura extra. A Defensora do time agora é a Mio (Noponic Champion).

## DLC (13/12/2026)
O Cayo tem todas as DLCs. Com isso entraram Lapidarist (Eunie: Flagger com cura ★★★★★ e Beaming Edge), Noponic Champion (Mio: suporte de combo e Defensora) e Tri-Slash (Taion). Fontes: páginas Lapidarist e Noponic_Champion da wiki, e as montagens das duas classes no guia.

## Espaços de equipamento e herói (17/12/2026)
- Cada personagem usa 3 Master Skills, 3 gemas e 3 acessórios; o 2º e o 3º espaço abrem por nível (Master Skill e acessório: 30 e 50). Páginas Skill_(XC3) e Accessory_(XC3) da wiki. O validador exige os 3.
- Os espaços "Flex" do guia foram preenchidos com opções da lista dele. A escolha entre as opções é minha, por desempenho e não por facilidade (pedido do Cayo), e está explicada nas notas de `data/team.json`.
- Herói: o guia (Party Building) diz que não usa Master Arts, Master Skills nem gemas escolhidas. A wiki diz que os acessórios dele só mudam depois de zerar (Accessory_(XC3)) e lista as gemas fixas da Nia (página Nia).
- Acessório do Noah: o guia recomenda "Damage Up Per Buff" ao atacante de um time com Flagger (seção Lapidarist). É fabricado pela Masha.

## Receitas das gemas (17/12/2026)
- Receita do nível X e troca por 99 Nopon Coins de ouro: página de cada gema na wiki. As nove receitas batem com as do RPGSite, menos um nome na Steady Striker: Medooz Aluahjsl (wiki) e Medooz Tentacle (RPGSite).
- Onde cada inimigo aparece: RPGSite (guia de gemas de Adam Vitale). Agnian Dog Tag e Ether Cylinder: wiki.

## Onde os passos foram encaixados (escolha minha)
- O capítulo de cada passo é o capítulo em que a classe ou a missão fica disponível, segundo a wiki.
- Gemas e acessórios lendários ficam em "pós-história", porque dependem de inimigos de nível alto ou de baús do fim de jogo. Os comuns podem ser feitos antes.
