import React, { useEffect, useRef } from 'react';

export const ExpensePieChart = ({ data }) => {
    const chartRef = useRef(null); // Referência para o elemento <canvas>
    const chartInstance = useRef(null); // Referência para a instância do gráfico

    useEffect(() => {
        if (chartRef.current) {
            // Destrói o gráfico anterior antes de criar um novo, para evitar conflitos
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }

            const ctx = chartRef.current.getContext('2d');
            
            chartInstance.current = new Chart(ctx, {
                type: 'pie', // Tipo do gráfico
                data: {
                    labels: data.map(d => d.name), // Nomes das categorias
                    datasets: [{
                        label: 'Despesas por Categoria',
                        data: data.map(d => d.value), // Valores de cada categoria
                        backgroundColor: [ // Cores para as fatias da pizza
                            '#3B82F6', '#10B981', '#F59E0B', '#EF4444', 
                            '#8B5CF6', '#EC4899', '#6366F1', '#F97316'
                        ],
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                        title: {
                            display: true,
                            text: 'Distribuição de Despesas por Categoria'
                        }
                    }
                }
            });
        }

        // Função de limpeza para destruir o gráfico quando o componente for desmontado
        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [data]); // O gráfico será recriado sempre que os dados mudarem

    if (data.length === 0) {
        return <p className="text-gray-500 dark:text-gray-400 text-center py-8">Nenhuma despesa registrada no período.</p>;
    }

    return <canvas ref={chartRef}></canvas>;
};