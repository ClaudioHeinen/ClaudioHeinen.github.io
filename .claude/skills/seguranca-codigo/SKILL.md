---
name: "seguranca-codigo"
description: "Use ao escrever, revisar ou alterar código, APIs, apps ou bancos de dados: aplica checklist de cibersegurança e se reavalia antes de entregar."
---

# Segurança de código, apps e banco de dados

Segurança faz parte da entrega, não é um extra. Nenhum processo garante 100% de segurança: o objetivo é reduzir riscos ao máximo e deixar claro o que foi verificado e o que ficou pendente. Nunca diga que algo está "100% seguro".

## Fluxo obrigatório: três passagens

1. **Antes de escrever código — modelo de ameaças rápido.** Responda para si mesmo: quais dados sensíveis existem (senhas, CPF, e-mail, pagamentos)? Quem pode acessar o quê? Quais são os pontos de entrada (formulários, APIs, uploads, webhooks)? O que acontece se isso vazar ou for alterado?
2. **Enquanto escreve — aplique o checklist abaixo.** Prefira sempre a opção segura por padrão, mesmo que dê um pouco mais de código.
3. **Antes de entregar — reavaliação.** Releia todo o código alterado como se fosse um atacante. Percorra o checklist item por item. Corrija o que achar. Depois faça uma segunda revisão completa do resultado corrigido. Repita até não sobrar nenhum problema grave ou alto. Só então entregue.

## Checklist

### Banco de dados (prioridade máxima)
- Use sempre consultas parametrizadas ou ORM. Nunca concatene entrada do usuário em SQL, NoSQL ou filtros.
- O app conecta com um usuário de banco de **menor privilégio**, nunca root/admin/postgres.
- Em apps com vários usuários, controle o acesso por linha. No Supabase/Postgres: RLS ativado em **todas** as tabelas, policies testadas para leitura e escrita, e a `service_role` key nunca vai para o frontend.
- Senhas: hash com argon2id ou bcrypt. Nunca texto puro, MD5 ou SHA sem salt.
- Dados sensíveis criptografados em repouso quando fizer sentido; conexão sempre com TLS.
- Banco não fica exposto à internet: firewall ou lista de IPs permitidos.
- Não use `SELECT *` em respostas de API; devolva só as colunas necessárias.
- Migrations versionadas e reversíveis. Nada de `DROP`, `TRUNCATE` ou `DELETE` sem `WHERE` sem backup e confirmação do usuário.
- Backups automáticos, com restauração testada.
- Logs nunca guardam senhas, tokens ou dados pessoais completos.

### Autenticação e autorização
- Verifique a autorização no servidor em **toda** rota. Teste IDOR: o usuário A consegue ver ou alterar registros do usuário B trocando um ID?
- Sessões e JWT: expiração curta, assinatura verificada, segredo forte, cookies `HttpOnly`, `Secure` e `SameSite`.
- Rate limiting em login, cadastro, redefinição de senha e endpoints caros.
- Sugira MFA para contas administrativas.
- Mensagens de login não revelam se o e-mail existe.

### Entrada e saída
- Valide toda entrada no servidor (tipo, tamanho, formato) com schema (zod, pydantic, etc.). Validação só no frontend não conta.
- Escape a saída para evitar XSS; configure Content-Security-Policy.
- Proteção CSRF em formulários que usam cookies.
- Uploads: valide tipo e tamanho, gere nomes novos, guarde fora da pasta pública.
- Nunca passe entrada do usuário para shell, `eval`, caminhos de arquivo (path traversal) ou URLs que o servidor vai buscar (SSRF).

### Segredos
- Nenhuma chave, senha ou token no código ou no git. Use variáveis de ambiente e confirme que `.env` está no `.gitignore`.
- Se um segredo já foi commitado: avise o usuário que ele precisa ser **rotacionado** (trocado), não só apagado do arquivo.
- O frontend nunca recebe chaves privadas.

### Dependências e configuração
- Rode a auditoria de dependências do projeto (`npm audit`, `pip-audit` ou equivalente) e fixe versões.
- CORS restrito aos domínios do app, nunca `*` com credenciais.
- Headers de segurança (HSTS, X-Content-Type-Options, frame-ancestors).
- Debug desligado em produção; erros genéricos para o usuário e detalhes só no log.
- HTTPS em tudo.

### LGPD
- Colete só os dados necessários, registre para que servem e permita que o usuário peça a exclusão.

## Ferramentas
Se estiverem instaladas, rode: `npm audit` / `pip-audit`, `semgrep`, `gitleaks` (segredos), `bandit` (Python). Se não estiverem, diga quais faltam e sugira a instalação; não instale nada sem o usuário pedir.

## Relatório final (sempre, em português)
Ao terminar, mostre:
- ✅ **Verificado:** o que foi checado e está ok.
- 🔧 **Corrigido:** o que estava errado e foi arrumado.
- ⚠️ **Pendente:** o que não deu para resolver no código (ex.: rotacionar chave, ativar backup no painel), com o risco e o passo exato para resolver.

## Limites
Esta skill é para proteger os sistemas do próprio usuário. Não escreva exploits, malware nem ataques a sistemas de terceiros.