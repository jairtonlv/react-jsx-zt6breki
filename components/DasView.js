import React, { useState } from 'react';

// --- Ícone SVG ---
const ExternalLinkIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="ml-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>;

// --- NOVO Componente Modal para Pagamento do DAS ---
const DasPaymentModal = ({ month, onConfirm, onCancel }) => {
    const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
    const [lateFee, setLateFee] = useState('');

    const handleConfirm = () => {
        onConfirm({
            paymentDate,
            lateFee: parseFloat(lateFee) || 0 // Garante que será um número
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
                <div className="p-6">
                    <h3 className="text-xl font-bold dark:text-gray-200 mb-4">Confirmar Pagamento do DAS - {month}</h3>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="paymentDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data do Pagamento</label>
                            <input
                                type="date"
                                id="paymentDate"
                                value={paymentDate}
                                onChange={(e) => setPaymentDate(e.target.value)}
                                className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                        </div>
                        <div>
                            <label htmlFor="lateFee" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Multa / Juros (Opcional)</label>
                            <input
                                type="number"
                                id="lateFee"
                                step="0.01"
                                value={lateFee}
                                onChange={(e) => setLateFee(e.target.value)}
                                placeholder="Ex: 3.50"
                                className="mt-1 block w-full form-input dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                        </div>
                    </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-end space-x-4 rounded-b-lg">
                    <button onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 dark:text-gray-200 rounded-md">Cancelar</button>
                    <button onClick={handleConfirm} className="px-4 py-2 bg-blue-600 text-white rounded-md">Confirmar Pagamento</button>
                </div>
            </div>
        </div>
    );
};


export const DasView = ({ dasPayments, onUpdateStatus, meiInfo, showNotification }) => {
    const [paymentModalInfo, setPaymentModalInfo] = useState({ isOpen: false, month: null });
    const currentYear = new Date().getFullYear();
    const months = [ "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro" ];

    const handleAction = (month, currentStatus) => {
        if (currentStatus === 'pendente') {
            // Em vez de agir, abre o modal
            setPaymentModalInfo({ isOpen: true, month: month });
        } else {
            // A ação de reverter continua a mesma
            onUpdateStatus(month.toLowerCase(), { status: 'pago' });
        }
    };

    const handleConfirmPayment = (paymentDetails) => {
        onUpdateStatus(paymentModalInfo.month.toLowerCase(), { status: 'pendente', ...paymentDetails });
        setPaymentModalInfo({ isOpen: false, month: null });
    };

    const handleGenerateTicket = () => {
        if (meiInfo && meiInfo.cnpj) {
            const justNumbersCnpj = meiInfo.cnpj.replace(/[^\d]/g, '');
            navigator.clipboard.writeText(justNumbersCnpj)
                .then(() => showNotification("CNPJ copiado para a área de transferência!", "success"))
                .catch(() => showNotification("Não foi possível copiar o CNPJ.", "error"));
        }
        window.open('https://www8.receita.fazenda.gov.br/SimplesNacional/Aplicacoes/ATSPO/pgmei.app/Identificacao', '_blank');
    }

    return (
        <>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Controle de Pagamento DAS - {currentYear}</h2>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                <ul className="space-y-4">
                    {months.map((month) => {
                        const monthKey = month.toLowerCase();
                        const status = dasPayments?.[monthKey]?.status || 'pendente';
                        const isPaid = status === 'pago';

                        return (
                            <li key={month} className="flex items-center justify-between p-4 rounded-md bg-gray-50 dark:bg-gray-700/50">
                                <div className="flex items-center">
                                    <span className="w-24 flex-shrink-0 font-medium text-gray-700 dark:text-gray-300">{month}</span>
                                    <span className={`ml-4 px-2.5 py-1 text-xs font-semibold rounded-full ${isPaid ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'}`}>
                                        {isPaid ? 'Pago' : 'Pendente'}
                                    </span>
                                </div>
                                <div className="flex items-center space-x-3">
                                    {isPaid ? (
                                        <button onClick={() => handleAction(month, status)} className="inline-flex justify-center w-36 px-4 py-1.5 text-sm font-semibold rounded-md transition-colors bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500">Reverter</button>
                                    ) : (
                                        <>
                                            <button onClick={handleGenerateTicket} className="inline-flex items-center justify-center w-36 px-4 py-1.5 text-sm font-semibold rounded-md transition-colors bg-gray-600 text-white hover:bg-gray-700">Gerar Guia<ExternalLinkIcon /></button>
                                            <button onClick={() => handleAction(month, status)} className="inline-flex justify-center w-36 px-4 py-1.5 text-sm font-semibold rounded-md transition-colors bg-blue-600 text-white hover:bg-blue-700">Marcar como Pago</button>
                                        </>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
            {paymentModalInfo.isOpen && (
                <DasPaymentModal
                    month={paymentModalInfo.month}
                    onConfirm={handleConfirmPayment}
                    onCancel={() => setPaymentModalInfo({ isOpen: false, month: null })}
                />
            )}
        </>
    );
};