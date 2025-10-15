import React, { useMemo } from 'react';

// --- Ícones SVG ---
const DollarSignIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>;
const TrendingUpIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>;
const TrendingDownIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>;
const AlertCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>;
// NOVO ÍCONE DE ALERTA
const AlertTriangleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>;


const LIMITE_ANUAL_MEI = 81000.00;

export const DashboardView = ({ transactions, meiInfo, onCardClick }) => {
    const formatCurrency = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

    // --- CÁLCULOS PARA OS CARDS E ALERTAS ---
    const { totalReceitas, totalDespesas, saldo, aReceber, aPagar, aReceberVencido, aPagarVencido, aPagarProximo } = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const sevenDaysFromNow = new Date(today);
        sevenDaysFromNow.setDate(today.getDate() + 7);

        let totalReceitas = 0, totalDespesas = 0, aReceber = 0, aPagar = 0;
        let aReceberVencido = 0, aPagarVencido = 0, aPagarProximo = 0;

        transactions.forEach(t => {
            if (t.tipo === 'receita') {
                totalReceitas += t.valor;
                if (t.status === 'pendente') {
                    aReceber += t.valor;
                    const vencimento = new Date(t.vencimento + 'T00:00:00');
                    if (vencimento < today) {
                        aReceberVencido++;
                    }
                }
            } else { // Despesa
                totalDespesas += t.valor;
                if (t.status === 'pendente') {
                    aPagar += t.valor;
                    const vencimento = new Date(t.vencimento + 'T00:00:00');
                    if (vencimento < today) {
                        aPagarVencido++;
                    } else if (vencimento <= sevenDaysFromNow) {
                        aPagarProximo++;
                    }
                }
            }
        });

        return { totalReceitas, totalDespesas, saldo: totalReceitas - totalDespesas, aReceber, aPagar, aReceberVencido, aPagarVencido, aPagarProximo };
    }, [transactions]);

    const limiteProporcional = useMemo(() => {
        const d = new Date(meiInfo.dataAbertura + 'T00:00:00');
        return d.getFullYear() < new Date().getFullYear() ? LIMITE_ANUAL_MEI : (LIMITE_ANUAL_MEI / 12) * (12 - d.getMonth());
    }, [meiInfo.dataAbertura]);
    const percentualAtingido = (totalReceitas / limiteProporcional) * 100;

    const showAlerts = aReceberVencido > 0 || aPagarVencido > 0 || aPagarProximo > 0;

    return (
        <>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Visão Geral</h2>
            
            {/* --- NOVO PAINEL DE AVISOS IMPORTANTES --- */}
            {showAlerts && (
                <div className="mb-6 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 rounded-md">
                    <h3 className="font-bold text-yellow-800 dark:text-yellow-300">Avisos Importantes</h3>
                    <div className="text-sm text-yellow-700 dark:text-yellow-200 mt-2 space-y-1">
                        {aReceberVencido > 0 && (
                            <div onClick={() => onCardClick('receitas_vencidas')} className="flex items-center cursor-pointer hover:underline">
                                <AlertTriangleIcon />
                                <span className="ml-2">Você tem <strong>{aReceberVencido}</strong> conta(s) a receber <strong>vencida(s)</strong>.</span>
                            </div>
                        )}
                        {aPagarVencido > 0 && (
                            <div onClick={() => onCardClick('pagar_vencidas')} className="flex items-center cursor-pointer hover:underline">
                                <AlertTriangleIcon />
                                <span className="ml-2">Você tem <strong>{aPagarVencido}</strong> conta(s) a pagar <strong>vencida(s)</strong>.</span>
                            </div>
                        )}
                         {aPagarProximo > 0 && (
                            <div onClick={() => onCardClick('pagar_proximas')} className="flex items-center cursor-pointer hover:underline">
                                <AlertCircleIcon />
                                <span className="ml-2">Você tem <strong>{aPagarProximo}</strong> conta(s) a pagar vencendo nos <strong>próximos 7 dias</strong>.</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div onClick={() => onCardClick('a_receber')} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow cursor-pointer hover:shadow-lg transition-shadow"><div className="flex items-center"><div className="p-3 rounded-full bg-yellow-100 text-yellow-600 flex-shrink-0"><AlertCircleIcon /></div><div className="ml-4 min-w-0"><p className="text-gray-500 dark:text-gray-400">Contas a Receber</p><p className="text-2xl font-bold text-gray-900 dark:text-gray-200 break-all">{formatCurrency(aReceber)}</p></div></div></div>
                <div onClick={() => onCardClick('a_pagar')} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow cursor-pointer hover:shadow-lg transition-shadow"><div className="flex items-center"><div className="p-3 rounded-full bg-red-100 text-red-600 flex-shrink-0"><AlertCircleIcon /></div><div className="ml-4 min-w-0"><p className="text-gray-500 dark:text-gray-400">Contas a Pagar</p><p className="text-2xl font-bold text-gray-900 dark:text-gray-200 break-all">{formatCurrency(aPagar)}</p></div></div></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><div className="flex items-center"><div className="p-3 rounded-full bg-green-100 text-green-600 flex-shrink-0"><TrendingUpIcon /></div><div className="ml-4 min-w-0"><p className="text-gray-500 dark:text-gray-400">Receita Total</p><p className="text-2xl font-bold text-gray-900 dark:text-gray-200 break-all">{formatCurrency(totalReceitas)}</p></div></div></div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><div className="flex items-center"><div className="p-3 rounded-full bg-red-100 text-red-600 flex-shrink-0"><TrendingDownIcon /></div><div className="ml-4 min-w-0"><p className="text-gray-500 dark:text-gray-400">Despesa Total</p><p className="text-2xl font-bold text-gray-900 dark:text-gray-200 break-all">{formatCurrency(totalDespesas)}</p></div></div></div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><div className="flex items-center"><div className="p-3 rounded-full bg-blue-100 text-blue-600 flex-shrink-0"><DollarSignIcon /></div><div className="ml-4 min-w-0"><p className="text-gray-500 dark:text-gray-400">Saldo Atual</p><p className={`text-2xl font-bold break-all ${saldo >= 0 ? 'text-gray-900 dark:text-gray-200' : 'text-red-600'}`}>{formatCurrency(saldo)}</p></div></div></div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                <div className="flex justify-between items-center mb-2"><h3 className="text-lg font-medium dark:text-gray-200">Limite de Faturamento Anual</h3><span className="font-semibold dark:text-gray-300">{formatCurrency(totalReceitas)} / {formatCurrency(limiteProporcional)}</span></div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4"><div className={`h-4 rounded-full ${percentualAtingido > 90 ? 'bg-red-500' : percentualAtingido > 75 ? 'bg-yellow-400' : 'bg-green-500'}`} style={{ width: `${Math.min(percentualAtingido, 100)}%` }}></div></div>
                <p className="text-right text-sm text-gray-500 dark:text-gray-400 mt-2">{percentualAtingido.toFixed(2)}% do limite atingido</p>
            </div>
        </>
    );
};