import React, { useState, useEffect, useMemo } from 'react';

// Imports dos componentes
import { AppLayout } from './AppLayout.js';
import { DashboardView } from './DashboardView.js';
import { TransactionsView } from './TransactionsView.js';
import { ClientsView } from './ClientsView.js';
import { ReportsView } from './ReportsView.js';
import { DasView } from './DasView.js';
import { SetupScreen } from './SetupScreen.js';
import { SettingsModal } from './SettingsModal.js';
import { Notification } from './Notification.js';
import { Spinner } from './Spinner.js';
import { TransactionForm } from './TransactionForm.js';

export function App({ auth, db, appId }) {
    
    const [loading, setLoading] = useState(true);
    const [meiInfo, setMeiInfo] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [clients, setClients] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [dasPayments, setDasPayments] = useState(null);
    const [userId, setUserId] = useState(null);
    const [notification, setNotification] = useState({ message: '', type: 'error' });
    const [activeView, setActiveView] = useState('dashboard');
    const [showSettings, setShowSettings] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const [initialTransactionFilter, setInitialTransactionFilter] = useState(null);

    const handleCardClick = (cardType) => {
        let filter = null;
        switch (cardType) {
            case 'a_receber': filter = { status: 'pendente', tipo: 'receita' }; break;
            case 'a_pagar': filter = { status: 'pendente', tipo: 'despesa' }; break;
            case 'receitas_vencidas': filter = { status: 'pendente', tipo: 'receita', special: 'vencido' }; break;
            case 'pagar_vencidas': filter = { status: 'pendente', tipo: 'despesa', special: 'vencido' }; break;
            case 'pagar_proximas': filter = { status: 'pendente', tipo: 'despesa', special: 'proximos' }; break;
        }
        setInitialTransactionFilter(filter);
        setActiveView('transactions');
    };

    useEffect(() => { if (activeView !== 'transactions') { setInitialTransactionFilter(null); } }, [activeView]);
    useEffect(() => { document.documentElement.className = theme === 'dark' ? 'dark' : ''; localStorage.setItem('theme', theme); }, [theme]);
    const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');
    const showNotification = (message, type = 'error') => { setNotification({ message, type }); setTimeout(() => setNotification({ message: '' }), 4000); };
    
    useEffect(() => { 
      const unsub = auth.onAuthStateChanged(u => { 
        if (u) setUserId(u.uid);
        else auth.signInAnonymously().catch(e => console.error("SignIn error:", e));
      }); 
      return () => unsub(); 
    }, [auth]);

    useEffect(() => {
        if (!userId) return;
        
        const basePath = `artifacts/${appId}/users/${userId}`;
        const unsubMei = db.collection(`${basePath}/meiInfo`).doc('data').onSnapshot(d => { setMeiInfo(d.exists ? d.data() : null); setLoading(false); });
        const unsubTrans = db.collection(`${basePath}/transactions`).orderBy('data', 'desc').onSnapshot(s => setTransactions(s.docs.map(d => ({ id: d.id, ...d.data() }))));
        const unsubCats = db.collection(`${basePath}/categories`).onSnapshot(s => setCategories(s.docs.map(d => ({ id: d.id, ...d.data() }))));
        const unsubClients = db.collection(`${basePath}/clients`).orderBy('nome', 'asc').onSnapshot(s => setClients(s.docs.map(d => ({ id: d.id, ...d.data() }))));
        const unsubBudgets = db.collection(`${basePath}/budgets`).orderBy('dataCriacao', 'desc').onSnapshot(s => setBudgets(s.docs.map(d => ({ id: d.id, ...d.data() }))));
        
        const currentYear = new Date().getFullYear();
        const dasDocRef = db.collection(`${basePath}/dasPayments`).doc(String(currentYear));
        const unsubDas = dasDocRef.onSnapshot(async (d) => {
            if (!d.exists) {
                const initialStatus = {};
                ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"].forEach(m => { initialStatus[m] = { status: 'pendente', transactionId: null }; });
                await dasDocRef.set(initialStatus);
                setDasPayments(initialStatus);
            } else { setDasPayments(d.data()); }
        });

        return () => { unsubMei(); unsubTrans(); unsubCats(); unsubDas(); unsubClients(); unsubBudgets(); };
    }, [userId, db, appId]);

    const handleSaveMeiInfo = async (d) => {
        if (!userId) return;
        try {
            await db.collection(`artifacts/${appId}/users/${userId}/meiInfo`).doc('data').set(d);
            const categoriesCollectionRef = db.collection(`artifacts/${appId}/users/${userId}/categories`);
            const existingCategories = await categoriesCollectionRef.get();
            if (existingCategories.empty) {
                const defaultCategories = [
                    { name: 'Venda de Produtos', type: 'receita' }, { name: 'Prestação de Serviços', type: 'receita' }, { name: 'Outras Receitas', type: 'receita' },
                    { name: 'Impostos (DAS)', type: 'despesa' }, { name: 'Fornecedores / Matéria-prima', type: 'despesa' }, { name: 'Aluguel', type: 'despesa' },
                    { name: 'Transporte / Combustível', type: 'despesa' }, { name: 'Marketing / Divulgação', type: 'despesa' }, { name: 'Ferramentas / Equipamentos', type: 'despesa' },
                    { name: 'Outras Despesas', type: 'despesa' },
                ];
                const batch = db.batch();
                defaultCategories.forEach(cat => { batch.set(categoriesCollectionRef.doc(), cat); });
                await batch.commit();
            }
            showNotification("Configuração salva com sucesso!", "success");
        } catch (e) { showNotification("Erro ao salvar dados."); }
    };
    
    const handleAddTransaction = async (d) => {
        if (!userId) return;
        const batch = db.batch();
        const transactionsCollection = db.collection(`artifacts/${appId}/users/${userId}/transactions`);
        
        if (d.isInstallment && d.installments > 1) {
            const installmentValue = d.valor / d.installments;
            const startDate = new Date((d.status === 'pendente' ? d.vencimento : d.data) + 'T00:00:00');
            
            for (let i = 0; i < d.installments; i++) {
                const installmentDate = new Date(startDate);
                installmentDate.setMonth(startDate.getMonth() + i);
                
                const newTransaction = { 
                    ...d, 
                    descricao: `${d.descricao} (${i + 1}/${d.installments})`, 
                    valor: installmentValue,
                };
                
                if (d.status === 'pendente') {
                    newTransaction.vencimento = installmentDate.toISOString().split('T')[0];
                    newTransaction.data = new Date().toISOString().split('T')[0];
                } else {
                    newTransaction.data = installmentDate.toISOString().split('T')[0];
                }

                delete newTransaction.isInstallment;
                delete newTransaction.installments;
                batch.set(transactionsCollection.doc(), newTransaction);
            }
            try { await batch.commit(); showNotification(`${d.installments} parcelas adicionadas!`, "success"); } 
            catch (e) { showNotification("Erro ao adicionar parcelas."); }
        } else {
            try {
                const { isInstallment, installments, ...transactionData } = d;
                await transactionsCollection.add(transactionData);
                showNotification("Lançamento adicionado!", "success");
            } catch (e) { showNotification("Erro ao adicionar lançamento."); }
        }
    };

    const handleEditTransaction = async (d) => { 
        if (!userId) return; 
        const { id, ...data } = d;
        try { 
            await db.collection(`artifacts/${appId}/users/${userId}/transactions`).doc(id).update(data); 
            showNotification("Lançamento atualizado!", "success"); 
        } catch (e) { showNotification("Erro ao editar lançamento."); } 
    };

    const handleDeleteTransaction = async (id) => { 
        if (!userId) return; 
        try { 
            await db.collection(`artifacts/${appId}/users/${userId}/transactions`).doc(id).delete(); 
            showNotification("Lançamento excluído!", "success");
        } catch (e) { showNotification("Erro ao excluir lançamento."); } 
    };

    const handleAddCategory = async (d) => { 
        if (!userId) return;
        try { 
            await db.collection(`artifacts/${appId}/users/${userId}/categories`).add(d); 
            showNotification("Categoria adicionada!", "success");
        } catch (e) { showNotification("Erro ao criar categoria."); } 
    };

    const handleDeleteCategory = async (id) => { 
        if (!userId) return; 
        try { 
            await db.collection(`artifacts/${appId}/users/${userId}/categories`).doc(id).delete(); 
            showNotification("Categoria excluída!", "success");
        } catch (e) { showNotification("Erro ao excluir categoria."); } 
    };

    const handleUpdateDasStatus = async (month, details) => {
        const { status, paymentDate, lateFee } = details;
        if (!userId || !meiInfo.tipoMEI) {
            showNotification("Defina seu Tipo de MEI nas Configurações.", 'info');
            return;
        }
        const DAS_VALUES = { comercio_industria: 76.10, servicos: 80.10, comercio_servicos: 81.10 };
        const valorDas = DAS_VALUES[meiInfo.tipoMEI];
        const currentYear = new Date().getFullYear();
        const docRef = db.collection(`artifacts/${appId}/users/${userId}/dasPayments`).doc(String(currentYear));
        const monthNameCapitalized = month.charAt(0).toUpperCase() + month.slice(1);

        if (status === 'pendente') {
            try {
                let impostosCategory = categories.find(c => c.name === 'Impostos (DAS)' && c.type === 'despesa');
                if (!impostosCategory) {
                    const newCategoryRef = await db.collection(`artifacts/${appId}/users/${userId}/categories`).add({ name: 'Impostos (DAS)', type: 'despesa' });
                    impostosCategory = { id: newCategoryRef.id, name: 'Impostos (DAS)', type: 'despesa' };
                }
                const totalExpense = valorDas + (lateFee || 0);
                const newTransaction = {
                    descricao: `Pagamento DAS - ${monthNameCapitalized}${lateFee > 0 ? ` (com juros)` : ''}`, valor: totalExpense, data: paymentDate,
                    tipo: 'despesa', categoryId: impostosCategory.id, categoryName: impostosCategory.name, status: 'pago'
                };
                const newTransactionRef = await db.collection(`artifacts/${appId}/users/${userId}/transactions`).add(newTransaction);
                await docRef.set({ [month]: { status: 'pago', transactionId: newTransactionRef.id } }, { merge: true });
                showNotification(`DAS de ${monthNameCapitalized} marcado como pago.`, "success");
            } catch (e) { showNotification("Erro ao marcar DAS como pago."); }
        } else if (status === 'pago') {
            try {
                const transactionId = dasPayments[month]?.transactionId;
                if (transactionId) {
                    await db.collection(`artifacts/${appId}/users/${userId}/transactions`).doc(transactionId).delete();
                }
                await docRef.set({ [month]: { status: 'pendente', transactionId: null } }, { merge: true });
                showNotification(`Pagamento do DAS de ${monthNameCapitalized} revertido.`, "success");
            } catch (e) { showNotification("Erro ao reverter pagamento."); }
        }
    };

    const handleAddClient = async (d) => { if (!userId) return; try { await db.collection(`artifacts/${appId}/users/${userId}/clients`).add(d); showNotification("Cliente adicionado!", "success"); } catch (e) { showNotification("Erro ao adicionar cliente."); } };
    const handleEditClient = async (d) => { if (!userId) return; const { id, ...data } = d; try { await db.collection(`artifacts/${appId}/users/${userId}/clients`).doc(id).update(data); showNotification("Cliente atualizado!", "success"); } catch (e) { showNotification("Erro ao editar cliente."); } };
    const handleDeleteClient = async (id) => { if (!userId) return; try { await db.collection(`artifacts/${appId}/users/${userId}/clients`).doc(id).delete(); showNotification("Cliente excluído!", "success"); } catch (e) { showNotification("Erro ao excluir cliente."); } };
    
    const handleQuickPay = async (transactionId, paymentDate) => {
        if (!userId) return;
        try {
            await db.collection(`artifacts/${appId}/users/${userId}/transactions`).doc(transactionId).update({ status: 'pago', data: paymentDate });
            showNotification("Lançamento atualizado para 'pago'!", "success");
        } catch (e) { showNotification("Erro ao atualizar o lançamento."); }
    };

    const handleRevert = async (transactionId) => {
        if (!userId) return;
        try {
            await db.collection(`artifacts/${appId}/users/${userId}/transactions`).doc(transactionId).update({ status: 'pendente' });
            showNotification("Lançamento revertido para 'pendente'!", "success");
        } catch (e) { showNotification("Erro ao reverter o lançamento."); }
    };

    const handleAddBudget = async (budgetData) => {
        if (!userId) return;
        try {
            await db.collection(`artifacts/${appId}/users/${userId}/budgets`).add(budgetData);
            showNotification("Orçamento salvo com sucesso!", "success");
        } catch (e) { showNotification("Erro ao salvar o orçamento."); }
    };
    
    const handleEditBudget = async (budgetData) => {
        if (!userId) return;
        const { id, ...data } = budgetData;
        try {
            await db.collection(`artifacts/${appId}/users/${userId}/budgets`).doc(id).update(data);
            showNotification("Orçamento atualizado!", "success");
        } catch (e) { showNotification("Erro ao atualizar o orçamento."); }
    };
    
    const handleDeleteBudget = async (id) => {
        if (!userId) return;
        try {
            await db.collection(`artifacts/${appId}/users/${userId}/budgets`).doc(id).delete();
            showNotification("Orçamento excluído!", "success");
        } catch (e) { showNotification("Erro ao excluir o orçamento."); }
    };
    
    const onConvertToTransaction = async (budget) => {
        const newTransaction = {
            descricao: `Serviço/Venda ref. Orçamento para ${budget.clientName}`,
            valor: budget.total,
            data: new Date().toISOString().split('T')[0],
            tipo: 'receita', status: 'pendente',
            vencimento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            clientId: budget.clientId, clientName: budget.clientName,
            categoryId: '', categoryName: '',
        };
        await handleAddTransaction(newTransaction);
        showNotification("Orçamento convertido em Lançamento!", "info");
        setActiveView('transactions');
    };

    if (loading) return <Spinner />;
    
    return (
        <>
            {!meiInfo ? ( <SetupScreen onSave={handleSaveMeiInfo} showNotification={showNotification} /> ) 
            : (
                <AppLayout meiInfo={meiInfo} onSettingsClick={() => setShowSettings(true)} activeView={activeView} setActiveView={setActiveView} theme={theme} toggleTheme={toggleTheme}>
                    {activeView === 'dashboard' && <DashboardView transactions={transactions} meiInfo={meiInfo} onCardClick={handleCardClick} />}
                    {activeView === 'transactions' && <TransactionsView transactions={transactions} categories={categories} onAdd={handleAddTransaction} onEdit={handleEditTransaction} onDelete={handleDeleteTransaction} onQuickPay={handleQuickPay} onRevert={handleRevert} showNotification={showNotification} clients={clients} initialFilter={initialTransactionFilter} />}
                    {activeView === 'budgets' && <BudgetsView budgets={budgets} clients={clients} onAddBudget={handleAddBudget} onEditBudget={handleEditBudget} onDeleteBudget={handleDeleteBudget} onConvertToTransaction={onConvertToTransaction} showNotification={showNotification} />}
                    {activeView === 'clients' && <ClientsView clients={clients} onAdd={handleAddClient} onEdit={handleEditClient} onDelete={handleDeleteClient} showNotification={showNotification}/>}
                    {activeView === 'reports' && <ReportsView transactions={transactions} meiInfo={meiInfo} showNotification={showNotification} categories={categories} />}
                    {activeView === 'das' && <DasView dasPayments={dasPayments} onUpdateStatus={handleUpdateDasStatus} meiInfo={meiInfo} showNotification={showNotification} />}
                </AppLayout>
            )}
            {showSettings && <SettingsModal onSave={handleSaveMeiInfo} onCancel={() => setShowSettings(false)} showNotification={showNotification} initialData={meiInfo} categories={categories} onAddCategory={handleAddCategory} onDeleteCategory={handleDeleteCategory} />}
            <Notification message={notification.message} type={notification.type} />
        </>
    );
}