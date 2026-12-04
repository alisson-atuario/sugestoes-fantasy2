// Contador de participações por campanha — Google Apps Script ligado a uma planilha
//
// INSTALAÇÃO
// 1. Crie uma Google Sheet (ex.: "Participações Fantasy 2").
// 2. Na planilha: Extensões → Apps Script. Apague o código e cole este.
// 3. Salve. Rode a função "configurar" uma vez (menu de funções → configurar → Executar)
//    e autorize. Isso cria a aba "Registros" com o cabeçalho.
// 4. Implantar → Nova implantação → App da Web
//    Executar como: Eu | Quem pode acessar: Qualquer pessoa
// 5. Copie a URL terminada em /exec e cole em CONTADOR_URL no index.html.
//
// USO
// - Cada linha da aba "Registros" é uma participação: Data | Campanha | Torre.
// - Para zerar uma campanha (ex.: depois dos testes), apague as linhas dela na planilha.
// - Ao mudar este código, use Implantar → Gerenciar implantações → editar (lápis)
//   → Versão: Nova versão. Assim a URL /exec continua a mesma.

const ABA = 'Registros';
const TORRES = ['1', '2', '3', '4', '5'];

function configurar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(ABA) || ss.insertSheet(ABA);
  if (sh.getLastRow() === 0) sh.appendRow(['Data', 'Campanha', 'Torre']);
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const campanha = String(p.c || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 60);
  if (!campanha) return json({ erro: 'campanha ausente' });

  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA);

  if (p.acao === 'add') {
    const torre = TORRES.indexOf(String(p.torre)) >= 0 ? String(p.torre) : '?';
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sh.appendRow([new Date(), campanha, torre]);
    } finally {
      lock.releaseLock();
    }
  }

  return json(resumo(sh, campanha));
}

function resumo(sh, campanha) {
  const n = { n: 0, porTorre: {} };
  const last = sh.getLastRow();
  if (last < 2) return n;
  const linhas = sh.getRange(2, 2, last - 1, 2).getValues(); // Campanha, Torre
  for (const [c, t] of linhas) {
    if (c !== campanha) continue;
    n.n++;
    const k = String(t);
    n.porTorre[k] = (n.porTorre[k] || 0) + 1;
  }
  return n;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
