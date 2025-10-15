import React, { useState } from 'react';

// --- Ícones SVG ---
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;

// --- NOVA FUNÇÃO PARA MÁSCARA DE CPF/CNPJ ---
const formatCpfCnpj = (value) => {
    const numericValue = value.replace(/[^\d]/g, ''); // Remove tudo que não é número

    if (numericValue.length <= 11) { // Formato CPF
        return numericValue
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d{1,2})/, '$1-$2')
            .substring(0, 14);
    } else { // Formato CNPJ
        return numericValue
            .replace(/(\d{2})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1/$2')
            .replace(/(\d{4})(\d{1,2})/, '$1-$2')
            .substring(0, 18);
    }
};

// --- Componente do Formulário de Cliente (Atualizado) ---
const ClientForm = ({ onSave, onCancel, client, showNotification }) => {
    // Estado inicial com os NOVOS campos de endereço
    const [formData, setFormData] = useState({
        nome: client ? client.nome : '',
        telefone: client ? client.telefone : '',
        email: client ? client.email : '',
        cpf_cnpj: client ? client.cpf_cnpj : '',
        cep: client ? client.cep : '',
        logradouro: client ? client.logradouro : '',
        numero: client ? client.numero : '',
        bairro: client ? client.bairro : '',
        cidade: client ? client.cidade : '',
        observacoes: client ? client.observacoes : ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        // Lógica para aplicar a máscara no campo cpf_cnpj
        if (name === 'cpf_cnpj') {
            setFormData(prev => ({ ...prev, [name]: formatCpfCnpj(value) }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.nome.trim()) {
            showNotification("O nome do cliente é obrigatório.");
            return;
        }
        onSave({ ...client, ...formData });
    };

    const inputClasses = "mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl">
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[80vh] overflow-y-auto">
                        <h3 className="text-xl font-bold dark:text-gray-200 mb-6">{client ? 'Editar Cliente' : 'Novo Cliente'}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2"><label htmlFor="nome" className="dark:text-gray-300">Nome do Cliente *</label><input id="nome" name="nome" type="text" value={formData.nome} onChange={handleChange} required placeholder="Nome completo do cliente" className={inputClasses} /></div>
                            <div><label htmlFor="telefone" className="dark:text-gray-300">Telefone</label><input id="telefone" name="telefone" type="tel" value={formData.telefone} onChange={handleChange} placeholder="(85) 99999-9999" className={inputClasses} /></div>
                            <div><label htmlFor="email" className="dark:text-gray-300">Email</label><input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="cliente@email.com" className={inputClasses} /></div>
                            <div><label htmlFor="cpf_cnpj" className="dark:text-gray-300">CPF / CNPJ</label><input id="cpf_cnpj" name="cpf_cnpj" type="text" value={formData.cpf_cnpj} onChange={handleChange} placeholder="000.000.000-00" className={inputClasses} /></div>
                            <div><label htmlFor="cep" className="dark:text-gray-300">CEP</label><input id="cep" name="cep" type="text" value={formData.cep} onChange={handleChange} placeholder="60000-000" className={inputClasses} /></div>
                            <div className="md:col-span-2"><label htmlFor="logradouro" className="dark:text-gray-300">Endereço</label><input id="logradouro" name="logradouro" type="text" value={formData.logradouro} onChange={handleChange} placeholder="Av. Exemplo, Rua Teste" className={inputClasses} /></div>
                            <div><label htmlFor="numero" className="dark:text-gray-300">Número</label><input id="numero" name="numero" type="text" value={formData.numero} onChange={handleChange} placeholder="123" className={inputClasses} /></div>
                            <div><label htmlFor="bairro" className="dark:text-gray-300">Bairro</label><input id="bairro" name="bairro" type="text" value={formData.bairro} onChange={handleChange} placeholder="Centro" className={inputClasses} /></div>
                            <div className="md:col-span-2"><label htmlFor="cidade" className="dark:text-gray-300">Cidade</label><input id="cidade" name="cidade" type="text" value={formData.cidade} onChange={handleChange} placeholder="Fortaleza" className={inputClasses} /></div>
                            <div className="md:col-span-2"><label htmlFor="observacoes" className="dark:text-gray-300">Observações</label><textarea id="observacoes" name="observacoes" value={formData.observacoes} onChange={handleChange} rows="3" placeholder="Detalhes importantes sobre o cliente..." className={inputClasses}></textarea></div>
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-end space-x-4 rounded-b-lg"><button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 dark:text-gray-200 rounded-md">Cancelar</button><button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md">Salvar</button></div>
                </form>
            </div>
        </div>
    );
};

export const ClientsView = ({ clients, onAdd, onEdit, onDelete, showNotification }) => {
    const [showForm, setShowForm] = useState(false);
    const [editingClient, setEditingClient] = useState(null);

    const handleSave = (clientData) => {
        if (clientData.id) { onEdit(clientData); } 
        else { onAdd(clientData); }
        setShowForm(false);
        setEditingClient(null);
    };

    const openFormForNew = () => { setEditingClient(null); setShowForm(true); };
    const openFormForEdit = (client) => { setEditingClient(client); setShowForm(true); };

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Clientes</h2>
                <button onClick={openFormForNew} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700">+ Novo Cliente</button>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr className="text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                <th className="px-6 py-3">Cliente</th>
                                <th className="px-6 py-3">Contato</th>
                                <th className="px-6 py-3">Endereço</th>
                                <th className="px-6 py-3 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {clients.length > 0 ? clients.map(client => (
                                <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <td className="px-6 py-4 whitespace-nowrap"><div className="font-medium text-gray-900 dark:text-gray-200">{client.nome}</div><div className="text-sm text-gray-500 dark:text-gray-400">{client.cpf_cnpj}</div></td>
                                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900 dark:text-gray-300">{client.telefone}</div><div className="text-sm text-gray-500 dark:text-gray-400">{client.email}</div></td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{client.logradouro}, {client.numero} - {client.bairro}, {client.cidade}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"><button onClick={() => openFormForEdit(client)} className="text-indigo-600 hover:text-indigo-900 mr-4"><EditIcon /></button><button onClick={() => onDelete(client.id)} className="text-red-600 hover:text-red-900"><TrashIcon /></button></td>
                                </tr>
                            )) : (
                                <tr><td colSpan="4" className="text-center py-10 text-gray-500 dark:text-gray-400">Nenhum cliente cadastrado.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {showForm && <ClientForm onSave={handleSave} onCancel={() => setShowForm(false)} client={editingClient} showNotification={showNotification} />}
        </>
    );
};