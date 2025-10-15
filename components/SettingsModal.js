import React, { useState } from 'react';

// --- Ícone SVG necessário para este componente ---
const TrashIcon = ({ className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;

export const SettingsModal = ({ onSave, onCancel, showNotification, initialData, categories, onAddCategory, onDeleteCategory }) => {
    const [activeTab, setActiveTab] = useState('mei');
    const [meiInfo, setMeiInfo] = useState(initialData);
    const [newCategory, setNewCategory] = useState({ name: '', type: 'receita' });

    const handleMeiSubmit = (e) => {
        e.preventDefault();
        if (meiInfo.nome && meiInfo.cnpj && meiInfo.dataAbertura && meiInfo.tipoMEI) {
            onSave(meiInfo);
            showNotification("Dados do MEI atualizados!", "success");
        } else {
            showNotification("Preencha todos os campos do MEI.");
        }
    };

    const handleMeiChange = (e) => setMeiInfo(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleCategorySubmit = (e) => {
        e.preventDefault();
        if (newCategory.name.trim()) {
            onAddCategory(newCategory);
            setNewCategory({ name: '', type: 'receita' });
            showNotification("Categoria adicionada!", "success");
        } else {
            showNotification("O nome da categoria não pode ser vazio.");
        }
    };

    const handleCategoryChange = (e) => setNewCategory(prev => ({ ...prev, [e.target.name]: e.target.value }));

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-0 w-full max-w-2xl">
                <div className="border-b dark:border-gray-700">
                    <nav className="-mb-px flex space-x-8 px-6">
                        <button onClick={() => setActiveTab('mei')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'mei' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>
                            Informações do MEI
                        </button>
                        <button onClick={() => setActiveTab('categories')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'categories' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>
                            Categorias
                        </button>
                    </nav>
                </div>
                
                <div className="p-6">
                    {activeTab === 'mei' && (
                        <form onSubmit={handleMeiSubmit} className="space-y-4">
                            <div><label htmlFor="settings-nome" className="dark:text-gray-300">Nome da Empresa</label><input type="text" name="nome" id="settings-nome" value={meiInfo.nome} onChange={handleMeiChange} required className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white" /></div>
                            <div><label htmlFor="settings-cnpj" className="dark:text-gray-300">CNPJ</label><input type="text" name="cnpj" id="settings-cnpj" value={meiInfo.cnpj} onChange={handleMeiChange} required className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white" /></div>
                            <div><label htmlFor="settings-dataAbertura" className="dark:text-gray-300">Data de Abertura</label><input type="date" name="dataAbertura" id="settings-dataAbertura" value={meiInfo.dataAbertura} onChange={handleMeiChange} required className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white" /></div>
                            <div><label htmlFor="settings-tipoMEI" className="dark:text-gray-300">Tipo de MEI</label><select name="tipoMEI" id="settings-tipoMEI" value={meiInfo.tipoMEI || ''} onChange={handleMeiChange} required className="mt-1 block w-full form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white"><option value="" disabled>Selecione seu tipo de atividade</option><option value="comercio_industria">Comércio e Indústria</option><option value="servicos">Prestador de Serviços</option><option value="comercio_servicos">Comércio e Serviços</option></select></div>
                            <div className="flex justify-end pt-4"><button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Alterações</button></div>
                        </form>
                    )}
                    {activeTab === 'categories' && (
                        <div>
                            <form onSubmit={handleCategorySubmit} className="flex items-end space-x-4 mb-6 pb-6 border-b dark:border-gray-700">
                                <div className="flex-grow"><label htmlFor="cat-name" className="dark:text-gray-300">Nome da Categoria</label><input type="text" name="name" id="cat-name" value={newCategory.name} onChange={handleCategoryChange} className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"/></div>
                                <div><label htmlFor="cat-type" className="dark:text-gray-300">Tipo</label><select name="type" id="cat-type" value={newCategory.type} onChange={handleCategoryChange} className="mt-1 block w-full form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white"><option value="receita">Receita</option><option value="despesa">Despesa</option></select></div>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Adicionar</button>
                            </form>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-64 overflow-y-auto pr-2">
                                <div>
                                    <h4 className="font-semibold mb-2 dark:text-gray-200">Receitas</h4>
                                    <ul className="space-y-2">{categories.filter(c => c.type === 'receita').map(c => <li key={c.id} className="flex justify-between items-center bg-gray-50 dark:bg-gray-700 p-2 rounded-md dark:text-gray-300"><span>{c.name}</span><button onClick={() => onDeleteCategory(c.id)} className="text-red-500 hover:text-red-700"><TrashIcon className="w-4 h-4" /></button></li>)}</ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-2 dark:text-gray-200">Despesas</h4>
                                    <ul className="space-y-2">{categories.filter(c => c.type === 'despesa').map(c => <li key={c.id} className="flex justify-between items-center bg-gray-50 dark:bg-gray-700 p-2 rounded-md dark:text-gray-300"><span>{c.name}</span><button onClick={() => onDeleteCategory(c.id)} className="text-red-500 hover:text-red-700"><TrashIcon className="w-4 h-4" /></button></li>)}</ul>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 flex flex-row-reverse">
                    <button type="button" onClick={onCancel} className="w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 sm:mt-0 sm:w-auto sm:text-sm">
                        Fechar
                    </button>
                </div>
            </div>
        </div>
    );
};