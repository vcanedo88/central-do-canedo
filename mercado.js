// Contratações acompanhadas além do Transfermarkt. Atualizado à mão ou pela tarefa diária.
// st: "oficial" (anunciada pelo clube), "encaminhada" (acerto noticiado, ainda sem anúncio oficial) ou "renovou" (renovação anunciada; c = clube, ct = novo fim de contrato AAAAMMDD)
// c: código do clube que contrata · n: jogador · p: posição (G, Z, LD, LE, V, M, A, CA) · de: clube de origem (se conhecido)
// pid: id do Transfermarkt quando o jogador já está nos elencos do site; numa contratação oficial, ele muda de clube no jogo de trocas
// ct: fim do contrato novo (AAAAMMDD), quando divulgado · f: fonte · d: data da informação (AAAA-MM-DD)
window.MERCADO = {
  atualizado: "16/12/2026",
  fonte: "Clubes, técnicos e tabela de Arthur Silva (@arthursilvav) de 14/12/2026, conferida com o Transfermarkt e a imprensa",
  itens: [
    {c: "CRU", n: "Lucas Villalba", p: "Z", st: "renovou", pid: 240913, ct: "20281231", f: "Cruzeiro (renovação até dez/2028)", d: "2026-12-15"},
    {c: "JUV", n: "Edenilson", p: "M", de: "Botafogo", st: "encaminhada", pid: 169052, f: "ge (via Lance)", d: "2026-12-16"},
    {c: "NOV", n: "Marcelo Hermes", p: "LE", de: "Criciúma", st: "oficial", pid: 348769, f: "Novorizontino (X)", d: "2026-12-15"},
    {c: "NOV", n: "Ronald Barcellos", p: "A", de: "Maringá", st: "oficial", pid: 1082968, f: "Novorizontino (X): renovou o vínculo", d: "2026-12-15"},
    {c: "NOV", n: "Lucas Ribeiro", p: "Z", de: "Goiás", st: "oficial", pid: 605893, f: "Novorizontino (X)", d: "2026-12-15"},
    {c: "NOV", n: "Carlos Eduardo", p: "A", de: "Mirassol", st: "oficial", pid: 363794, f: "Novorizontino (X)", d: "2026-12-14"},
    {c: "NOV", n: "Léo Naldi", p: "V", de: "Vitória", st: "oficial", pid: 859135, f: "Novorizontino (X): exerceu o direito de compra", d: "2026-12-14"},
    {c: "NOV", n: "Jefferson Maciel", p: "Z", de: "Avaí", st: "oficial", pid: 1012161, ct: "20281231", f: "Novorizontino (X): contrato até 2028", d: "2026-12-14"},
    {c: "MIR", n: "Léo Pelé", p: "Z", de: "Athletico-PR", st: "oficial", pid: 403296, f: "Mozart, técnico do Mirassol", d: "2026-12-15"},
    {c: "VAS", n: "Robert Renan", p: "Z", de: "Zenit", st: "oficial", pid: 958598, f: "@arthursilvav", d: "2026-12-14"},
    {c: "VIT", n: "Ramon", p: "LE", de: "Internacional", st: "oficial", pid: 663578, f: "@arthursilvav", d: "2026-12-14"},
    {c: "CFC", n: "Vinicius Eduardo", p: "Z", de: "Chapecoense", st: "encaminhada", pid: 1141141, f: "@arthursilvav", d: "2026-12-14"},
    {c: "GRE", n: "Mandaca", p: "V", de: "Juventude", st: "encaminhada", pid: 892091, f: "@arthursilvav", d: "2026-12-14"},
    {c: "GRE", n: "Crystopher", p: "V", de: "CRB", st: "encaminhada", pid: 730982, f: "@arthursilvav", d: "2026-12-14"},
    {c: "JUV", n: "Thiaguinho", p: "A", st: "encaminhada", f: "@arthursilvav", d: "2026-12-14"},
    {c: "NOV", n: "Hereda", p: "LD", de: "CRB", st: "encaminhada", pid: 634139, f: "@arthursilvav", d: "2026-12-14"},
    {c: "NOV", n: "Perotti", p: "CA", de: "Chapecoense", st: "encaminhada", pid: 432959, f: "@arthursilvav", d: "2026-12-14"},
    {c: "VAS", n: "Carlos Vinícius", p: "CA", de: "Grêmio", st: "encaminhada", pid: 525287, f: "@arthursilvav", d: "2026-12-14"},
    {c: "VAS", n: "Lucas Rodrigues", p: "V", de: "Goiás", st: "encaminhada", pid: 1257109, f: "@arthursilvav", d: "2026-12-14"},
    {c: "VAS", n: "Henry Mosquera", p: "A", de: "Bragantino", st: "encaminhada", pid: 975191, x: "€4.5mi", f: "Venê Casagrande (compra parcelada, contrato de 4 temporadas)", d: "2026-12-16"},
    {c: "VAS", n: "Cuiabano", p: "LE", de: "Nottingham Forest", st: "encaminhada", pid: 891353, f: "@arthursilvav", d: "2026-12-14"},
    {c: "VIL", n: "César Martins", p: "Z", de: "Criciúma", st: "encaminhada", pid: 269467, f: "@arthursilvav", d: "2026-12-14"},
    {c: "VIL", n: "Lucas Rodrigues", p: "Z", st: "encaminhada", f: "@arthursilvav", d: "2026-12-14"},
    {c: "VIL", n: "Eduardo Ribeiro", p: "LD", st: "encaminhada", f: "@arthursilvav", d: "2026-12-14"},
    {c: "VIL", n: "Káká", p: "CA", st: "encaminhada", f: "@arthursilvav", d: "2026-12-14"},
    {c: "VIL", n: "Cristiano", p: "V", st: "encaminhada", f: "@arthursilvav", d: "2026-12-14"},
    {c: "VIT", n: "Richard", p: "G", st: "encaminhada", f: "@arthursilvav", d: "2026-12-14"},
    {c: "VIT", n: "Carlos Terán", p: "Z", de: "Athletico-PR", st: "encaminhada", pid: 649184, f: "@arthursilvav", d: "2026-12-14"},
    {c: "VIT", n: "Cacá", p: "Z", de: "Corinthians", st: "encaminhada", pid: 603122, f: "@arthursilvav", d: "2026-12-14"}
  ]
};
