import React, { useState } from 'react';

export const SetupScreen = ({ onSave, showNotification }) => {
    // Estado para guardar as informações do formulário
    const [meiInfo, setMeiInfo] = useState({ nome: '', cnpj: '', dataAbertura: '', tipoMEI: '' });

    // Função chamada quando o formulário é enviado
    const handleSubmit = (e) => {
        e.preventDefault();
        // Valida se todos os campos foram preenchidos antes de salvar
        if (meiInfo.nome && meiInfo.cnpj && meiInfo.dataAbertura && meiInfo.tipoMEI) {
            onSave(meiInfo);
        } else {
            showNotification("Por favor, preencha todos os campos, incluindo o tipo de MEI.");
        }
    };

    // Função para atualizar o estado a cada mudança nos campos
    const handleChange = (e) => {
        setMeiInfo(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                <h1 className="text-3xl font-bold text-center text-gray-800 dark:text-gray-200 mb-2">Bem-vindo(a)!</h1>
                <p className="text-center text-gray-500 dark:text-gray-400 mb-8">Vamos configurar as informações da sua empresa MEI.</p>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="nome" className="dark:text-gray-300">Nome da Empresa</label>
                        <input type="text" name="nome" id="nome" value={meiInfo.nome} onChange={handleChange} required className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div>
                        <label htmlFor="cnpj" className="dark:text-gray-300">CNPJ</label>
                        <input type="text" name="cnpj" id="cnpj" value={meiInfo.cnpj} onChange={handleChange} required placeholder="00.000.000/0001-00" className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div>
                        <label htmlFor="dataAbertura" className="dark:text-gray-300">Data de Abertura</label>
                        <input type="date" name="dataAbertura" id="dataAbertura" value={meiInfo.dataAbertura} onChange={handleChange} required className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div>
                        <label htmlFor="tipoMEI" className="dark:text-gray-300">Tipo de MEI</label>
                        <select name="tipoMEI" id="tipoMEI" value={meiInfo.tipoMEI} onChange={handleChange} required className="mt-1 block w-full form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value="" disabled>Selecione seu tipo de atividade</option>
                            <option value="comercio_industria">Comércio e Indústria</option>
                            <option value="servicos">Prestador de Serviços</option>
                            <option value="comercio_servicos">Comércio e Serviços</option>
                        </select>
                    </div>
                    <div>
                        <button type="submit" className="w-full flex justify-center py-3 px-4 border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
                            Salvar e Começar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};