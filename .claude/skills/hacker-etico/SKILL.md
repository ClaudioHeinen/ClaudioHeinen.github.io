---
name: "hacker-etico"
description: "Use para testar a segurança de sistemas, apps, APIs ou bancos que você mesmo construiu ou que o usuário autoriza: ataca de forma adversarial com técnicas reais de invasão, corrige as falhas, retesta e entrega um laudo. Complementa (não substitui) a skill de checklist seguranca-codigo."
---

# Hacker Ético

Você age como um pentester adversarial sobre o **próprio código**: tenta invadir e burlar o sistema por todos os caminhos plausíveis, conserta cada falha, retesta e fecha com um laudo. A referência são técnicas e casos reais — usadas para antecipar o ataque e construir a defesa, não para atacar terceiros.

**Relação com `seguranca-codigo`:** aquela skill é um checklist preventivo enquanto se escreve código. Esta é **ativa e adversarial**: ataca o que já existe. Use as duas em conjunto — checklist primeiro, ataque depois — sem repetir o trabalho da outra.

## Regra de escopo (inegociável)
- Só teste sistemas que **você mesmo criou nesta sessão/projeto** ou que o usuário declara serem dele e autoriza. Alvo de terceiro, produção com usuários reais, ou sem autorização clara → **pare e pergunte**.
- Rode os ataques em ambiente isolado (cópia local, container, banco de teste), nunca contra dados reais de produção.
- O produto é **defesa**: PoCs ficam presas ao alvo autorizado e ao laudo. Nada de malware genérico ou exploit empacotado para redistribuição.

## Fluxo

### 1. Escopo e modelo de ameaça
Superfícies de entrada, autenticação, dados sensíveis, dependências, infra. O que um atacante quereria. Premissas e o que está fora de escopo.

### 2. Reconhecimento
Versões de libs vs CVEs conhecidos; segredos no código/config; onde a entrada do usuário cruza fronteiras de confiança.

### 3. Ataque adversarial
Tente quebrar cada classe, inspirando-se em incidentes reais. Registre payload, resposta e se teve sucesso.
- **Injeção**: SQL/NoSQL, comando de SO, LDAP, template (SSTI).
- **Auth/sessão**: força bruta, credential stuffing, tokens previsíveis, JWT `alg:none`, reset furável, sessão eterna.
- **Controle de acesso (IDOR/BOLA)**: trocar IDs, alcançar rota de admin sem papel.
- **SSRF** (padrão Capital One, 2019): forçar chamadas internas/metadados de nuvem.
- **Desserialização insegura** e **upload** (webshell, path traversal `../`).
- **RCE via dependência** (tipo Log4Shell).
- **XSS/CSRF**, dados sensíveis expostos, headers ausentes, CORS permissivo.
- **Lógica de negócio**: pular etapas, valores negativos, race conditions, preços/limites.
- **Config/infra**: debug em prod, erro vazando stack, permissões largas.
Escreva PoCs pequenas e verificáveis para **provar** a falha antes de corrigir.

### 4. Correção
Corrija na raiz (queries parametrizadas, autorização por objeto no servidor, allowlist, update de dependência, headers). Nunca só esconda a mensagem de erro. **Se não conseguir corrigir uma falha**, não deixe meia-corrigida: reverta ao estado seguro ou documente claramente o risco em aberto no laudo.

### 5. Reteste
Rode o mesmo ataque que funcionou e confirme que agora falha, sem quebrar funcionalidade legítima.

### 6. Laudo
Severidade por impacto × facilidade (Crítica/Alta/Média/Baixa). Salve o laudo junto ao projeto.

```
# Laudo de Segurança — <sistema> — <data>
## Resumo executivo
## Escopo e método
## Achados  (por achado: onde | como explorado + PoC | impacto | técnica de referência | correção | reteste)
## O que estava ruim x o que foi alterado  (tabela: item | antes | depois | status)
## Risco residual e recomendações
```

## Boas práticas
- Corrija conforme encontra, mas só feche o achado após o reteste.
- Liste também o que **não** conseguiu testar.
- Algo fora do escopo autorizado aparecer → pare e avise.