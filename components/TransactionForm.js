import React, { useState, useEffect } from 'react';

export const TransactionForm = ({ onSubmit, onCancel, showNotification, initialData = null, categories, clients }) => {
    const [transaction, setTransaction] = useState({ 
        descricao: '', valor: '', data: new Date().toISOString().split('T')[0], 
        tipo: 'receita', categoryId: '', clientId: '', isInstallment: false, 
        installments: 2, status: 'pago', vencimento: '', ...initialData 
    });

    useEffect(() => {
        if (initialData) {
            setTransaction(prev => ({...prev, ...initialData}));
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setTransaction(prev => {
            const newState = { ...prev, [name]: type === 'checkbox' ? checked : value };
            // Melhoria: se mudar para 'pendente' e o vencimento estiver vazio, usa a data do lançamento como padrão.
            if (name === 'status' && value === 'pendente' && !newState.vencimento) {
                newState.vencimento = newState.data;
            }
            return newState;
        });
    };
    
    const handleSubmit = (e) => {
        e.preventDefault();
        const valorNumerico = parseFloat(transaction.valor);
        const selectedCategory = categories.find(c => c.id === transaction.categoryId);
        const selectedClient = clients.find(c => c.id === transaction.clientId);

        if (transaction.descricao && !isNaN(valorNumerico) && valorNumerico > 0 && (transaction.status === 'pago' ? transaction.data : transaction.vencimento) && selectedCategory) {
            onSubmit({ ...transaction, valor: valorNumerico, categoryName: selectedCategory.name, clientName: selectedClient ? selectedClient.nome : '' });
        } else {
            showNotification("Preencha todos os campos obrigatórios, incluindo uma categoria válida.");
        }
    };

    const title = initialData ? "Editar Lançamento" : "Novo Lançamento";
    const availableCategories = categories.filter(c => c.type === transaction.tipo);
    
    let dateLabel = "Data do Lançamento";
    if (transaction.status === 'pendente') {
        dateLabel = transaction.isInstallment ? "Vencimento da 1ª Parcela" : "Data de Vencimento";
    } else if (transaction.isInstallment) {
        dateLabel = "Data da 1ª Parcela";
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">{title}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div><label htmlFor="descricao" className="dark:text-gray-300">Descrição</label><input type="text" name="descricao" id="descricao" value={transaction.descricao} onChange={handleChange} required className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"/></div>
                    <div><label htmlFor="valor" className="dark:text-gray-300">Valor {transaction.isInstallment ? 'Total' : ''} (R$)</label><input type="number" name="valor" id="valor" step="0.01" value={transaction.valor} onChange={handleChange} required placeholder="150.00" className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"/></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="status" className="dark:text-gray-300">Status</label>
                            <select name="status" id="status" value={transaction.status} onChange={handleChange} className="mt-1 block w-full form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                <option value="pago">Pago</option>
                                <option value="pendente">Pendente</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="date-field" className="dark:text-gray-300">{dateLabel}</label>
                            <input type="date" id="date-field" name={transaction.status === 'pendente' ? 'vencimento' : 'data'} value={transaction.status === 'pendente' ? transaction.vencimento : transaction.data} onChange={handleChange} required className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                        </div>
                    </div>
                    <div><label htmlFor="tipo" className="dark:text-gray-300">Tipo</label><select name="tipo" id="tipo" value={transaction.tipo} onChange={handleChange} className="mt-1 block w-full form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white"><option value="receita">Receita</option><option value="despesa">Despesa</option></select></div>
                    <div><label htmlFor="categoryId" className="dark:text-gray-300">Categoria</label><select name="categoryId" id="categoryId" value={transaction.categoryId} onChange={handleChange} required className="mt-1 block w-full form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white"><option value="">Selecione...</option>{availableCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                    {transaction.tipo === 'receita' && (<div><label htmlFor="clientId" className="dark:text-gray-300">Cliente (Opcional)</label><select name="clientId" id="clientId" value={transaction.clientId || ''} onChange={handleChange} className="mt-1 block w-full form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white"><option value="">Nenhum cliente</option>{clients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></div>)}
                    <div className="flex items-center space-x-2"><input type="checkbox" name="isInstallment" id="isInstallment" checked={transaction.isInstallment} onChange={handleChange} className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"/><label htmlFor="isInstallment" className="text-sm font-medium text-gray-700 dark:text-gray-300">Lançamento parcelado?</label></div>
                    {transaction.isInstallment && (<div><label htmlFor="installments" className="dark:text-gray-300">Número de Parcelas</label><input type="number" name="installments" id="installments" min="2" value={transaction.installments} onChange={handleChange} required className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"/></div>)}
                    <div className="flex justify-end space-x-4 pt-4"><button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Cancelar</button><button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">{initialData ? "Salvar" : "Adicionar"}</button></div>
                </form>
            </div>
        </div>
    );
};