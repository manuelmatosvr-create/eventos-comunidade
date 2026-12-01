# Como enviar eventos

Qualquer pessoa pode publicar eventos neste repositório de duas maneiras:

## 1. Pelo formulário (sem precisar programar) — Recomendado

1. Acesse a aba **Issues** do repositório no GitHub.
2. Clique em **New issue** e escolha **Novo Evento**.
3. Preencha título, data, local, link (como Facebook Events, Instagram, Sympla etc.) e descrição.
4. Envie a issue.
5. Quando um administrador adicionar a label **`aprovado`**, uma GitHub Action publica o evento automaticamente em `data/events.json` e no site!

> **Dica para administradores:** Se quiser que qualquer evento enviado seja publicado imediatamente sem aprovação manual, basta editar `.github/workflows/publish-event.yml` e trocar o gatilho `labeled` por `opened`.

## 2. Via Pull Request (para desenvolvedores)

Edite o arquivo `data/events.json` adicionando um objeto no array seguindo o padrão:

```json
{
  "id": "meu-evento-2026-12-20",
  "title": "Nome do Evento",
  "category": "Social & Comunidade",
  "format": "Presencial",
  "startDate": "2026-12-20T19:00",
  "endDate": "2026-12-20T22:00",
  "location": "Endereço ou Link",
  "organizer": "Organizador",
  "externalLink": "https://www.facebook.com/events/...",
  "coverImage": "https://...",
  "description": "Descrição completa do evento.",
  "submittedBy": "seu-usuario-github",
  "createdAt": "2026-12-01T18:00:00Z"
}
```
