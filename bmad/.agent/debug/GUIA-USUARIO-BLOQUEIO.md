# 🚫 Erro: "Requisição Bloqueada" - Guia de Solução

## 🤔 O que está acontecendo?

Você está vendo esta mensagem de erro:

```
❌ Erro de conexão: A requisição foi bloqueada.

Isso pode ser causado por:
• Extensões do navegador (bloqueadores de anúncios, privacy tools)
• Configurações de firewall ou antivírus
• Problemas de rede
```

**Não se preocupe!** Este não é um problema com a aplicação. É apenas uma configuração de segurança do seu navegador que está bloqueando a comunicação.

## ✅ Solução Rápida (2 minutos)

### Opção 1: Modo Anônimo (Mais Fácil) ⭐

1. **Abra uma janela anônima:**
   - **Chrome/Edge:** Pressione `Ctrl + Shift + N`
   - **Firefox:** Pressione `Ctrl + Shift + P`

2. **Acesse a aplicação** na janela anônima

3. **Tente novamente** fazer o upload da imagem

**Por que funciona?** O modo anônimo desabilita extensões automaticamente.

---

### Opção 2: Desabilitar Extensões (Permanente)

#### No Chrome/Edge:

1. Clique nos **3 pontos** no canto superior direito
2. Vá em **Extensões** → **Gerenciar extensões**
3. Encontre extensões como:
   - uBlock Origin
   - AdBlock / AdBlock Plus
   - Privacy Badger
   - Ghostery
4. **Desative** essas extensões (você pode reativar depois)
5. **Recarregue a página** (F5)

#### No Firefox:

1. Clique no **menu** (3 linhas horizontais)
2. Vá em **Extensões e Temas**
3. Encontre bloqueadores de anúncios
4. **Desative** temporariamente
5. **Recarregue a página** (F5)

---

### Opção 3: Adicionar Exceção (Avançado)

Se você não quer desabilitar completamente suas extensões:

#### uBlock Origin:

1. Clique no **ícone do uBlock** na barra de ferramentas
2. Clique no **botão de energia** (desabilita para este site)
3. **Recarregue a página**

#### AdBlock:

1. Clique no **ícone do AdBlock**
2. Selecione **"Não executar em páginas deste domínio"**
3. **Recarregue a página**

---

## 🔍 Ainda não funcionou?

### Verifique seu Antivírus/Firewall

Alguns antivírus bloqueiam conexões locais:

1. **Windows Defender:**
   - Abra **Segurança do Windows**
   - Vá em **Firewall e proteção de rede**
   - Clique em **Permitir um aplicativo pelo firewall**
   - Adicione exceção para o navegador

2. **Kaspersky/Norton/Avast:**
   - Abra as configurações do antivírus
   - Procure por **"Exceções"** ou **"Lista de permissões"**
   - Adicione `localhost:3006` ou `127.0.0.1:3006`

---

## 🆘 Precisa de Ajuda?

### Teste Rápido:

1. Abra o **Console do Navegador** (pressione F12)
2. Vá na aba **Console**
3. Procure por mensagens com `[image-extraction-service]`
4. Copie as mensagens e compartilhe com o suporte

### Informações Úteis para o Suporte:

- **Navegador:** Chrome / Firefox / Edge / Safari
- **Versão do Navegador:** (veja em "Sobre o navegador")
- **Extensões Instaladas:** (liste as principais)
- **Antivírus:** (qual você usa)
- **Sistema Operacional:** Windows / Mac / Linux

---

## 📚 Perguntas Frequentes

### Por que isso acontece?

Extensões de bloqueio de anúncios são muito agressivas e às vezes bloqueiam requisições legítimas da aplicação, pensando que são anúncios ou rastreadores.

### É seguro desabilitar meu bloqueador?

Sim, especialmente para aplicações locais (localhost). Você pode reativar depois de usar a aplicação.

### Isso vai acontecer sempre?

Depois de adicionar a exceção, não. Mas se você reinstalar o navegador ou extensões, pode precisar configurar novamente.

### Posso usar outro navegador?

Sim! Se você tem outro navegador sem extensões instaladas, pode usar ele temporariamente.

---

## ✅ Checklist de Solução

Tente estas soluções na ordem:

- [ ] Tentei no modo anônimo (Ctrl+Shift+N)
- [ ] Desabilitei bloqueadores de anúncios
- [ ] Adicionei exceção no bloqueador
- [ ] Verifiquei o antivírus/firewall
- [ ] Tentei em outro navegador
- [ ] Verifiquei o console do navegador (F12)
- [ ] Ainda não funcionou → Contatar suporte

---

**💡 Dica:** A solução mais rápida é usar o modo anônimo. Depois você pode configurar as exceções com calma.
