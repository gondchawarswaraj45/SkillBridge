import React, { useState } from 'react';
import { Bell, Plus } from 'lucide-react';
import { computeCostVariance } from '@skillbridge/shared';
import { MonitoringLayout, useMonitoringScope } from '@/components/monitoring/MonitoringLayout';
import { AIInsightPanel, BudgetCard, BudgetChart } from '@/components/monitoring/MonitoringWidgets';
import { useMonitoring } from '@/context/MonitoringContext';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const BudgetMonitoringPage: React.FC = () => {
  const { projectId, role, snapshot } = useMonitoringScope();
  const { state, requestExpense, approveExpense, updateAlertConfig } = useMonitoring();
  const { currentUser } = useApp();

  const effId = state.tasks.some((t) => t.projectId === projectId) ? projectId : 1;
  const categories = state.budgetCategories[effId] || state.budgetCategories[1] || [];
  const expenses = state.expenses.filter((e) => e.projectId === effId);

  const [expTitle, setExpTitle] = useState('');
  const [expCat, setExpCat] = useState('Infrastructure');
  const [expAmt, setExpAmt] = useState('2500');

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim()) return;
    requestExpense({
      projectId: effId,
      title: expTitle.trim(),
      category: expCat,
      amount: Number(expAmt) || 1000,
      requestedBy: currentUser.name,
    });
    setExpTitle('');
  };

  return (
    <MonitoringLayout title="Cost & Budget Monitoring">
      <BudgetCard
        originalContract={snapshot.originalContract}
        revisedContract={snapshot.revisedContract}
        fundedAmount={snapshot.fundedAmount}
        releasedAmount={snapshot.releasedAmount}
        pendingAmount={snapshot.pendingAmount}
        unfundedRemaining={snapshot.unfundedRemaining}
        approvedAdditionalCost={snapshot.approvedAdditionalCost}
      />

      {/* Budget Alert Status Banner */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3 border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
        <div className="flex items-center gap-2 text-xs">
          <Bell className="w-4 h-4 text-amber-600" />
          <span>
            <strong>Active Budget Alert Rules:</strong> Utilized {snapshot.budgetUtilizedPercent}% · Thresholds configured for{' '}
            {[
              state.alertConfig.alert50Percent && '50%',
              state.alertConfig.alert75Percent && '75%',
              state.alertConfig.alert90Percent && '90%',
            ]
              .filter(Boolean)
              .join(', ') || 'None'}
          </span>
        </div>
        {role === 'client' && (
          <div className="flex items-center gap-2 text-xs">
            <label className="flex items-center gap-1">
              <input
                type="checkbox"
                checked={state.alertConfig.alert50Percent}
                onChange={(e) => updateAlertConfig({ alert50Percent: e.target.checked })}
              />
              50%
            </label>
            <label className="flex items-center gap-1">
              <input
                type="checkbox"
                checked={state.alertConfig.alert75Percent}
                onChange={(e) => updateAlertConfig({ alert75Percent: e.target.checked })}
              />
              75%
            </label>
            <label className="flex items-center gap-1">
              <input
                type="checkbox"
                checked={state.alertConfig.alert90Percent}
                onChange={(e) => updateAlertConfig({ alert90Percent: e.target.checked })}
              />
              90%
            </label>
          </div>
        )}
      </Card>

      <BudgetChart categories={categories} />

      {/* Planned vs Actual Cost Variance Table */}
      <Card className="p-5 space-y-3 overflow-x-auto">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
          Category Budget Variance (Cost Variance = Planned - Actual)
        </h3>
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <th className="py-2 pr-3">Category</th>
              <th className="py-2 pr-3">Phase</th>
              <th className="py-2 pr-3">Planned (₹)</th>
              <th className="py-2 pr-3">Actual (₹)</th>
              <th className="py-2">Variance (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {categories.map((c) => {
              const variance = computeCostVariance(c.plannedCost, c.actualCost);
              return (
                <tr key={c.id}>
                  <td className="py-2.5 pr-3 font-bold">{c.category}</td>
                  <td className="py-2.5 pr-3 text-slate-500">{c.phase}</td>
                  <td className="py-2.5 pr-3">₹{c.plannedCost.toLocaleString()}</td>
                  <td className="py-2.5 pr-3">₹{c.actualCost.toLocaleString()}</td>
                  <td className={`py-2.5 font-bold ${variance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {variance >= 0 ? `+₹${variance.toLocaleString()} (Under)` : `-₹${Math.abs(variance).toLocaleString()} (Over)`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {/* Additional Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {role !== 'admin' && (
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {role === 'freelancer' ? 'Request Additional Project Expense' : 'Record Approved Expense'}
            </h3>
            <form onSubmit={handleAddExpense} className="space-y-3 text-xs">
              <input
                type="text"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="Expense title (e.g. Cloud GPU or SMS Gateway)"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={expCat} onChange={(e) => setExpCat(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
                <input type="number" value={expAmt} onChange={(e) => setExpAmt(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
              </div>
              <Button type="submit" size="sm" variant="primary">
                <Plus className="w-3.5 h-3.5" /> Submit Expense
              </Button>
            </form>
          </Card>
        )}

        <Card className={`p-5 space-y-3 ${role === 'admin' ? 'lg:col-span-2' : ''}`}>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Additional Expense Ledger</h3>
          <div className="space-y-2 text-xs">
            {expenses.map((ex) => (
              <div key={ex.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between items-center gap-2">
                <div>
                  <p className="font-bold">{ex.title} · ₹{ex.amount.toLocaleString()}</p>
                  <p className="text-slate-500">{ex.category} · By {ex.requestedBy} ({ex.date})</p>
                </div>
                {ex.approved ? (
                  <Badge variant="success" size="sm">Approved</Badge>
                ) : role === 'client' ? (
                  <Button size="sm" variant="outline" onClick={() => approveExpense(ex.id)}>Approve</Button>
                ) : (
                  <Badge variant="warning" size="sm">Pending Client</Badge>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <AIInsightPanel
        title="AI Cost Prediction & Variance Forecast"
        verifiedFacts={[
          `Funded Escrow: ₹${snapshot.fundedAmount.toLocaleString()} | Released: ₹${snapshot.releasedAmount.toLocaleString()} | Cost Performance Index: ${snapshot.evm.cpi}.`,
          `Backend category currently exceeds planned allocation by ₹5,000.`,
        ]}
        predictions={[
          'AI Estimate: Projected final cost trend suggests ₹1,08,000–₹1,11,000 total outlay if backend scope continues expanding.',
          'Policy Guardrail: AI does not approve expenses or alter escrow funds autonomously.',
        ]}
      />
    </MonitoringLayout>
  );
};
