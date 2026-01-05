# Sistema de Cálculo de Conta de Energia - CPFL Paulista

Sistema web para cálculo preciso de conta de energia elétrica, desenvolvido especialmente para **rateio de consumo em imóveis compartilhados** na região de São José do Rio Preto - SP.

---

## Sobre o Projeto

Este sistema foi desenvolvido para resolver um problema comum: **como calcular o valor exato da conta de energia quando dois ou mais estabelecimentos compartilham o mesmo medidor**.

O sistema replica fielmente os cálculos realizados pela **CPFL Paulista**, aplicando:
- Tarifas oficiais de energia (TUSD e TE)
- Tributos (ICMS, PIS, COFINS)
- Bandeiras tarifárias
- Contribuição de Iluminação Pública (CIP)

---

## Funcionalidades

- Cálculo automático baseado no consumo em kWh
- Suporte a todas as classes tarifárias (B1, B2, B3)
- Aplicação de bandeiras tarifárias (Verde, Amarela, Vermelha)
- Configuração de alíquotas de tributos
- Detalhamento completo do cálculo
- Exibição das fórmulas utilizadas
- Design responsivo (desktop, tablet, celular)
- Função de impressão do relatório

---

## Tarifas Vigentes

**Resolução Homologatória ANEEL 3.452/2025**
**Vigência:** 30/04/2025 a 07/04/2026

### Grupo B - Baixa Tensão (R$/kWh)

| Classe | TUSD | TE | Total |
|--------|------|-----|-------|
| B1 - Residencial | 0,38815 | 0,28738 | 0,67553 |
| B3 - Comercial | 0,38815 | 0,28738 | 0,67553 |
| B3 - Industrial | 0,38815 | 0,28738 | 0,67553 |
| B2 - Rural | 0,38815 | 0,28738 | 0,67553 |
| Baixa Renda (0-30 kWh) | 0,09490 | 0,09297 | 0,18787 |
| Baixa Renda (31-100 kWh) | 0,16269 | 0,15938 | 0,32207 |
| Baixa Renda (101-220 kWh) | 0,24404 | 0,23908 | 0,48312 |
| Baixa Renda (>220 kWh) | 0,27115 | 0,26564 | 0,53679 |

### Bandeiras Tarifárias (R$/100 kWh)

| Bandeira | Valor | Descrição |
|----------|-------|-----------|
| Verde | R$ 0,00 | Condições favoráveis de geração |
| Amarela | R$ 1,885 | Condições menos favoráveis |
| Vermelha P1 | R$ 4,463 | Condições desfavoráveis |
| Vermelha P2 | R$ 7,877 | Condições críticas |

### Tributos Padrão

| Tributo | Alíquota | Observação |
|---------|----------|------------|
| ICMS | 18,00% | Fixo para SP (comercial) |
| PIS | 1,14% | Varia mensalmente |
| COFINS | 5,23% | Varia mensalmente |
| CIP | R$ 23,72 | São José do Rio Preto/2025 |

---

## Como o Cálculo Funciona

O sistema utiliza o método de cálculo "por dentro", o mesmo utilizado pela CPFL:

### Fórmula Principal

```
1. Valor Base = Consumo (kWh) × (TUSD + TE)

2. Adicional Bandeira = Consumo (kWh) × (Valor Bandeira / 100)

3. Subtotal = Valor Base + Adicional Bandeira

4. Valor com Tributos = Subtotal / (1 - ICMS - PIS - COFINS)

5. Total = Valor com Tributos + CIP (se aplicável)
```

### Exemplo Prático

Para um consumo de **345 kWh** (B1 Residencial, Bandeira Verde):

```
1. Valor Base = 345 × (0,38815 + 0,28738) = R$ 233,06

2. Adicional Bandeira = 345 × (0,00 / 100) = R$ 0,00

3. Subtotal = R$ 233,06 + R$ 0,00 = R$ 233,06

4. Fator = 1 - 0,18 - 0,0114 - 0,0523 = 0,7563

5. Valor com Tributos = R$ 233,06 / 0,7563 = R$ 308,17

6. Total Final = R$ 308,17
```

---

## Tecnologias Utilizadas

- **HTML5** - Estrutura semântica
- **CSS3** - Estilização responsiva com variáveis CSS
- **JavaScript (ES6+)** - Lógica de cálculo e interatividade
- **Google Fonts** - Tipografia (Inter)

Não requer backend, banco de dados ou instalação de dependências.

---

## Estrutura do Projeto

```
sistema_calculo_energia/
├── index.html              # Página principal
├── css/
│   └── style.css          # Estilos responsivos
├── js/
│   └── calculadora.js     # Lógica de cálculo
├── README.md              # Documentação
└── INSTRUCOES_HOSTINGER.txt  # Guia de hospedagem
```

---

## Como Usar

### Opção 1: Abrir Localmente
1. Baixe ou clone o repositório
2. Abra o arquivo `index.html` no navegador
3. Pronto!

### Opção 2: Hospedar na Web
O sistema pode ser hospedado em qualquer serviço que suporte arquivos estáticos:
- Hostinger
- Netlify
- Vercel
- GitHub Pages
- Qualquer hospedagem compartilhada

### Passos para Hospedagem (Hostinger)

1. Acesse o painel da Hostinger (hpanel)
2. Vá em **Gerenciador de Arquivos**
3. Navegue até `public_html`
4. Faça upload mantendo a estrutura:
   - `index.html` na raiz
   - Pasta `css` com `style.css`
   - Pasta `js` com `calculadora.js`
5. Acesse pelo seu domínio

---

## Como Atualizar as Tarifas

Quando a CPFL publicar novas tarifas (geralmente em abril):

1. Acesse o arquivo `js/calculadora.js`
2. Localize a constante `TARIFAS` no início do arquivo
3. Atualize os valores de `tusd` e `te` para cada classe
4. Salve o arquivo

### Onde Encontrar os Novos Valores

- Site oficial: [cpfl.com.br/empresas/tarifas-cpfl-paulista](https://www.cpfl.com.br/empresas/tarifas-cpfl-paulista)
- Resolução ANEEL vigente
- Sua conta de energia (verso)

### Valores que Mudam com Frequência

| Item | Frequência | Onde Verificar |
|------|------------|----------------|
| Tarifas (TUSD/TE) | Anual (abril) | Site CPFL |
| Bandeira | Mensal | Conta de luz / ANEEL |
| PIS/COFINS | Mensal | Conta de luz |
| CIP | Anual (janeiro) | Conta de luz |

---

## Histórico de Bandeiras (2025-2026)

| Mês | Bandeira |
|-----|----------|
| 01/2026 | Verde |
| 12/2025 | Amarela |
| 11/2025 | Vermelha P1 |
| 10/2025 | Vermelha P1 |
| 09/2025 | Vermelha P2 |
| 08/2025 | Vermelha P2 |
| 07/2025 | Vermelha P1 |
| 06/2025 | Vermelha P1 |
| 05/2025 | Amarela |
| 04/2025 | Verde |
| 03/2025 | Verde |
| 02/2025 | Verde |
| 01/2025 | Verde |

---

## Responsividade

O sistema se adapta automaticamente a diferentes tamanhos de tela:

| Dispositivo | Largura | Layout |
|-------------|---------|--------|
| Desktop | > 768px | Completo |
| Tablet | 481-768px | Adaptado |
| Celular | ≤ 480px | Simplificado |

Também inclui estilos otimizados para impressão.

---

## Fontes e Referências

- [CPFL Paulista - Tarifas](https://www.cpfl.com.br/empresas/tarifas-cpfl-paulista)
- [CPFL - Entenda sua Conta](https://www.cpfl.com.br/entenda-sua-conta)
- [CPFL - Tributos](https://www.cpfl.com.br/tributos-municipais-estaduais-e-federais)
- [ANEEL - Resolução Homologatória 3.452/2025](https://biblioteca.aneel.gov.br/acervo/detalhe/248844)
- [ANEEL - Bandeiras Tarifárias](https://www.gov.br/aneel/pt-br/assuntos/tarifas/bandeiras-tarifarias)

---

## Limitações

- Os valores de PIS e COFINS variam mensalmente e devem ser ajustados conforme a conta
- O sistema calcula o valor para um único consumo (não faz cálculo escalonado para baixa renda)
- Não contempla tarifas horárias (ponta/fora ponta) do Grupo A

---

## Licença

Este projeto foi desenvolvido para uso próprio e educacional.
Sinta-se livre para usar, modificar e distribuir.

---

## Autor

Desenvolvido por **AnnovazziTech**

---

## Changelog

### v1.0.0 (Janeiro/2026)
- Lançamento inicial
- Tarifas atualizadas conforme Resolução ANEEL 3.452/2025
- Suporte a todas as classes do Grupo B
- Design responsivo
- Função de impressão
