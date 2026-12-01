# Mural de Eventos da Comunidade

Um projeto pronto para hospedar no **GitHub** (com **GitHub Pages** e **GitHub Actions**) onde qualquer pessoa pode divulgar e descobrir eventos — com visual inspirado no **Eventos do Facebook**.

## O que vem incluído

- **Formulário fácil no GitHub (Issue Forms):** Pessoas sem conhecimento de programação podem clicar em *Criar Evento* e preencher um formulário estruturado (`.github/ISSUE_TEMPLATE/novo-evento.yml`).
- **Publicação automática (GitHub Actions):** Ao aprovar a issue com a label `aprovado`, o workflow (`.github/workflows/publish-event.yml`) valida os dados, salva em `data/events.json`, comenta na issue e fecha automaticamente.
- **Site pronto para GitHub Pages:** Interface responsiva estilo *Eventos do Facebook* (`index.html`, `styles.css`, `app.js`) com busca, filtros por categoria e formato, abas de *Próximos* e *Passados*, botão de *Tenho interesse* (salvo no navegador), link direto para eventos no Facebook/externos e exportação `.ics` para Google Calendar / Apple Calendar.

---

## Como colocar no GitHub (passo a passo)

Como este ambiente pode não ter o `git` instalado, você pode subir tudo diretamente pelo site do GitHub em menos de 3 minutos:

1. Acesse [github.com/new](https://github.com/new) e crie um repositório público (ex: `eventos-comunidade`).
2. Na página do repositório criado, clique em **uploading an existing file** (ou use o GitHub Desktop / `git push`).
3. Arraste **todos os arquivos e pastas** desta pasta (`eventos-hub`), incluindo a pasta oculta `.github`, e faça o commit.
   > **Atenção:** No Windows, certifique-se de incluir a pasta `.github` (ative "Itens ocultos" no Explorador de Arquivos se não estiver visível).
4. **Ative as permissões do GitHub Actions:**
   - Vá em **Settings → Actions → General → Workflow permissions**.
   - Selecione **Read and write permissions** e clique em **Save**.
5. **Ative o GitHub Pages:**
   - Vá em **Settings → Pages**.
   - Em **Source**, escolha **Deploy from a branch** → Branch `main` → pasta `/ (root)` e clique em **Save**.
6. **Configure o link do formulário no site:**
   - Em `app.js`, se necessário, ajuste `REPO_OWNER` e `REPO_NAME` no topo do arquivo (em URLs `*.github.io/<repo>`, o site detecta automaticamente!).

---

## Como testar localmente no Windows

Execute o script de preview no PowerShell dentro da pasta do projeto:

```powershell
.\preview.ps1
```

Depois abra `http://localhost:8080` no navegador.
