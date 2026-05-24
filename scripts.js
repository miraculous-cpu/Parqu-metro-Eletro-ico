/**
 * Classe responsável pelas regras de negócio e cálculos do parquímetro.
 */
class Parquimetro {
    constructor() {
        // Tarifas ordenadas da maior para a menor para a lógica de encaixe
        this.TARIFAS = [
            { valor: 3.00, tempo: 120 },
            { valor: 1.75, tempo: 60 },
            { valor: 1.00, tempo: 30 }
        ];
    }

    /**
     * Calcula o tempo e o troco com base no valor inserido.
     * @param {number} valor 
     * @returns {Object} Resultado da operação com status, tempo e troco
     */
    processarValor(valor) {
        if (isNaN(valor) || valor <= 0) {
            return { status: 'vazio', mensagem: "Aguardando a inserção de moedas..." };
        }

        if (valor < 1.00) {
            return { status: 'erro', mensagem: "❌ Valor insuficiente. O mínimo é R$ 1,00." };
        }

        // Encontra a maior tarifa que o valor cobre
        for (const tarifa of this.TARIFAS) {
            if (valor >= tarifa.valor) {
                const troco = valor - tarifa.valor;
                return {
                    status: 'sucesso',
                    tempo: tarifa.tempo,
                    troco: troco
                };
            }
        }
    }
}

/**
 * Classe responsável por gerenciar a interface do usuário e os eventos do DOM.
 */
class InterfaceParquimetro {
    constructor(parquimetroInstancia) {
        this.parquimetro = parquimetroInstancia;

        // Seleção dos elementos HTML (Sem usar nenhuma div)
        this.inputValor = document.getElementById('valorInserido');
        this.outputResultado = document.getElementById('resultadoPainel');
        this.formulario = document.getElementById('formParquimetro');

        this.inicializarEventos();
    }

    /**
     * Configura os ouvintes de eventos para capturar as ações do usuário.
     */
    inicializarEventos() {
        // 1. Atualiza o resultado em tempo real enquanto o usuário digita ou apaga
        this.inputValor.addEventListener('input', () => this.atualizarPainel());

        // 2. Bloqueia o recarregamento da página quando o usuário pressiona ENTER
        this.formulario.addEventListener('submit', (evento) => {
            evento.preventDefault(); // <--- ATENÇÃO: Isso impede a página de resetar!
            this.atualizarPainel();   // Garante que o resultado permaneça na tela
        });
    }

    /**
     * Lê o DOM, solicita o cálculo para o objeto Parquimetro e renderiza o resultado.
     */
    atualizarPainel() {
        const valorDigitado = parseFloat(this.inputValor.value);
        const resultado = this.parquimetro.processarValor(valorDigitado);

        // Renderização dinâmica na tag <output> baseada no status do cálculo
        if (resultado.status === 'vazio') {
            this.outputResultado.innerHTML = `<p class="info">${resultado.mensagem}</p>`;
        } 
        else if (resultado.status === 'erro') {
            this.outputResultado.innerHTML = `<p class="erro">${resultado.mensagem}</p>`;
        } 
        else if (resultado.status === 'sucesso') {
            // Formata o valor do troco para a moeda local (R$) de forma limpa e sem dízimas
            const trocoFormatado = resultado.troco.toLocaleString('pt-BR', { 
                style: 'currency', 
                currency: 'BRL' 
            });

            this.outputResultado.innerHTML = `
                <p><strong>Tempo Obtido:</strong> ${resultado.tempo} minutos</p>
                <p><strong>Troco Devolvido:</strong> ${trocoFormatado}</p>
                <p class="sucesso">✓ Ticket pronto para emissão</p>
            `;
        }
    }
}

// Inicialização segura: aguarda o HTML carregar antes de rodar o JavaScript
document.addEventListener('DOMContentLoaded', () => {
    const modeloParquimetro = new Parquimetro();
    new InterfaceParquimetro(modeloParquimetro);
});