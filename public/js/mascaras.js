/*
 * Máscaras dos campos de documento, telefone e CEP.
 *
 * O valor enviado ao servidor continua sendo o texto mascarado (os
 * normalizadores de utils/contato e utils/endereco removem a pontuação), então
 * a máscara é só de apresentação — o servidor não depende dela. O arquivo é
 * same-origin e carregado no layout com defer, como os demais scripts.
 *
 * Os exemplos ficam no atributo placeholder dos inputs: o navegador os esconde
 * assim que a pessoa começa a digitar, sem precisar de JavaScript para isso.
 */
(function () {
    'use strict';

    function soDigitos(valor) {
        return String(valor || '').replace(/\D/g, '');
    }

    function formatarCep(digitos) {
        var d = digitos.slice(0, 8);
        return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
    }

    function formatarDocumento(digitos) {
        var d = digitos.slice(0, 14);

        // Até 11 dígitos trata como CPF; a partir de 12, como CNPJ. A transição
        // no meio da digitação é o comportamento esperado de um campo único.
        if (d.length <= 11) {
            if (d.length <= 3) return d;
            if (d.length <= 6) return d.slice(0, 3) + '.' + d.slice(3);
            if (d.length <= 9) return d.slice(0, 3) + '.' + d.slice(3, 6) + '.' + d.slice(6);
            return d.slice(0, 3) + '.' + d.slice(3, 6) + '.' + d.slice(6, 9) + '-' + d.slice(9);
        }

        if (d.length <= 2) return d;
        if (d.length <= 5) return d.slice(0, 2) + '.' + d.slice(2);
        if (d.length <= 8) return d.slice(0, 2) + '.' + d.slice(2, 5) + '.' + d.slice(5);
        if (d.length <= 12) return d.slice(0, 2) + '.' + d.slice(2, 5) + '.' + d.slice(5, 8) + '/' + d.slice(8);
        return d.slice(0, 2) + '.' + d.slice(2, 5) + '.' + d.slice(5, 8) + '/' + d.slice(8, 12) + '-' + d.slice(12);
    }

    function formatarTelefone(digitos) {
        var d = digitos.slice(0, 11);

        if (d.length <= 2) return d.length ? '(' + d : '';
        if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
        if (d.length <= 10) {
            return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
        }
        return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    }

    var FORMATADORES = {
        cep: formatarCep,
        documento: formatarDocumento,
        telefone: formatarTelefone,
    };

    // Conta quantos dígitos existem antes do cursor. Depois de reformatar o
    // valor, o cursor é recolocado após a mesma quantidade de dígitos; sem
    // isso ele salta para o fim a cada tecla no meio do número.
    function digitosAntesDoCursor(campo) {
        var posicao = campo.selectionStart || 0;
        return soDigitos(campo.value.slice(0, posicao)).length;
    }

    function reposicionarCursor(campo, alvo) {
        if (campo.type !== 'text' && campo.type !== 'tel') return;

        var posicao = 0;
        var contados = 0;
        var valor = campo.value;

        while (posicao < valor.length && contados < alvo) {
            if (/\d/.test(valor[posicao])) contados++;
            posicao++;
        }
        // Avança sobre a pontuação imediatamente seguinte para o cursor não
        // ficar "antes do ponto" ao digitar o próximo dígito.
        while (posicao < valor.length && !/\d/.test(valor[posicao])) posicao++;

        try {
            campo.setSelectionRange(posicao, posicao);
        } catch {
            // Inputs sem seleção (ex.: type=email) não precisam de reposição.
        }
    }

    function aplicar(campo) {
        var tipo = campo.getAttribute('data-mascara');
        var formatar = FORMATADORES[tipo];
        if (!formatar) return;

        var antes = digitosAntesDoCursor(campo);
        var formatado = formatar(soDigitos(campo.value));

        if (campo.value !== formatado) {
            campo.value = formatado;
            reposicionarCursor(campo, antes);
        }
    }

    function ligar(campo) {
        aplicar(campo);
        campo.addEventListener('input', function () {
            aplicar(campo);
        });
        // Colar com máscara: o input dispara, mas o setTimeout garante que o
        // valor já foi colado quando a formatação roda em navegadores antigos.
        campo.addEventListener('paste', function () {
            window.setTimeout(function () {
                aplicar(campo);
            }, 0);
        });
    }

    function iniciar() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-mascara]'), ligar);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', iniciar);
    } else {
        iniciar();
    }
})();
