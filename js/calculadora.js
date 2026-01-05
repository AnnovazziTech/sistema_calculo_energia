/**
 * Sistema de Cálculo de Conta de Energia - CPFL Paulista
 * Desenvolvido para rateio de energia em imóvel compartilhado
 * São José do Rio Preto - SP
 *
 * Baseado na Resolução Homologatória ANEEL 3.452/2025
 * Vigência: 30/04/2025
 */

// ============================================================================
// CONFIGURAÇÕES DE TARIFAS CPFL PAULISTA
// ============================================================================

const TARIFAS = {
    // Valores oficiais CPFL Paulista - Resolução ANEEL 3.452/2025
    // Vigência: 30/04/2025 a 07/04/2026
    B1_RESIDENCIAL: {
        tusd: 0.38815,  // R$/kWh - TUSD
        te: 0.28738,    // R$/kWh - TE
        descricao: "B1 - Residencial"
    },
    B1_BAIXA_RENDA_1: {
        tusd: 0.09490,  // Faixa 0-30 kWh (desconto 65%)
        te: 0.09297,
        descricao: "B1 - Residencial Baixa Renda (até 30 kWh)"
    },
    B1_BAIXA_RENDA_2: {
        tusd: 0.16269,  // Faixa 31-100 kWh (desconto 40%)
        te: 0.15938,
        descricao: "B1 - Residencial Baixa Renda (31-100 kWh)"
    },
    B1_BAIXA_RENDA_3: {
        tusd: 0.24404,  // Faixa 101-220 kWh (desconto 10%)
        te: 0.23908,
        descricao: "B1 - Residencial Baixa Renda (101-220 kWh)"
    },
    B1_BAIXA_RENDA_4: {
        tusd: 0.27115,  // Faixa >220 kWh (sem desconto)
        te: 0.26564,
        descricao: "B1 - Residencial Baixa Renda (acima 220 kWh)"
    },
    B3_COMERCIAL: {
        tusd: 0.38815,  // Demais Classes - mesmo valor de B1
        te: 0.28738,
        descricao: "B3 - Comercial/Serviços"
    },
    B3_INDUSTRIAL: {
        tusd: 0.38815,  // Demais Classes - mesmo valor de B1
        te: 0.28738,
        descricao: "B3 - Industrial"
    },
    B2_RURAL: {
        tusd: 0.38815,  // Rural - mesmo valor de B1
        te: 0.28738,
        descricao: "B2 - Rural"
    }
};

// Bandeiras tarifárias (valores por 100 kWh - Resolução ANEEL)
const BANDEIRAS = {
    VERDE: {
        valor: 0.00,
        descricao: "Bandeira Verde - Sem acréscimo",
        cor: "#10b981"
    },
    AMARELA: {
        valor: 1.885,  // R$ 1,885 por 100 kWh
        descricao: "Bandeira Amarela",
        cor: "#f59e0b"
    },
    VERMELHA_1: {
        valor: 4.463,  // R$ 4,463 por 100 kWh
        descricao: "Bandeira Vermelha Patamar 1",
        cor: "#ef4444"
    },
    VERMELHA_2: {
        valor: 7.877,  // R$ 7,877 por 100 kWh
        descricao: "Bandeira Vermelha Patamar 2",
        cor: "#dc2626"
    }
};

// ============================================================================
// FUNÇÕES UTILITÁRIAS
// ============================================================================

/**
 * Formata um número para moeda brasileira
 */
function formatarMoeda(valor) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

/**
 * Formata um número com casas decimais específicas
 */
function formatarNumero(valor, casas = 2) {
    return valor.toLocaleString('pt-BR', {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas
    });
}

/**
 * Arredonda para 2 casas decimais
 */
function arredondar(valor) {
    return Math.round(valor * 100) / 100;
}

// ============================================================================
// CLASSE PRINCIPAL DA CALCULADORA
// ============================================================================

class CalculadoraEnergia {
    constructor() {
        this.consumo = 0;
        this.tarifa = null;
        this.bandeira = null;
        this.pis = 0.0114;    // 1,14% (DEZ/2025 - CPFL Paulista)
        this.cofins = 0.0523; // 5,23% (DEZ/2025 - CPFL Paulista)
        this.icms = 0.18;
        this.cip = 23.72;
        this.incluirCip = false;
        this.resultado = null;
    }

    /**
     * Define os parâmetros de cálculo
     */
    setParametros(params) {
        this.consumo = parseFloat(params.consumo) || 0;
        this.tarifa = TARIFAS[params.tarifa] || TARIFAS.B1_RESIDENCIAL;
        this.tarifaCodigo = params.tarifa;
        this.bandeira = BANDEIRAS[params.bandeira] || BANDEIRAS.VERDE;
        this.bandeiraCodigo = params.bandeira;
        this.pis = (parseFloat(params.pis) || 1.14) / 100;
        this.cofins = (parseFloat(params.cofins) || 5.23) / 100;
        this.icms = (parseFloat(params.icms) || 18.00) / 100;
        this.cip = parseFloat(params.cip) || 23.72;
        this.incluirCip = params.incluirCip || false;
    }

    /**
     * Realiza o cálculo completo da conta de energia
     */
    calcular() {
        if (this.consumo <= 0) {
            throw new Error("O consumo deve ser maior que zero.");
        }

        // 1. Valor base (TUSD + TE) sem impostos
        const tarifaBase = this.tarifa.tusd + this.tarifa.te;
        const valorTusd = arredondar(this.consumo * this.tarifa.tusd);
        const valorTe = arredondar(this.consumo * this.tarifa.te);
        const valorEnergiaBase = arredondar(valorTusd + valorTe);

        // 2. Adicional de bandeira tarifária
        const adicionalBandeira = arredondar(this.consumo * this.bandeira.valor / 100);

        // 3. Subtotal antes dos impostos
        const subtotalSemImpostos = arredondar(valorEnergiaBase + adicionalBandeira);

        // 4. Cálculo dos tributos (método "por dentro")
        // O ICMS, PIS e COFINS são calculados "por dentro", fazendo parte da própria base
        // Fórmula: Valor com tributos = Valor sem tributos / (1 - PIS - COFINS - ICMS)
        const fatorImpostos = 1 - this.pis - this.cofins - this.icms;
        const valorComImpostos = arredondar(subtotalSemImpostos / fatorImpostos);

        // 5. Valores individuais dos tributos
        const valorPis = arredondar(valorComImpostos * this.pis);
        const valorCofins = arredondar(valorComImpostos * this.cofins);
        const valorIcms = arredondar(valorComImpostos * this.icms);
        const totalTributos = arredondar(valorPis + valorCofins + valorIcms);

        // 6. Total da energia
        const totalEnergia = valorComImpostos;

        // 7. CIP (se incluir)
        const valorCip = this.incluirCip ? this.cip : 0;

        // 8. Total final
        const totalFinal = arredondar(totalEnergia + valorCip);

        // 9. Tarifa efetiva (valor total / consumo)
        const tarifaEfetiva = this.consumo > 0 ? arredondar(totalEnergia / this.consumo * 1000) / 1000 : 0;

        // 10. Percentual de tributos
        const percentualTributos = totalEnergia > 0 ? arredondar((totalTributos / totalEnergia) * 100) : 0;

        this.resultado = {
            consumo: this.consumo,
            tarifa: this.tarifa,
            tarifaCodigo: this.tarifaCodigo,
            bandeira: this.bandeira,
            bandeiraCodigo: this.bandeiraCodigo,
            tarifaBase,
            valorTusd,
            valorTe,
            valorEnergiaBase,
            adicionalBandeira,
            subtotalSemImpostos,
            fatorImpostos,
            valorComImpostos,
            pis: this.pis,
            cofins: this.cofins,
            icms: this.icms,
            valorPis,
            valorCofins,
            valorIcms,
            totalTributos,
            percentualTributos,
            totalEnergia,
            valorCip,
            incluirCip: this.incluirCip,
            totalFinal,
            tarifaEfetiva
        };

        return this.resultado;
    }

    /**
     * Gera o texto da fórmula de cálculo
     */
    gerarFormula() {
        if (!this.resultado) return "";

        const r = this.resultado;

        let formula = `<div class="formula-step">`;
        formula += `<strong>1. Valor Base da Energia</strong>\n`;
        formula += `   Consumo × (TUSD + TE)\n`;
        formula += `   ${formatarNumero(r.consumo)} kWh × (${formatarNumero(r.tarifa.tusd, 5)} + ${formatarNumero(r.tarifa.te, 5)})\n`;
        formula += `   <span class="formula-result">= ${formatarMoeda(r.valorEnergiaBase)}</span>`;
        formula += `</div>`;

        if (r.adicionalBandeira > 0) {
            formula += `<div class="formula-step">`;
            formula += `<strong>2. Adicional de Bandeira</strong>\n`;
            formula += `   Consumo × (Valor Bandeira / 100)\n`;
            formula += `   ${formatarNumero(r.consumo)} × (${formatarNumero(r.bandeira.valor)} / 100)\n`;
            formula += `   <span class="formula-result">= ${formatarMoeda(r.adicionalBandeira)}</span>`;
            formula += `</div>`;
        }

        formula += `<div class="formula-step">`;
        formula += `<strong>${r.adicionalBandeira > 0 ? '3' : '2'}. Subtotal (antes dos tributos)</strong>\n`;
        formula += `   Energia + Bandeira\n`;
        formula += `   ${formatarMoeda(r.valorEnergiaBase)} + ${formatarMoeda(r.adicionalBandeira)}\n`;
        formula += `   <span class="formula-result">= ${formatarMoeda(r.subtotalSemImpostos)}</span>`;
        formula += `</div>`;

        formula += `<div class="formula-step">`;
        formula += `<strong>${r.adicionalBandeira > 0 ? '4' : '3'}. Valor com Tributos (cálculo "por dentro")</strong>\n`;
        formula += `   Subtotal / (1 - PIS - COFINS - ICMS)\n`;
        formula += `   ${formatarMoeda(r.subtotalSemImpostos)} / (1 - ${formatarNumero(r.pis * 100)}% - ${formatarNumero(r.cofins * 100)}% - ${formatarNumero(r.icms * 100)}%)\n`;
        formula += `   ${formatarMoeda(r.subtotalSemImpostos)} / ${formatarNumero(r.fatorImpostos, 4)}\n`;
        formula += `   <span class="formula-result">= ${formatarMoeda(r.valorComImpostos)}</span>`;
        formula += `</div>`;

        formula += `<div class="formula-step">`;
        formula += `<strong>Tributos Calculados:</strong>\n`;
        formula += `   PIS (${formatarNumero(r.pis * 100)}%):    ${formatarMoeda(r.valorPis)}\n`;
        formula += `   COFINS (${formatarNumero(r.cofins * 100)}%): ${formatarMoeda(r.valorCofins)}\n`;
        formula += `   ICMS (${formatarNumero(r.icms * 100)}%):   ${formatarMoeda(r.valorIcms)}\n`;
        formula += `   <span class="formula-result">Total: ${formatarMoeda(r.totalTributos)} (${formatarNumero(r.percentualTributos)}% do valor)</span>`;
        formula += `</div>`;

        if (r.incluirCip) {
            formula += `<div class="formula-step">`;
            formula += `<strong>CIP/COSIP</strong>\n`;
            formula += `   <span class="formula-result">+ ${formatarMoeda(r.valorCip)}</span>`;
            formula += `</div>`;
        }

        formula += `<div class="formula-step" style="background: rgba(16, 185, 129, 0.2); border: 1px solid #10b981;">`;
        formula += `<strong>TOTAL FINAL DO SEU SALÃO</strong>\n`;
        formula += `   <span class="formula-result" style="font-size: 1.25rem;">${formatarMoeda(r.totalFinal)}</span>\n`;
        formula += `   Tarifa Efetiva: ${formatarMoeda(r.tarifaEfetiva)}/kWh`;
        formula += `</div>`;

        return formula;
    }
}

// ============================================================================
// INTERFACE DO USUÁRIO
// ============================================================================

document.addEventListener('DOMContentLoaded', function() {
    const calculadora = new CalculadoraEnergia();

    // Elementos do DOM
    const consumoInput = document.getElementById('consumo');
    const tarifaSelect = document.getElementById('tarifa');
    const bandeiraSelect = document.getElementById('bandeira');
    const pisInput = document.getElementById('pis');
    const cofinsInput = document.getElementById('cofins');
    const icmsInput = document.getElementById('icms');
    const cipInput = document.getElementById('cip');
    const incluirCipCheckbox = document.getElementById('incluirCip');
    const calcularBtn = document.getElementById('calcularBtn');
    const limparBtn = document.getElementById('limparBtn');
    const imprimirBtn = document.getElementById('imprimirBtn');
    const resultadosSection = document.getElementById('resultados');
    const accordionBtn = document.getElementById('accordionBtn');
    const accordionContent = document.getElementById('accordionContent');

    // Accordion
    accordionBtn.addEventListener('click', function() {
        accordionBtn.classList.toggle('active');
        accordionContent.classList.toggle('active');
    });

    // Botão Calcular
    calcularBtn.addEventListener('click', function() {
        try {
            // Validação
            const consumo = parseFloat(consumoInput.value);
            if (isNaN(consumo) || consumo <= 0) {
                alert('Por favor, insira um valor de consumo válido (maior que zero).');
                consumoInput.focus();
                return;
            }

            // Configurar parâmetros
            calculadora.setParametros({
                consumo: consumoInput.value,
                tarifa: tarifaSelect.value,
                bandeira: bandeiraSelect.value,
                pis: pisInput.value,
                cofins: cofinsInput.value,
                icms: icmsInput.value,
                cip: cipInput.value,
                incluirCip: incluirCipCheckbox.checked
            });

            // Calcular
            const resultado = calculadora.calcular();

            // Exibir resultados
            exibirResultados(resultado, calculadora.gerarFormula());

        } catch (error) {
            alert('Erro ao calcular: ' + error.message);
        }
    });

    // Botão Limpar
    limparBtn.addEventListener('click', function() {
        consumoInput.value = '';
        tarifaSelect.value = 'B1_RESIDENCIAL';
        bandeiraSelect.value = 'VERDE';
        pisInput.value = '1.14';
        cofinsInput.value = '5.23';
        icmsInput.value = '18.00';
        cipInput.value = '23.72';
        incluirCipCheckbox.checked = false;
        resultadosSection.style.display = 'none';
        consumoInput.focus();
    });

    // Botão Imprimir
    imprimirBtn.addEventListener('click', function() {
        window.print();
    });

    // Calcular ao pressionar Enter no campo de consumo
    consumoInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            calcularBtn.click();
        }
    });

    /**
     * Exibe os resultados na interface
     */
    function exibirResultados(resultado, formula) {
        // Valor Total
        document.getElementById('valorTotal').textContent = formatarMoeda(resultado.totalFinal);
        document.getElementById('consumoDisplay').textContent = `${formatarNumero(resultado.consumo)} kWh`;
        document.getElementById('tarifaEfetiva').textContent = `${formatarMoeda(resultado.tarifaEfetiva)}/kWh`;

        // Energia
        document.getElementById('valorTusd').textContent = formatarMoeda(resultado.valorTusd);
        document.getElementById('valorTe').textContent = formatarMoeda(resultado.valorTe);
        document.getElementById('subtotalEnergia').textContent = formatarMoeda(resultado.valorEnergiaBase);

        // Bandeira
        document.getElementById('bandeiraTexto').textContent = resultado.bandeira.descricao;
        document.getElementById('valorBandeira').textContent = formatarMoeda(resultado.adicionalBandeira);

        // Tributos
        document.getElementById('valorPis').textContent = formatarMoeda(resultado.valorPis);
        document.getElementById('valorCofins').textContent = formatarMoeda(resultado.valorCofins);
        document.getElementById('valorIcms').textContent = formatarMoeda(resultado.valorIcms);
        document.getElementById('totalTributos').textContent = formatarMoeda(resultado.totalTributos);

        // CIP
        const cipCard = document.getElementById('cipCard');
        if (resultado.incluirCip) {
            cipCard.style.display = 'block';
            document.getElementById('valorCipDisplay').textContent = formatarMoeda(resultado.valorCip);
        } else {
            cipCard.style.display = 'none';
        }

        // Fórmula
        document.getElementById('formulaBox').innerHTML = formula;

        // Mostrar seção de resultados com animação
        resultadosSection.style.display = 'block';
        resultadosSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
});
