# Central do Canedo

O mercado de 2027 dos 40 clubes das Séries A e B do Brasileirão: quem chega, quem sai, quem está livre, os elencos e um jogo de trocas entre os clubes com a balança do Canedo.

Por [@vcanedo](https://youtube.com/@vcanedo). No ar em https://vcanedo88.github.io/central-do-canedo/

## Links fixos
- Página inicial: https://vcanedo88.github.io/central-do-canedo/#mercado (Mercado › Por data)
- Mercado por clube: `#mercado/por-clube` · Só saídas: `#mercado/saidas` · Só chegadas: `#mercado/chegadas` · Livres: `#livres` · Ranking da janela: `#mercado/ranking` · Vende ou não?: `#vende` · Como funciona: `#como-funciona` · Sugestões: `#sugestoes`
- Um clube: `time/<nome-sem-acento>/`, ex.: `time/flamengo/`, com escudo e nome na prévia do link; o elenco dele: `time/flamengo/#elenco/flamengo`. As páginas são geradas por `python3 ferramentas/paginas.py` (só rodar de novo se um clube entrar, sair ou mudar de nome ou escudo)
- Renovações: `#mercado/renovacoes`
- Elenco de um clube: `#elenco/<nome-sem-acento>`, ex.: `#elenco/flamengo`, `#elenco/atletico-mg`, `#elenco/inter-de-limeira`
- Série inteira: `#elencos/serie-a` e `#elencos/serie-b` · Troca montada: `#t=...` (gerado pela mesa)

## Fontes
- Elencos, contratos, valores de mercado e transferências: Transfermarkt.
- Notas de desempenho: FotMob (dados Opta), Série A 2026 e 2025.
- Contratações oficiais, encaminhadas e renovações (`mercado.js`): clubes, imprensa e tabela de Arthur Silva (@arthursilvav), conferidos com o Transfermarkt; atualizado em rondas diárias.
- Fotos: acervo @vcanedo. Bandeiras: [flag-icons](https://github.com/lipis/flag-icons) (licença MIT, em `bandeiras/`).

Se faltam dados, é só uma opinião.

- Estatísticas da ficha do jogador (jogos, titular, gols, assistências, minutos): Transfermarkt, todas as competições oficiais da última temporada, só pelo último clube em que o jogador atuou, consulta em 15 e 17/12/2026.
- Escudos dos clubes da Série B e de outros clubes: acervo @vcanedo e Wikipédia (Ferroviária, Inter de Limeira, Maringá e clubes de fora das Séries A e B).
- Escudos novos: `node ferramentas/faltando.js` lista os clubes sem escudo; `ferramentas/coletar.js` (Chrome, na Wikipédia) e `ferramentas/aplicar.py` baixam, recortam e registram em `escudos.js`.

## Votos do público (Vende ou não? e trocas mais feitas)
- Servidor: `ferramentas/votos.gs`, no Apps Script de dentro de uma planilha do @vcanedo (só enxerga essa planilha). As instruções para ligar estão no topo do arquivo; a URL vai em `PUB_URL`, no `index.html`. Sem URL, a aba fica escondida (dá para testar em `#vende`).
- Guarda só o voto e um número aleatório do navegador. Porcentagens só aparecem com 20 votos ou mais no jogador; os totais se refazem a cada 10 minutos.

- Sugestões dos visitantes: mesmo servidor (`doPost` do `votos.gs`), na aba `sugestoes` da planilha; só o @vcanedo lê. A aba está ligada desde 28/12/2026 e só aparece no endereço público; para desligar, ponha `SUG = false` no `index.html`.
- Ícone na tela inicial do celular: `app.webmanifest`, `app/icone-*.png` e o bloco "ícone na tela inicial" do `index.html` (nome CANEDO.IO). No Android abre o pedido do navegador; no iPhone mostra os passos conforme a versão do Safari (27: menu ☰; 26: •••; 18 ou menos: Compartilhar na barra).
