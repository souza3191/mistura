import React, { useState, useEffect } from 'react';
import { IconCalculator, IconCurrencyDollar, IconChartBar, IconCheck } from '../components/Icon';
import { FinancialData } from '../types';

const CalculatorView: React.FC = () => {
    // Estado inicial com valores padrão
    const [data, setData] = useState<FinancialData>({
        rent: 1500,
        internetAndPhone: 150,
        softwareSubscriptions: 200,
        accounting: 300,
        education: 200,
        desiredIncome: 10000,
        sessionsPerWeek: 20,
        weeksPerMonth: 4,
        marketingBudget: 1000,
        taxRate: 6, // 6%
        transactionFee: 0,
    });

    const [results, setResults] = useState({
        totalFixedCosts: 0,
        grossRevenueNeeded: 0,
        pricePerSession: 0,
        totalExpenses: 0
    });

    useEffect(() => {
        calculate();
    }, [data]);

    const calculate = () => {
        // 1. Custos Fixos Totais
        const fixedCosts =
            data.rent +
            data.internetAndPhone +
            data.softwareSubscriptions +
            data.accounting +
            data.education;

        // 2. Custo de Marketing (considerado fixo/mensal neste modelo simplificado)
        const totalMonthlyExpensesBeforeTax = fixedCosts + data.marketingBudget;

        // 3. Faturamento Bruto Necessário
        // Fórmula: (Renda Liquida Desejada + Despesas) / (1 - (Taxas/100))
        const totalTaxRate = (data.taxRate + data.transactionFee) / 100;

        // Evitar divisão por zero ou negativo
        const divider = 1 - totalTaxRate;
        const safeDivider = divider <= 0 ? 0.01 : divider;

        const grossRevenue = (data.desiredIncome + totalMonthlyExpensesBeforeTax) / safeDivider;

        // 4. Volume de Sessões Mensais
        const totalSessions = data.sessionsPerWeek * data.weeksPerMonth;

        // 5. Preço por Sessão
        const price = totalSessions > 0 ? grossRevenue / totalSessions : 0;

        setResults({
            totalFixedCosts: fixedCosts,
            totalExpenses: totalMonthlyExpensesBeforeTax + (grossRevenue * totalTaxRate), // Inclui impostos estimados
            grossRevenueNeeded: grossRevenue,
            pricePerSession: price
        });
    };

    const handleChange = (field: keyof FinancialData, value: number) => {
        setData(prev => ({
            ...prev,
            [field]: isNaN(value) ? 0 : value
        }));
    };

    const InputField = ({ label, field, prefix = "R$" }: { label: string, field: keyof FinancialData, prefix?: string }) => (
        <div className="mb-4">
            <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
            <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">{prefix}</span>
                <input
                    type="number"
                    value={data[field]}
                    onChange={(e) => handleChange(field, parseFloat(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
                />
            </div>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto animate-fade-in">
            <header className="text-center mb-10">
                <h1 className="text-4xl font-bold text-slate-100 mb-2">Calculadora de Precificação</h1>
                <p className="text-slate-400 text-lg">Descubra quanto cobrar por sessão para atingir suas metas financeiras.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Coluna 1: Custos */}
                <div className="bg-[#162233] p-6 rounded-2xl border border-slate-700 shadow-xl">
                    <div className="flex items-center gap-3 mb-6 border-b border-slate-700 pb-4">
                        <div className="p-2 bg-red-500/20 rounded-lg text-red-400"><IconChartBar className="w-6 h-6" /></div>
                        <h2 className="text-xl font-bold text-slate-200">Custos & Despesas</h2>
                    </div>

                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Custos Fixos Mensais</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                        <InputField label="Aluguel / Condomínio" field="rent" />
                        <InputField label="Internet / Telefone" field="internetAndPhone" />
                        <InputField label="Softwares / Apps" field="softwareSubscriptions" />
                        <InputField label="Contabilidade" field="accounting" />
                        <InputField label="Cursos / Supervisão" field="education" />
                    </div>

                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 mt-2">Investimento & Impostos</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                        <InputField label="Verba de Marketing" field="marketingBudget" />
                        <InputField label="Imposto Médio (%)" field="taxRate" prefix="%" />
                        <InputField label="Taxa Cartão/Plataforma (%)" field="transactionFee" prefix="%" />
                    </div>
                </div>

                {/* Coluna 2: Metas */}
                <div className="bg-[#162233] p-6 rounded-2xl border border-slate-700 shadow-xl">
                    <div className="flex items-center gap-3 mb-6 border-b border-slate-700 pb-4">
                        <div className="p-2 bg-green-500/20 rounded-lg text-green-400"><IconCurrencyDollar className="w-6 h-6" /></div>
                        <h2 className="text-xl font-bold text-slate-200">Metas Financeiras</h2>
                    </div>

                    <div className="space-y-6">
                        <InputField label="Quanto você quer tirar 'limpo' por mês?" field="desiredIncome" />

                        <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                            <h3 className="text-sm font-bold text-slate-400 mb-4">Capacidade de Atendimento</h3>
                            <InputField label="Sessões por Semana" field="sessionsPerWeek" prefix="" />
                            <InputField label="Semanas de Trabalho/Mês" field="weeksPerMonth" prefix="" />
                            <p className="text-right text-xs text-slate-500 mt-2">
                                Total: <span className="text-slate-300 font-bold">{data.sessionsPerWeek * data.weeksPerMonth}</span> sessões/mês
                            </p>
                        </div>
                    </div>
                </div>

                {/* Coluna 3: Resultado */}
                <div className="lg:col-span-3 xl:col-span-1 bg-gradient-to-b from-slate-800 to-[#162233] p-8 rounded-2xl border border-slate-700 shadow-2xl flex flex-col justify-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                        <IconCalculator className="w-64 h-64 text-white" />
                    </div>

                    <h2 className="text-2xl font-bold text-slate-200 mb-8 relative z-10">Valor Sugerido</h2>

                    <div className="mb-8 relative z-10">
                        <p className="text-slate-400 text-sm font-medium uppercase tracking-wide mb-1">Preço Mínimo por Sessão</p>
                        <div className="text-5xl sm:text-6xl font-bold text-emerald-400 tracking-tight">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(results.pricePerSession)}
                        </div>
                    </div>

                    <div className="space-y-4 relative z-10 border-t border-slate-700 pt-6">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-400">Faturamento Bruto Necessário:</span>
                            <span className="text-slate-200 font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(results.grossRevenueNeeded)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-400">Custo Fixo Total:</span>
                            <span className="text-red-300 font-bold">-{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(results.totalFixedCosts)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-400">Impostos e Taxas (Est.):</span>
                            <span className="text-red-300 font-bold">
                                -{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(results.grossRevenueNeeded - results.totalExpenses - data.desiredIncome + results.totalFixedCosts)}
                            </span>
                        </div>
                        <div className="flex justify-between items-center text-base pt-2 border-t border-slate-700/50">
                            <span className="text-green-400 font-bold">Lucro Líquido (Sua Meta):</span>
                            <span className="text-green-400 font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(data.desiredIncome)}</span>
                        </div>
                    </div>

                    <button className="mt-8 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 relative z-10">
                        <IconCheck className="w-5 h-5" />
                        Salvar Planejamento
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CalculatorView;