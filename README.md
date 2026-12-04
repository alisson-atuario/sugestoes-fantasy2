# Sugestões Fantasy 2

Páginas para os moradores enviarem sugestões à síndica **pelo próprio e-mail** (e, se quiserem, pelo WhatsApp), com um contador de participações por torre.

- **Site:** `https://alisson-atuario.github.io/sugestoes-fantasy2/`
- **Planilha:** Google Sheets "Participações Fantasy 2". Guarda quem participou.
- **Cada campanha** é uma pasta com uma página própria.

---

## Como funciona

```
Morador abre a página → preenche nome/torre/apto → clica em enviar
        │                                              │
        │                               abre o e-mail/WhatsApp DELE, já preenchido
        │
        └──→ a página avisa o Apps Script → grava uma linha na planilha
```

| O quê | Onde fica |
|---|---|
| Texto da campanha, e-mails de destino, WhatsApp | `index.html` de cada pasta (GitHub) |
| Registros de participação (data, campanha, torre) | Aba **Registros** da planilha |
| O "contador" (o código que grava na planilha) | Projeto Apps Script independente (script.google.com), que aponta para a planilha pelo `PLANILHA_ID` |

A planilha **nunca** guarda nome, apartamento ou texto. Guarda só data, campanha e torre.

---

## Estrutura do repositório

```
sugestoes-fantasy2/
├── index.html                  ← página inicial: lista as campanhas
├── README.md
├── contador.gs                 ← cópia do código do Apps Script (só backup)
├── pautas-votacao/
│   └── index.html              → .../sugestoes-fantasy2/pautas-votacao/
└── outra-sugestao/
    └── index.html              → .../sugestoes-fantasy2/outra-sugestao/
```

Cada pasta com um `index.html` vira um endereço do mesmo site. O `index.html` da **raiz** é a página inicial (`.../sugestoes-fantasy2/`), com a lista de todas as campanhas. Você pode mandar no grupo o link da raiz (fixo) ou o da campanha (direto).

---

## 1. Configuração inicial (fazer uma vez só)

### 1.1 Planilha + contador

1. Crie uma Google Sheet com o nome **Participações Fantasy 2** e copie o ID dela (no endereço, entre `/d/` e `/edit`).
2. Abra **script.new**. O script fica **independente**, fora da planilha: o projeto criado por Extensões → Apps Script deu erro.
3. Apague o código que aparece, cole todo o conteúdo de `contador.gs` e confira se `PLANILHA_ID` é o ID da sua planilha. Salve (ícone de disquete).
4. No menu de funções (ao lado de **Run / Executar**), escolha **`configurar`** e clique em **Run**.
   - Clique em **Authorize access**, escolha sua conta, depois **Advanced → Go to … (unsafe) → Allow**.
   - Isso cria a aba **Registros** com as colunas `Data | Campanha | Torre`.
   - Para testar pelo editor, rode **`testar`**: deve aparecer uma linha `teste` na planilha.
5. Clique em **Deploy → New deployment**:
   - Engrenagem ⚙ → **só Web app** (não marque Library)
   - **Execute as:** Me
   - **Who has access:** **Anyone** (não "Anyone with Google account")
   - **Deploy**
6. Copie a **Web app URL** (a que termina em `/exec`). Ela é a sua `CONTADOR_URL`.

**Teste:** abra no navegador:
```
SUA_URL/exec?c=teste&acao=add&torre=1
```
Deve aparecer `{"n":1,"porTorre":{"1":1}}` e uma linha nova na aba Registros. Depois apague essa linha.

### 1.2 Aba de resumo (opcional, recomendado)

Crie uma aba **Resumo** e cole na célula **A1**:
```
=QUERY(Registros!A:C; "select B, C, count(A) where B is not null group by B, C order by B, C"; 1)
```
Mostra o total de participações por campanha e por torre, atualizado sozinho.

Também vale criar uma aba **Campanhas** à mão, para saber o que é cada código:

| Código | Título | Link | Início | Encerrada em |
|---|---|---|---|---|
| pautas-votacao-2026-12 | Canal de pautas + votação estendida | .../pautas-votacao/ | 04/12/2026 | |

### 1.3 GitHub Pages

1. Crie um repositório **público** chamado `sugestoes-fantasy2`.
2. Suba o `index.html` da raiz, o `README.md`, o `contador.gs` e a pasta `pautas-votacao/` com o `index.html` dela dentro.
3. **Settings → Pages → Build and deployment:**
   - Source: **Deploy from a branch**
   - Branch: **main** / pasta **/ (root)** → **Save**
4. Depois de 1 a 2 minutos, o link aparece no topo dessa mesma tela.

---

## 2. Configurar uma página (`index.html`)

Abra o `index.html` e procure o bloco **CONFIGURE AQUI** (início do `<script>`, perto do fim do arquivo):

```js
// ====== CONFIGURE AQUI ======
const PARA = ["sindica@exemplo.com"];
const CC   = ["subsindico@exemplo.com", "conselho@exemplo.com"];
const ASSUNTO = "Sugestões: canal de pautas e votação com prazo estendido";
const WHATS = "5585XXXXXXXXX";
const CONTADOR_URL = "";
const CAMPANHA = "pautas-votacao-2026-12";
const ENCERRADA = "";
// ============================
```

| Campo | O que colocar | Exemplo |
|---|---|---|
| `PARA` | E-mail(s) de quem recebe | `["sindica@email.com"]` |
| `CC` | E-mails em cópia (pode deixar `[]`) | `["sub@email.com", "conselho@email.com"]` |
| `ASSUNTO` | Assunto do e-mail | `"Sugestão: lombadas no condomínio"` |
| `WHATS` | Número só com dígitos: 55 + DDD + número com o 9 | `"5585999998888"` |
| `CONTADOR_URL` | URL `/exec` do Apps Script (**a mesma para todas as campanhas**) | `"https://script.google.com/macros/s/.../exec"` |
| `CAMPANHA` | Código **único** da campanha: letras, números e hífen, sem espaço nem acento | `"lombadas-2027-01"` |
| `ENCERRADA` | Vazio = aberta. Com texto = encerrada | `""` |

### Onde mudar os textos

| Texto | Onde fica no `index.html` |
|---|---|
| Título e explicação da página | No topo do `<body>`: `<h1>`, `<p>` e a lista `<ol>` |
| Corpo do **e-mail** | Função `corpo(d)` no `<script>` |
| Mensagem do **WhatsApp** | Função `whatsTexto(d)` no `<script>` |

Dentro dos textos, `${d.nome}`, `${d.torre}`, `${d.apto}` e `${com}` são preenchidos automaticamente. **Não apague** esses trechos nem as crases `` ` `` que abrem e fecham o texto.

---

## 3. Criar uma nova campanha

1. No GitHub, crie uma pasta nova, por exemplo `lombadas/`. Dica: em **Add file → Create new file**, digite `lombadas/index.html` e a pasta é criada junto.
2. Cole o conteúdo de um `index.html` existente.
3. Altere:
   - [ ] `CAMPANHA` → um código **novo** (ex.: `"lombadas-2027-01"`)
   - [ ] `ASSUNTO`
   - [ ] `ENCERRADA` → `""`
   - [ ] Título, explicação e lista (`<h1>`, `<p>`, `<ol>`)
   - [ ] `corpo(d)` e `whatsTexto(d)`
   - [ ] `PARA` / `CC` / `WHATS`, se forem outros destinatários
4. **Commit changes.** Em 1 a 2 minutos estará em `.../sugestoes-fantasy2/lombadas/`.
5. Adicione a campanha na **página inicial**: no `index.html` da raiz, inclua um bloco na lista `CAMPANHAS`:
   ```js
   {
     pasta: "lombadas",                       // nome exato da pasta
     titulo: "Lombadas nas vias internas",
     descricao: "Pedido de redutores de velocidade nas ruas do condomínio.",
     inicio: "15/01/2027",
     encerrada: false
   },
   ```
   Separe cada bloco do anterior com **vírgula**.
   Anote também na aba **Campanhas** da planilha.
6. Faça um teste em **aba anônima** e apague a linha de teste na planilha.
7. Mande o link no grupo.

Não precisa mexer no Apps Script nem na `CONTADOR_URL`.

---

## 4. Encerrar uma campanha

No `index.html` da campanha:
```js
const ENCERRADA = "Encerrada em 20/01/2027. Pauta incluída na assembleia de fevereiro.";
```
Commit. O formulário e os botões somem, aparece o aviso de encerramento, e o contador continua visível.

Na página inicial (`index.html` da raiz), mude a campanha para `encerrada: true`. Ela passa para a seção **Encerradas**.

Para **reabrir**, volte para `""`.

Para **tirar do ar** de vez, apague a pasta. O link passa a dar erro 404, mas os registros na planilha continuam.

---

## 5. Ver os resultados

- **Na página:** clique em *"Ver quantos moradores já participaram"* (link discreto no rodapé). Mostra o total e a divisão por torre.
- **Na planilha:** aba **Resumo**, ou filtre a aba **Registros** pela coluna Campanha.
- **Pelo navegador:** `SUA_URL/exec?c=CODIGO-DA-CAMPANHA`

---

## 6. Testes e zerar

- Cada aparelho conta **uma vez por campanha**. Para testar de novo, use uma **aba anônima** nova.
- **Zerar uma campanha:** apague na aba **Registros** as linhas com o código dela (filtre pela coluna Campanha, selecione as linhas, botão direito, **Excluir linhas**).
- **Sempre** apague os testes antes de divulgar o link.

---

## 7. Alterar o código do Apps Script

1. Edite e salve o código.
2. **Deploy → Manage deployments →** ícone de lápis **→ Version: New version → Deploy**.

**Não** use *New deployment* para atualizar: isso cria uma URL nova, e todas as páginas teriam que ser alteradas.

Mantenha o `contador.gs` do repositório igual ao código do Apps Script, como backup.

---

## 8. Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Botões cinza / não clicam | Nome, torre ou apto vazios | Preencher os três campos |
| "Contador não configurado." | `CONTADOR_URL` vazia | Colar a URL `/exec` |
| "Não foi possível carregar agora." | URL errada, `/dev` em vez de `/exec`, ou acesso não está em **Anyone** | Conferir a URL e o *Who has access* em Manage deployments |
| "Page Not Found" / "unable to open the file" na URL `/exec` | Implantação com defeito ou várias contas Google logadas | Testar em janela anônima; se persistir, **New deployment** (só Web app) e usar a URL nova |
| "An unknown error has occurred" ao rodar no editor | Projeto do Apps Script com defeito | Criar um projeto novo em script.new com o mesmo `contador.gs` |
| Contador não sobe no meu teste | Aparelho já contou nessa campanha | Usar aba anônima |
| `{"erro":"campanha ausente"}` | URL testada sem `?c=...` | Normal. Inclua `?c=codigo` |
| "Abrir no meu app de e-mail" não faz nada | Celular sem app de e-mail configurado | Usar **Abrir no Gmail** ou **Copiar texto** |
| Mudei a página e nada mudou | Cache ou o GitHub ainda publicando | Esperar 1 a 2 min e recarregar (Ctrl+Shift+R) |
| Página inicial em branco | Faltou vírgula entre blocos em `CAMPANHAS` | Conferir as vírgulas e chaves `{ }` |
| Card da página inicial dá erro 404 | `pasta` diferente do nome real da pasta | Usar o nome exato (maiúsculas contam) |
| Campanha nova soma com a antiga | `CAMPANHA` repetido | Usar um código novo |

---

## Limites (para não esquecer)

- O contador registra **cliques nos botões**, não e-mails efetivamente enviados.
- Quem souber a URL do Apps Script consegue somar registros falsos. Use o número como indicador, não como prova formal.
- Se `WHATS` estiver preenchido, o número fica visível no código da página, que é pública.