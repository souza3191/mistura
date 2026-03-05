# 🧠 Morfus AI - Suite Terapêutica TRG

**Análise Corporal com IA** baseada na metodologia TRG (Terapia de Reprocessamento Generativo) e Caracterologia Reichiana.

![Morfus AI](https://img.shields.io/badge/Morfus-AI-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)
![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4?style=for-the-badge&logo=google)

---

## ✨ Funcionalidades

### 1. Anamnese TRG
- Upload de documentos (PDF, DOCX, TXT, Imagens)
- Análise de texto/relato do paciente
- Identificação de **Idade do Congelamento**
- Mapeamento de **Marcas Emocionais** (Rejeição, Abandono, etc.)
- Detecção de **Loopings** (Compulsão à Repetição)
- Reações do **Cérebro Reptiliano**
- **Protocolo TRG** sugerido (5 etapas)

### 2. Leitura Corporal (BioTraits)
- Upload de fotos (Frente, Perfil, Costas)
- **📷 Captura via Webcam** com guia de silhueta
- Análise multiperspectiva
- **Mapeamento Anatômico** interativo com pins sobre a imagem
- Gráfico Radar com distribuição de traços
- Identificação dos 5 tipos caracterológicos:
  - 🔵 Esquizoide (O Criativo)
  - 🔴 Oral (O Comunicador)
  - 🟠 Psicopata (O Líder)
  - 🟤 Masoquista (O Planejador)
  - 🟢 Rígido (O Executor)

### 3. Dossiê Final
- Relatório completo pronto para impressão
- Integração TRG + Morfologia
- Perguntas clínicas sugeridas
- Custo de processamento IA

---

## 🚀 Como Executar

### Requisitos
- Node.js 18+
- Chave de API do Google Gemini

### Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/morfus-ai.git

# Entre na pasta
cd morfus-ai

# Instale as dependências
npm install

# Configure a chave de API
cp .env.local.example .env.local
# Edite .env.local e adicione sua API_KEY

# Execute em modo desenvolvimento
npm run dev
```

### Variáveis de Ambiente

```env
API_KEY=sua_chave_gemini_aqui
```

---

## 🎨 Design System

O app utiliza um design system moderno com:

- **Tema Dark** premium (Slate 950)
- **Glassmorphism** com backdrop-blur
- **Animações** suaves (fade-in, scale, pulse)
- **Cores por Traço** semanticamente mapeadas
- **Responsivo** para desktop e tablets

### Cores TRG
| Traço | Cor | Código |
|-------|-----|--------|
| Esquizoide | Azul | #3b82f6 |
| Oral | Vermelho | #ef4444 |
| Psicopata | Laranja | #f59e0b |
| Masoquista | Maroon | #9f1239 |
| Rígido | Verde | #10b981 |

---

## 📂 Estrutura do Projeto

```
├── index.html          # HTML principal com import maps
├── index.css           # Design system CSS
├── index.tsx           # Entry point React
├── App.tsx             # Componente principal
├── types.ts            # Tipos TypeScript
├── geminiService.ts    # Integração com Gemini API
├── components/
│   ├── TRGSection.tsx       # Etapa 1: Anamnese
│   ├── UploadSection.tsx    # Upload de fotos
│   ├── WebcamCapture.tsx    # Captura via webcam
│   ├── ResultsDashboard.tsx # Resultados da análise
│   ├── FinalReport.tsx      # Dossiê imprimível
│   └── ToastProvider.tsx    # Sistema de notificações
```

---

## 🔧 Tecnologias

- **React 19** (via CDN)
- **TypeScript**
- **Tailwind CSS**
- **Recharts** (Gráficos)
- **Lucide React** (Ícones)
- **Google Gemini AI** (Análise)
- **Vite** (Build tool)

---

## 📝 Changelog Recente

### v2.1.0 - Análise Corporal Cientificamente Aprimorada
- 🔬 **7 Segmentos de Couraças de Reich**: Mapeamento completo (Ocular, Oral, Cervical, Peitoral, Diafragmático, Abdominal, Pélvico)
- 🎯 **Indicadores Visuais Específicos**: 5+ critérios observáveis por traço
- 📊 **Sistema de Pontuação Estruturado**: Baseado em 4 dimensões (Formato 30%, Segmentos 40%, Energia 20%, Olhar 10%)
- 🗺️ **Mapeamento de 9 Regiões**: Análise anatômica obrigatória de cabeça a pés
- 🔍 **Análise Multiperspectiva Refinada**: Protocolo específico para frente/perfil/costas
- 💬 **Perguntas Clínicas por Segmento**: Questionário direcionado aos bloqueios identificados
- 📚 **Base Científica**: Fundamentado em Reich (Character Analysis) e Lowen (Bioenergetics)

### v2.0.0 - Melhorias de UX/UI
- ✅ **Webcam Capture**: Captura fotos diretamente do navegador
- ✅ **Toast Notifications**: Sistema de notificações global
- ✅ **Stepper Redesenhado**: Barra de progresso animada
- ✅ **Mapeamento Interativo**: Pins coloridos por traço
- ✅ **Design System CSS**: Variáveis e animações centralizadas
- ✅ **Loading Premium**: Animações de scanning
- ✅ **Dicas de Foto**: Orientações para melhor qualidade
- ✅ **SEO Melhorado**: Meta tags e favicon

---

## ⚠️ Aviso

Este software é uma **ferramenta de apoio** para terapeutas e não substitui a avaliação clínica profissional. Os resultados da IA devem ser interpretados por profissionais qualificados.

---

## 📄 Licença

MIT © Morfus AI
