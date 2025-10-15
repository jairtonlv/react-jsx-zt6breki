import React, { useEffect, useRef } from 'react';

export const CashFlowBarChart = ({ data }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (chartRef.current) {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }

            const ctx = chartRef.current.getContext('2d');
            
            chartInstance.current = new Chart(ctx, {
                type: 'bar', // Tipo do gráfico
                data: {
                    labels: data.map(d => d.name), // Nomes dos meses (ex: "Set/25")
                    datasets: [
                        {
                            label: 'Receita',
                            data: data.map(d => d.receita),
                            backgroundColor: '#10B981', // Verde
                        },
                        {
                            label: 'Despesa',
                            data: data.map(d => d.despesa),
                            backgroundColor: '#EF4444', // Vermelho
                        }
                    ]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                        title: {
                            display: true,
                            text: 'Fluxo de Caixa (Tendência - Últimos 6 Meses)'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }
        
        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [data]);

    if (data.length === 0) {
        return <p className="text-gray-500 dark:text-gray-400 text-center py-8">Sem dados para exibir.</p>;
    }

    return <canvas ref={chartRef}></canvas>;
};