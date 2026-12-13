'use strict';

// Ponto de referência do endereço de entrega.
//
// O formulário novo pede somente bairro, rua/avenida, número, complemento e
// referência. Complemento e referência são opcionais; por isso a coluna nasce
// allowNull. Não substitui cidade/UF/CEP: elas continuam existindo para os
// pedidos antigos e para a API, apenas deixaram de ser exigidas na tela.

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('pedidos', 'endereco_referencia', {
            type: Sequelize.STRING(255),
            allowNull: true,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('pedidos', 'endereco_referencia');
    },
};
