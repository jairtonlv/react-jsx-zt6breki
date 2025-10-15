import React, { useState, useMemo, useEffect, useRef } from 'react';

// --- Ícones SVG ---
const ExternalLinkIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="ml-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>;

// --- Componentes de Gráfico ---
const ExpensePieChart = ({ data }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (chartRef.current && window.Chart) {
            if (chartInstance.current) { chartInstance.current.destroy(); }
            const ctx = chartRef.current.getContext('2d');
            chartInstance.current = new Chart(ctx, {
                type: 'pie',
                data: {
                    labels: data.map(d => d.name),
                    datasets: [{
                        label: 'Despesas por Categoria',
                        data: data.map(d => d.value),
                        backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'],
                        hoverOffset: 4
                    }]
                },
                options: { responsive: true, plugins: { legend: { position: 'top' } } }
            });
        }
        return () => { if (chartInstance.current) { chartInstance.current.destroy(); }};
    }, [data]);

    if (!data || data.length === 0) return <p className="text-gray-500 dark:text-gray-400 text-center py-8">Nenhuma despesa registrada no período.</p>;
    return <canvas ref={chartRef}></canvas>;
};

const CashFlowBarChart = ({ data }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (chartRef.current && window.Chart) {
            if (chartInstance.current) { chartInstance.current.destroy(); }
            const ctx = chartRef.current.getContext('2d');
            chartInstance.current = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: data.map(d => d.name),
                    datasets: [
                        { label: 'Receita', data: data.map(d => d.receita), backgroundColor: '#10B981' },
                        { label: 'Despesa', data: data.map(d => d.despesa), backgroundColor: '#EF4444' }
                    ]
                },
                options: { responsive: true, plugins: { legend: { position: 'top' } }, scales: { y: { beginAtZero: true } } }
            });
        }
        return () => { if (chartInstance.current) { chartInstance.current.destroy(); }};
    }, [data]);

    if (!data || data.length === 0) return <p className="text-gray-500 dark:text-gray-400 text-center py-8">Sem dados para exibir.</p>;
    return <canvas ref={chartRef}></canvas>;
};

// --- Componente do Modal de Comprovante ---
const ComprovanteModal = ({ onClose, meiInfo, totalRevenue, monthlyData, period }) => {
    const formatCurrency = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    const formatDate = (dateString) => new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR');
    const today = new Date().toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric' });
    
    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4 print:hidden">
                <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
                    <div className="p-8 overflow-y-auto">
                        <div id="comprovante-view">
                            <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">DECLARAÇÃO DE FATURAMENTO</h2>
                            <div className="text-gray-700 space-y-4 leading-relaxed text-sm"><p>Eu, <span className="font-semibold">{meiInfo.nome}</span>, inscrito(a) no CNPJ sob o nº <span className="font-semibold">{meiInfo.cnpj}</span>, declaro para os devidos fins que a minha empresa obteve o faturamento bruto detalhado abaixo, referente ao período de <span className="font-semibold">{formatDate(period.start)}</span> a <span className="font-semibold">{formatDate(period.end)}</span>.</p></div>
                            <div className="my-6"><table className="w-full text-left border-collapse text-sm"><thead><tr className="border-b-2 border-gray-400 bg-gray-50"><th className="p-2 font-semibold text-gray-700">Mês/Ano</th><th className="p-2 text-right font-semibold text-gray-700">Faturamento Bruto</th></tr></thead><tbody>{monthlyData.map((item, index) => (<tr key={index} className="border-b border-gray-200"><td className="p-2 text-gray-800">{item.month}</td><td className="p-2 text-right text-gray-800">{formatCurrency(item.revenue)}</td></tr>))}</tbody><tfoot><tr className="font-bold bg-gray-100"><td className="p-2 text-gray-800">TOTAL DO PERÍODO</td><td className="p-2 text-right text-lg text-gray-800">{formatCurrency(totalRevenue)}</td></tr></tfoot></table></div>
                            <div className="text-gray-700 space-y-4 leading-relaxed text-sm"><p>Esta declaração é a expressão da verdade, pela qual assumo total responsabilidade.</p></div>
                            <div className="mt-16 text-center text-sm text-gray-600"><p>Fortaleza, {today}.</p><div className="mt-12"><p className="border-t border-gray-400 w-64 mx-auto pt-2 text-gray-800">{meiInfo.nome}</p></div></div>
                        </div>
                    </div>
                    <div className="mt-auto bg-gray-50 p-4 flex justify-end space-x-4 rounded-b-lg"><button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 text-gray-800">Fechar</button><button onClick={() => window.print()} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Imprimir / Salvar PDF</button></div>
                </div>
            </div>
            <style>{`@media print { body * { visibility: hidden; } #print-section, #print-section * { visibility: visible; } #print-section { position: absolute; left: 0; top: 0; right: 0; } @page { size: A4; margin: 2cm; } }`}</style>
            <div id="print-section" className="hidden print:block"><h2 className="text-2xl font-bold text-center mb-8 text-black">DECLARAÇÃO DE FATURAMENTO</h2><div className="text-black space-y-4 leading-relaxed text-sm"><p>Eu, <span className="font-semibold">{meiInfo.nome}</span>, inscrito(a) no CNPJ sob o nº <span className="font-semibold">{meiInfo.cnpj}</span>, declaro para os devidos fins que a minha empresa obteve o faturamento bruto detalhado abaixo, referente ao período de <span className="font-semibold">{formatDate(period.start)}</span> a <span className="font-semibold">{formatDate(period.end)}</span>.</p></div><div className="my-6"><table className="w-full text-left border-collapse text-sm"><thead><tr className="border-b-2 border-black bg-gray-100"><th className="p-2 font-semibold text-black">Mês/Ano</th><th className="p-2 text-right font-semibold text-black">Faturamento Bruto</th></tr></thead><tbody>{monthlyData.map((item, index) => (<tr key={index} className="border-b border-gray-300"><td className="p-2 text-black">{item.month}</td><td className="p-2 text-right text-black">{formatCurrency(item.revenue)}</td></tr>))}</tbody><tfoot><tr className="font-bold bg-gray-100 border-t-2 border-black"><td className="p-2 text-black">TOTAL DO PERÍODO</td><td className="p-2 text-right text-lg text-black">{formatCurrency(totalRevenue)}</td></tr></tfoot></table></div><div className="text-black space-y-4 leading-relaxed text-sm"><p>Esta declaração é a expressão da verdade, pela qual assumo total responsabilidade.</p></div><div className="mt-16 text-center text-sm text-black"><p>Fortaleza, {today}.</p><div className="mt-12"><p className="border-t border-black w-64 mx-auto pt-2 text-black">{meiInfo.nome}</p></div></div></div>
        </>
    );
};

export const ReportsView = ({ transactions, meiInfo, showNotification, categories }) => {
    const [activeTab, setActiveTab] = useState('declaracao');
    const formatCurrency = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear() - 1);
    const [comprovanteState, setComprovanteState] = useState({ show: false, totalRevenue: 0, monthlyData: [], period: { start: '', end: '' } });
    const todayForComprovante = new Date();
    const [period, setPeriod] = useState({ start: new Date(todayForComprovante.getFullYear(), todayForComprovante.getMonth() - 2, 1).toISOString().split('T')[0], end: new Date().toISOString().split('T')[0] });
    const [analysisPeriod, setAnalysisPeriod] = useState({ start: '', end: '' });

    const handleSetAnalysisPeriod = (preset) => {
        const today = new Date();
        let startDate, endDate;
        switch (preset) {
            case 'this_month':
                startDate = new Date(today.getFullYear(), today.getMonth(), 1);
                endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                break;
            case 'last_month':
                startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                endDate = new Date(today.getFullYear(), today.getMonth(), 0);
                break;
            case 'this_year':
                startDate = new Date(today.getFullYear(), 0, 1);
                endDate = new Date(today.getFullYear(), 11, 31);
                break;
            case 'all': default:
                startDate = null; endDate = null; break;
        }
        setAnalysisPeriod({ start: startDate ? startDate.toISOString().split('T')[0] : '', end: endDate ? endDate.toISOString().split('T')[0] : '' });
    };

    const filteredAnalysisTransactions = useMemo(() => {
        if (!analysisPeriod.start && !analysisPeriod.end) return transactions;
        const startDate = analysisPeriod.start ? new Date(analysisPeriod.start + 'T00:00:00') : null;
        const endDate = analysisPeriod.end ? new Date(analysisPeriod.end + 'T23:59:59') : null;
        return transactions.filter(t => { const tDate = new Date(t.data + 'T00:00:00'); return (!startDate || tDate >= startDate) && (!endDate || tDate <= endDate); });
    }, [transactions, analysisPeriod]);
    
    const setPeriodRange = (months) => {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setMonth(endDate.getMonth() - months);
        setPeriod({ start: startDate.toISOString().split('T')[0], end: endDate.toISOString().split('T')[0] });
    };
    
    const handleGenerateComprovante = () => {
        const startDate = new Date(period.start + 'T00:00:00');
        const endDate = new Date(period.end + 'T23:59:59');
        const relevantTransactions = transactions.filter(t => {
            const transactionDate = new Date(t.data + 'T00:00:00');
            return t.tipo === 'receita' && transactionDate >= startDate && transactionDate <= endDate;
        });
        const revenuesByMonth = relevantTransactions.reduce((acc, t) => {
            const transactionDate = new Date(t.data + 'T00:00:00');
            const monthKey = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, '0')}`;
            if (!acc[monthKey]) { acc[monthKey] = 0; }
            acc[monthKey] += t.valor;
            return acc;
        }, {});
        const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
        const fullMonthlyData = [];
        let currentDate = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
        while (currentDate <= endDate) {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
            fullMonthlyData.push({ month: `${monthNames[month]}/${year}`, revenue: revenuesByMonth[monthKey] || 0 });
            currentDate.setMonth(currentDate.getMonth() + 1);
        }
        const totalRevenue = relevantTransactions.reduce((sum, t) => sum + t.valor, 0);
        setComprovanteState({ show: true, totalRevenue, monthlyData: fullMonthlyData, period });
    };

    const availableYears = useMemo(() => {
        const years = new Set(transactions.map(t => new Date(t.data + 'T00:00:00').getFullYear()));
        const currentYear = new Date().getFullYear();
        years.add(currentYear); years.add(currentYear - 1);
        return Array.from(years).sort((a, b) => b - a);
    }, [transactions]);

    const annualData = useMemo(() => {
        const revenue = transactions.filter(t => t.tipo === 'receita' && new Date(t.data + 'T00:00:00').getFullYear() === selectedYear).reduce((sum, t) => sum + t.valor, 0);
        const expenses = transactions.filter(t => t.tipo === 'despesa' && new Date(t.data + 'T00:00:00').getFullYear() === selectedYear).reduce((sum, t) => sum + t.valor, 0);
        return { annualRevenue: revenue, annualExpenses: expenses };
    }, [transactions, selectedYear]);

    const irpfData = useMemo(() => {
        const { annualRevenue, annualExpenses } = annualData;
        const IRPF_EXEMPTION_RATES = { comercio_industria: 0.08, servicos: 0.32 };
        let exemptPortion = 0;
        let commerceRevenue = 0;
        let serviceRevenue = 0;
        const accountingProfit = annualRevenue - annualExpenses;
        if (meiInfo.tipoMEI === 'comercio_servicos') {
            const yearTransactions = transactions.filter(t => new Date(t.data + 'T00:00:00').getFullYear() === selectedYear);
            commerceRevenue = yearTransactions.filter(t => t.tipo === 'receita' && categories.find(c => c.id === t.categoryId)?.name === 'Venda de Produtos').reduce((sum, t) => sum + t.valor, 0);
            serviceRevenue = yearTransactions.filter(t => t.tipo === 'receita' && categories.find(c => c.id === t.categoryId)?.name === 'Prestação de Serviços').reduce((sum, t) => sum + t.valor, 0);
            const otherRevenue = annualRevenue - commerceRevenue - serviceRevenue;
            exemptPortion = (commerceRevenue * IRPF_EXEMPTION_RATES.comercio_industria) + (serviceRevenue * IRPF_EXEMPTION_RATES.servicos) + (otherRevenue * IRPF_EXEMPTION_RATES.servicos);
        } else {
            const rate = IRPF_EXEMPTION_RATES[meiInfo.tipoMEI];
            exemptPortion = rate ? annualRevenue * rate : 0;
        }
        const taxableIncome = Math.max(0, accountingProfit - exemptPortion);
        return { exemptPortion, taxableIncome, commerceRevenue, serviceRevenue };
    }, [annualData, transactions, selectedYear, meiInfo.tipoMEI, categories]);

    const handleCopyValue = (value) => {
        navigator.clipboard.writeText(value.toFixed(2)).then(() => showNotification("Valor copiado!", "success")).catch(() => showNotification("Erro ao copiar.", "error"));
    };
    
    const { totalReceitas, totalDespesas, profitMargin } = useMemo(() => {
        const receitas = filteredAnalysisTransactions.filter(t => t.tipo === 'receita').reduce((sum, t) => sum + t.valor, 0);
        const despesas = filteredAnalysisTransactions.filter(t => t.tipo === 'despesa').reduce((sum, t) => sum + t.valor, 0);
        const margin = receitas > 0 ? ((receitas - despesas) / receitas) * 100 : 0;
        return { totalReceitas: receitas, totalDespesas: despesas, profitMargin: margin };
    }, [filteredAnalysisTransactions]);

    const expenseByCategoryData = useMemo(() => {
        const expenses = filteredAnalysisTransactions.filter(t => t.tipo === 'despesa');
        const totalExpenses = expenses.reduce((sum, t) => sum + t.valor, 0);
        if (totalExpenses === 0) return [];
        const grouped = expenses.reduce((acc, t) => {
            const categoryName = t.categoryName || 'Sem Categoria';
            if (!acc[categoryName]) { acc[categoryName] = 0; }
            acc[categoryName] += t.valor;
            return acc;
        }, {});
        return Object.keys(grouped).map(name => ({ name, value: grouped[name], percent: (grouped[name] / totalExpenses) * 100 })).sort((a,b) => b.value - a.value);
    }, [filteredAnalysisTransactions]);

    const cashFlowData = useMemo(() => {
        const months = [];
        const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
        let today = new Date();
        for (let i = 5; i >= 0; i--) {
            let d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const year = d.getFullYear(); const month = d.getMonth();
            months.push({ name: `${monthNames[month]}/${String(year).slice(2)}`, receita: 0, despesa: 0, key: `${year}-${String(month + 1).padStart(2, '0')}` });
        }
        transactions.forEach(t => {
            const tDate = new Date(t.data + 'T00:00:00');
            const tMonthKey = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
            const monthData = months.find(m => m.key === tMonthKey);
            if(monthData) {
                if(t.tipo === 'receita') monthData.receita += t.valor;
                else monthData.despesa += t.valor;
            }
        });
        return months;
    }, [transactions]);
    
    const renderContent = () => {
        switch(activeTab) {
            case 'comprovante':
                return (
                     <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><h3 className="text-lg font-medium text-gray-900 dark:text-gray-200 mb-4">Gerador de Comprovante de Faturamento</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end"><div><label htmlFor="startDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data de Início</label><input type="date" name="startDate" id="startDate" value={period.start} onChange={(e) => setPeriod(p => ({...p, start: e.target.value}))} className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"/></div><div><label htmlFor="endDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data de Fim</label><input type="date" name="endDate" id="endDate" value={period.end} onChange={(e) => setPeriod(p => ({...p, end: e.target.value}))} className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"/></div></div><div className="flex space-x-2 mt-2"><button onClick={() => setPeriodRange(3)} className="text-xs text-blue-600 hover:underline">Últimos 3 meses</button><button onClick={() => setPeriodRange(6)} className="text-xs text-blue-600 hover:underline">Últimos 6 meses</button><button onClick={() => setPeriodRange(12)} className="text-xs text-blue-600 hover:underline">Últimos 12 meses</button></div><div className="mt-6 text-center"><button onClick={handleGenerateComprovante} className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Gerar Comprovante</button></div></div>
                );
            case 'irpf':
                return (
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><div className="flex justify-between items-center mb-6"><h3 className="text-lg font-medium text-gray-900 dark:text-gray-200">Relatório para IRPF</h3><select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))} className="form-select w-auto dark:bg-gray-700 dark:border-gray-600 dark:text-white">{availableYears.map(year => <option key={year} value={year}>{year}</option>)}</select></div>{meiInfo.tipoMEI === 'comercio_servicos' && (<div className="mb-6 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 p-4"><p className="font-bold dark:text-blue-300">Resumo para MEI Misto</p><div className="text-sm text-blue-800 dark:text-blue-200 mt-2 space-y-1"><p>Faturamento com Comércio: <strong>{formatCurrency(irpfData.commerceRevenue)}</strong></p><p>Faturamento com Serviços: <strong>{formatCurrency(irpfData.serviceRevenue)}</strong></p></div></div>)}<div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg"><p className="text-sm text-gray-500 dark:text-gray-400">Parcela Isenta de Imposto</p><p className="text-3xl font-bold text-gray-800 dark:text-gray-200 my-2">{formatCurrency(irpfData.exemptPortion)}</p><button onClick={() => handleCopyValue(irpfData.exemptPortion)} className="w-full mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm">Copiar Valor</button><p className="text-xs text-gray-500 dark:text-gray-400 mt-3">Preencher na ficha "Rendimentos Isentos e Não Tributáveis", no código "09 - Lucros e dividendos recebidos".</p></div><div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg"><p className="text-sm text-gray-500 dark:text-gray-400">Rendimento Tributável</p><p className="text-3xl font-bold text-gray-800 dark:text-gray-200 my-2">{formatCurrency(irpfData.taxableIncome)}</p><button onClick={() => handleCopyValue(irpfData.taxableIncome)} className="w-full mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm">Copiar Valor</button><p className="text-xs text-gray-500 dark:text-gray-400 mt-3">Preencher na ficha "Rendimentos Tributáveis Recebidos de PJ pelo Titular".</p></div></div><div className="mt-6 text-center text-xs text-gray-400"><p>Cálculo do Rendimento Tributável: (Receita Bruta Anual - Despesas Anuais) - Parcela Isenta. Os valores são uma referência; consulte sempre um contador.</p></div></div>
                );
            case 'analise':
                return (
                    <><div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-6"><div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end"><div><label className="text-xs text-gray-500">Data de Início</label><input type="date" value={analysisPeriod.start} onChange={e => setAnalysisPeriod(p => ({...p, start: e.target.value}))} className="form-input w-full mt-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white"/></div><div><label className="text-xs text-gray-500">Data de Fim</label><input type="date" value={analysisPeriod.end} onChange={e => setAnalysisPeriod(p => ({...p, end: e.target.value}))} className="form-input w-full mt-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white"/></div><div className="col-span-2 flex justify-end flex-wrap gap-2"><button onClick={() => handleSetAnalysisPeriod('this_month')} className="px-3 py-1 text-sm bg-gray-200 dark:bg-gray-600 rounded-md">Este Mês</button><button onClick={() => handleSetAnalysisPeriod('last_month')} className="px-3 py-1 text-sm bg-gray-200 dark:bg-gray-600 rounded-md">Mês Passado</button><button onClick={() => handleSetAnalysisPeriod('this_year')} className="px-3 py-1 text-sm bg-gray-200 dark:bg-gray-600 rounded-md">Este Ano</button><button onClick={() => handleSetAnalysisPeriod('all')} className="px-3 py-1 text-sm bg-gray-200 dark:bg-gray-600 rounded-md">Todo o Período</button></div></div></div><div className="mb-8 bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><h3 className="text-lg font-medium text-gray-900 dark:text-gray-200 mb-2">Análise de Margem de Lucro</h3><div className="flex items-baseline flex-wrap"><p className="text-4xl font-bold text-green-600 mr-4">{profitMargin.toFixed(2)}%</p><p className="text-gray-500 dark:text-gray-400">({formatCurrency(totalReceitas)} de receita - {formatCurrency(totalDespesas)} de despesa)</p></div><p className="text-sm text-gray-400 mt-2">Esta é a porcentagem da receita que restou após subtrair os custos no período selecionado.</p></div><div className="grid grid-cols-1 lg:grid-cols-2 gap-8"><div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><h3 className="text-lg font-medium text-gray-900 dark:text-gray-200 mb-4">Fluxo de Caixa (Tendência - Últimos 6 Meses)</h3><CashFlowBarChart data={cashFlowData} /></div><div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><h3 className="text-lg font-medium text-gray-900 dark:text-gray-200 mb-4">Distribuição de Despesas (no período)</h3><ExpensePieChart data={expenseByCategoryData} /></div></div></>
                );
            case 'declaracao':
            default:
                 return (
                     <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><div className="flex justify-between items-center"><h3 className="text-lg font-medium text-gray-900 dark:text-gray-200">Relatório para Declaração Anual (DASN-SIMEI)</h3><select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))} className="form-select w-auto dark:bg-gray-700 dark:border-gray-600 dark:text-white">{availableYears.map(year => <option key={year} value={year}>{year}</option>)}</select></div><div className="text-center py-6"><p className="text-sm text-gray-500 dark:text-gray-400">Faturamento Bruto Total em {selectedYear}</p><p className="text-5xl font-bold text-gray-800 dark:text-gray-100 my-2">{formatCurrency(annualData.annualRevenue)}</p><button onClick={() => handleCopyValue(annualData.annualRevenue)} className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Copiar Valor</button></div><p className="text-xs text-center text-gray-400 mt-4">Use este valor para preencher o campo "Receita Bruta Total" na sua declaração. <a href="http://www8.receita.fazenda.gov.br/SimplesNacional/Aplicacoes/ATSPO/dasnsimei.app/default.aspx" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline inline-flex items-center">Acessar portal oficial <ExternalLinkIcon /></a>.</p></div>
                );
        }
    }

    return (
        <>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Relatórios</h2>
            <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('declaracao')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'declaracao' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>Declaração Anual</button>
                    <button onClick={() => setActiveTab('irpf')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'irpf' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>IRPF (Pessoal)</button>
                    <button onClick={() => setActiveTab('comprovante')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'comprovante' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>Comprovante de Renda</button>
                    <button onClick={() => setActiveTab('analise')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'analise' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>Análise Financeira</button>
                </nav>
            </div>
            <div>{renderContent()}</div>
            {comprovanteState.show && <ComprovanteModal onClose={() => setComprovanteState({ ...comprovanteState, show: false })} meiInfo={meiInfo} totalRevenue={comprovanteState.totalRevenue} monthlyData={comprovanteState.monthlyData} period={comprovanteState.period} />}
        </>
    )
};