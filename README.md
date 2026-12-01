# VBR MANUTENCAO E REPARACAO DE MAQUINAS E EQUIPAMENTOS INDUSTRIAIS LTDA

Sistema de gestão de equipamentos, manutenções, documentos (GED), conformidade RDC nº 509/2021 e relatórios impressos em papel ou PDF.

## Como abrir no navegador pelo GitHub (GitHub Pages)

Este repositório suporta **duas formas** de publicação no GitHub Pages (computador, iPad ou celular):

### Opção 1 — Pela pasta `/docs` (mais rápida, sem configuração extra)
1. Envie todos os arquivos do projeto (incluindo a pasta `docs/`) para o branch `main` no GitHub.
2. No repositório no GitHub, acesse **Settings → Pages**.
3. Em **Build and deployment → Source**, deixe **Deploy from a branch**.
4. Em **Branch**, selecione `main` e mude a pasta de `/ (root)` para **`/docs`**, depois clique em **Save**.
5. Aguarde ~1 minuto e abra o link exibido no topo da página (`https://seu-usuario.github.io/seu-repositorio/`).

> Observação: sempre que alterar o código-fonte em `src/`, rode `npx vite build --outDir docs` antes de enviar ao GitHub se usar a Opção 1.

### Opção 2 — Automática via GitHub Actions
1. Acesse **Settings → Pages** no repositório.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. A cada envio para `main`, o workflow `.github/workflows/deploy.yml` compila e publica automaticamente.

## Desenvolvimento local

```bash
npm install
npm run dev
```
