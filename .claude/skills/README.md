# Skills do projeto

Esta pasta guarda as skills do Claude Code usadas nos projetos da Heinen And Company.
O Claude Code encontra automaticamente toda skill que estiver aqui quando trabalha neste repositório.

## Como instalar uma skill

Cada skill fica em uma subpasta própria, com um arquivo `SKILL.md` dentro:

```
.claude/skills/
  nome-da-skill/
    SKILL.md        # obrigatório: instruções da skill
    ...             # opcional: scripts, modelos, imagens de apoio
```

O `SKILL.md` começa com um cabeçalho YAML:

```markdown
---
name: nome-da-skill
description: Uma frase dizendo quando o Claude deve usar esta skill.
---

Instruções da skill aqui.
```

Para instalar uma skill pronta, copie a pasta dela inteira para cá e faça commit.

## Skills instaladas e de onde vieram

| Skill | Origem |
|---|---|
| ponytail | skills da conta do Claude |
| seguranca-codigo, hacker-etico, conselho | skills da conta do Claude (Adryan) |
| impeccable | plugin Impeccable |
| firecrawl-* | plugin Firecrawl |
| webapp-testing | github.com/anthropics/skills |
| shadcn | github.com/shadcn-ui/ui |
| gsap-* | github.com/greensock/gsap-skills |
| figma-* (menos swiftui, shaders e generative-plugins) | github.com/figma/mcp-server-guide (usa o MCP do Figma, em `.mcp.json`) |
| react-best-practices, composition-patterns | github.com/vercel-labs/agent-skills |
| accessibility-*, shared | github.com/AccessLint/skills (usa o MCP do AccessLint, em `.mcp.json`) |

## Skills removidas (17/12/2026) e por quê

Para evitar que várias skills disputem o mesmo pedido, ficou uma skill por função.

| Removida | Motivo | Quem cobre agora |
|---|---|---|
| frontend-design, ui-ux-pro-max, bencium-controlled-ux-designer, bencium-innovative-ux-designer | Quatro skills de direção visual fazendo o mesmo trabalho. Em testes publicados com o mesmo pedido e o mesmo modelo, a Impeccable tirou 92, a frontend-design 64 e a ui-ux-pro-max 56, quase igual ao Claude sem skill (51) | impeccable |
| web-design-guidelines | Revisão de UI e acessibilidade, que já é feita pela impeccable (critique e audit) e pelas accessibility-* | impeccable, accessibility-* |
| caveman | Muda só o jeito de o Claude falar no chat, não serve para trabalho de cliente | nenhuma (continua na conta do Claude de quem usa) |
| figma-swiftui, figma-shaders, figma-generative-plugins | Apps iOS nativos, shaders e plugins do Figma, fora do trabalho de sites | nenhuma |

Para voltar com uma delas, recupere a pasta do histórico do git.
