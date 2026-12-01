# HealthTech Gestão — RDC nº 509/2021

Aplicação web de apoio à gestão de tecnologias em saúde, rastreabilidade de equipamentos, manutenções, documentos (GED), riscos e conformidade baseada na RDC nº 509/2021.

## Como publicar no GitHub Pages

Este repositório já inclui o workflow automático em `.github/workflows/deploy.yml` e a configuração de caminhos relativos (`base: './'`) no Vite.

1. Envie os arquivos para o branch `main` no GitHub.
2. No repositório no GitHub, acesse **Settings → Pages**.
3. Em **Build and deployment → Source**, selecione **GitHub Actions**.
4. Aguarde a conclusão do workflow **Deploy to GitHub Pages** na aba **Actions** e acesse o link gerado.

## Desenvolvimento local

```bash
npm install
npm run dev
```
