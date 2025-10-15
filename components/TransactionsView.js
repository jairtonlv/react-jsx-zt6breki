import React, { useState, useMemo, useEffect } from 'react';
import { TransactionForm } from './TransactionForm.js';

// --- Ícones SVG ---
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;
const TrashIcon = ({ className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;
const CheckCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
const UndoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6"></path><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"></path></svg>;

export const TransactionsView = ({ transactions, categories, onAdd, onEdit, onDelete, onQuickPay, onRevert, showNotification, clients, initialFilter }) => {
    const [showForm, setShowForm] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);
    
    const getInitialFilters = () => {
        const today = new Date();
        const startDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];
        return { text: '', type: 'all', startDate, endDate, categoryId: 'all', clientId: 'all', status: 'all', special: 'none' };
    };

    const [filters, setFilters] = useState(getInitialFilters());
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const [showQuickPayConfirm, setShowQuickPayConfirm] = useState(null);
    const [quickPayDate, setQuickPayDate] = useState('');

    useEffect(() => {
        if (initialFilter) {
            let specialFilter = 'none';
            if (initialFilter.vencido) specialFilter = 'vencido';
            if (initialFilter.proximos) specialFilter = 'proximos';
            setFilters({ ...getInitialFilters(), startDate: '', endDate: '', status: initialFilter.status, type: initialFilter.tipo, special: specialFilter });
        } else {
            setFilters(getInitialFilters());
        }
    }, [initialFilter]);

    const formatCurrency = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

    const filteredTransactions = useMemo(() => {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const sevenDaysFromNow = new Date(today); sevenDaysFromNow.setDate(today.getDate() + 7);

        return transactions
            .filter(t => {
                const effectiveDate = new Date(((t.status === 'pendente' && t.vencimento) ? t.vencimento : t.data) + 'T00:00:00');
                const vencimentoDate = t.vencimento ? new Date(t.vencimento + 'T00:00:00') : null;
                const startDate = filters.startDate ? new Date(filters.startDate + 'T00:00:00') : null;
                const endDate = filters.endDate ? new Date(filters.endDate + 'T23:59:59') : null;
                let specialMatch = true;
                if (filters.special === 'vencido') specialMatch = vencimentoDate && vencimentoDate < today;
                else if (filters.special === 'proximos') specialMatch = vencimentoDate && vencimentoDate >= today && vencimentoDate <= sevenDaysFromNow;
                
                return specialMatch &&
                       (!filters.text || t.descricao.toLowerCase().includes(filters.text.toLowerCase())) &&
                       (filters.type === 'all' || t.tipo === filters.type) &&
                       (filters.status === 'all' || t.status === filters.status) &&
                       (!startDate || effectiveDate >= startDate) &&
                       (!endDate || effectiveDate <= endDate) &&
                       (filters.categoryId === 'all' || t.categoryId === filters.categoryId) &&
                       (filters.clientId === 'all' || t.clientId === filters.clientId);
            })
            .sort((a, b) => {
                const dateA = new Date((a.status === 'pendente' && a.vencimento) ? a.vencimento : a.data);
                const dateB = new Date((b.status === 'pendente' && b.vencimento) ? b.vencimento : b.data);
                if (dateB - dateA !== 0) return dateB - dateA;
                return a.descricao.localeCompare(b.descricao);
            });
    }, [transactions, filters]);
    
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const paginatedTransactions = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredTransactions.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredTransactions, currentPage]);

    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
    
    useEffect(() => {
        setCurrentPage(1);
    }, [filters]);

    const handleFilterChange = (e) => setFilters(prev => ({ ...prev, [e.target.name]: e.target.value, special: 'none' }));
    const handleEditClick = (t) => {
        if (t.isInstallment) { showNotification("Lançamentos parcelados não podem ser editados.", "info"); return; }
        setEditingTransaction(t); setShowForm(true);
    };
    const handleFormSubmit = (data) => {
        if (editingTransaction) { onEdit({ ...data, id: editingTransaction.id }); } 
        else { onAdd(data); }
        setShowForm(false); setEditingTransaction(null);
    };
    const handleDeleteClick = (transaction) => setShowDeleteConfirm(transaction);
    const confirmDelete = () => { if (showDeleteConfirm) { onDelete(showDeleteConfirm.id); setShowDeleteConfirm(null); } };
    
    const handleExportCSV = () => {
        if (filteredTransactions.length === 0) { showNotification("Nenhum lançamento para exportar.", "info"); return; }
        const headers = ["Data", "Descrição", "Categoria", "Cliente", "Tipo", "Valor", "Status", "Vencimento"];
        const csvContent = [ headers.join(';'), ...filteredTransactions.map(t => [ new Date(t.data + 'T00:00:00').toLocaleDateString('pt-BR'), `"${t.descricao.replace(/"/g, '""')}"`, `"${t.categoryName || ''}"`, `"${t.clientName || ''}"`, t.tipo, t.valor.toFixed(2).replace('.', ','), t.status, t.vencimento ? new Date(t.vencimento + 'T00:00:00').toLocaleDateString('pt-BR') : '' ].join(';')) ].join('\n');
        const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url); link.setAttribute("download", `lancamentos_meomei_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.csv`);
            link.style.visibility = 'hidden'; document.body.appendChild(link);
            link.click(); document.body.removeChild(link);
        }
    };
    
    const handleQuickPayClick = (transaction) => { setShowQuickPayConfirm(transaction); setQuickPayDate(new Date().toISOString().split('T')[0]); };
    const confirmQuickPay = () => { if (showQuickPayConfirm && quickPayDate) { onQuickPay(showQuickPayConfirm.id, quickPayDate); setShowQuickPayConfirm(null); } };
    const handleRevertClick = (transaction) => { if (window.confirm(`Deseja reverter o lançamento "${transaction.descricao}" para pendente?`)) { onRevert(transaction.id); } };

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Lançamentos</h2>
                <div className="flex space-x-2">
                    <button onClick={handleExportCSV} className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700">Exportar</button>
                    <button onClick={() => { setEditingTransaction(null); setShowForm(true); }} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700">+ Novo Lançamento</button>
                </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-md border dark:border-gray-700">
                    <input type="text" name="text" placeholder="Buscar por descrição..." value={filters.text} onChange={handleFilterChange} className="form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white col-span-full"/>
                    <select name="type" value={filters.type} onChange={handleFilterChange} className="form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white"><option value="all">Todos os Tipos</option><option value="receita">Receitas</option><option value="despesa">Despesas</option></select>
                    <select name="status" value={filters.status} onChange={handleFilterChange} className="form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white"><option value="all">Todos os Status</option><option value="pago">Pago</option><option value="pendente">Pendente</option></select>
                    <select name="categoryId" value={filters.categoryId} onChange={handleFilterChange} className="form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white"><option value="all">Todas as Categorias</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
                    <select name="clientId" value={filters.clientId} onChange={handleFilterChange} className="form-select dark:bg-gray-700 dark:border-gray-600 dark:text-white"><option value="all">Todos os Clientes</option>{clients.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select>
                    <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className="form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                    <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className="form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                    <button onClick={() => setFilters(getInitialFilters())} className="col-span-full px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Limpar e Ver Mês Atual</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700"><tr className="text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"><th>Descrição</th><th>Valor</th><th>Data / Vencimento</th><th>Status</th><th>Ações</th></tr></thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {filteredTransactions.length > 0 ? filteredTransactions.map(t => { const today = new Date(); today.setHours(0,0,0,0); const isOverdue = t.status === 'pendente' && t.vencimento && new Date(t.vencimento + 'T00:00:00') < today; return (
                                <tr key={t.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 ${isOverdue ? 'bg-red-50 dark:bg-red-900/20' : ''}`}>
                                    <td><div className="font-medium dark:text-gray-200">{t.descricao}</div><div>{t.categoryName && <span className="text-xs bg-gray-100 dark:bg-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-full">{t.categoryName}</span>}{t.clientName && <span className="text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded-full ml-2">{t.clientName}</span>}</div></td>
                                    <td className={`font-semibold ${t.tipo === 'receita' ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(t.valor)}</td>
                                    <td className="dark:text-gray-400"><div>{t.status === 'pago' ? `Pago em: ${new Date(t.data + 'T00:00:00').toLocaleDateString('pt-BR')}` : t.vencimento ? `Vence em: ${new Date(t.vencimento + 'T00:00:00').toLocaleDateString('pt-BR')}`: <span className="text-xs italic">Sem vencimento</span>}</div></td>
                                    <td><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${t.status === 'pago' ? 'bg-green-100 text-green-800 dark:bg-green-200 dark:text-green-900' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-200 dark:text-yellow-900'}`}>{t.status}</span></td>
                                    <td className="flex items-center space-x-2 py-4">{t.status === 'pendente' ? (<button onClick={() => handleQuickPayClick(t)} title="Marcar como Pago/Recebido" className="text-green-500 hover:text-green-700"><CheckCircleIcon /></button>) : (<button onClick={() => handleRevertClick(t)} title="Reverter para Pendente" className="text-gray-500 hover:text-gray-700"><UndoIcon /></button>)}<button onClick={() => handleEditClick(t)} title="Editar Lançamento Completo" className="text-indigo-600 hover:text-indigo-900"><EditIcon/></button><button onClick={() => handleDeleteClick(t)} title="Excluir" className="text-red-600 hover:text-red-900"><TrashIcon/></button></td>
                                </tr>
                            )}) : (<tr><td colSpan="5" className="text-center py-10 text-gray-500 dark:text-gray-400">Nenhum lançamento encontrado para os filtros selecionados.</td></tr>)}
                        </tbody>
                    </table>
                </div>
            </div>
            {showForm && <TransactionForm onSubmit={handleFormSubmit} onCancel={() => { setShowForm(false); setEditingTransaction(null); }} showNotification={showNotification} initialData={editingTransaction} categories={categories} clients={clients}/>}
            {showDeleteConfirm && (<div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"><div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-xl"><h3 className="text-lg font-bold dark:text-gray-200">Confirmar Exclusão</h3><p className="my-4 dark:text-gray-300">Deseja excluir "{showDeleteConfirm.descricao}"?</p><div className="flex justify-end space-x-4"><button onClick={() => setShowDeleteConfirm(null)} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 dark:text-gray-200 rounded-md">Cancelar</button><button onClick={confirmDelete} className="px-4 py-2 bg-red-600 text-white rounded-md">Excluir</button></div></div></div>)}
            {showQuickPayConfirm && (<div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"><div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-xl w-full max-w-sm"><h3 className="text-lg font-bold dark:text-gray-200">Confirmar Ação</h3><p className="my-4 dark:text-gray-300">Marcar "{showQuickPayConfirm.descricao}" como {showQuickPayConfirm.tipo === 'receita' ? 'recebido' : 'pago'}?</p><div><label htmlFor="quickPayDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data do Pagamento/Recebimento</label><input type="date" id="quickPayDate" value={quickPayDate} onChange={e => setQuickPayDate(e.target.value)} className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white" /></div><div className="flex justify-end space-x-4 mt-6"><button onClick={() => setShowQuickPayConfirm(null)} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 dark:text-gray-200 rounded-md">Cancelar</button><button onClick={confirmQuickPay} className="px-4 py-2 bg-blue-600 text-white rounded-md">Confirmar</button></div></div></div>)}
        </>
    );
};