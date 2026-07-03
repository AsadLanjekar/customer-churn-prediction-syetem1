"use client";

import DashboardLayout from "@/components/DashboardLayout";

export default function ModelInformation() {
  const metrics = [
    { title: "Precision", value: "92.4%", description: "Percentage of flagged risks that were correct.", icon: "done_outline" },
    { title: "Recall", value: "89.1%", description: "Percentage of total churn cases successfully flagged.", icon: "checklist" },
    { title: "F1-Score", value: "90.7%", description: "Harmonic mean of precision and recall vectors.", icon: "bar_chart_gantt" },
    { title: "ROC-AUC", value: "0.942", description: "Classifier discriminative capability index.", icon: "area_chart" },
  ];

  const features = [
    { name: "Contract Type", weight: 92, category: "Account Details" },
    { name: "Tenure (Months)", weight: 85, category: "Profile Details" },
    { name: "Monthly Charges ($)", weight: 79, category: "Financials" },
    { name: "Internet Service (Fiber Optic)", weight: 68, category: "Subscriptions" },
    { name: "Tech Support Subscription", weight: 54, category: "Subscriptions" },
    { name: "Payment Method (Electronic Check)", weight: 38, category: "Account Details" },
    { name: "Online Security Subscription", weight: 31, category: "Subscriptions" },
  ];

  const matrix = {
    tp: 891,
    fp: 732,
    fn: 109,
    tn: 7108,
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface dark:text-inverse-on-surface">
          Model Information & Performance
        </h2>
        <p className="font-body text-sm text-on-surface-variant mt-1">
          Detailed metrics, feature weight importances, and validation parameters of the ChurnAI classifier.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {metrics.map((m, idx) => (
          <div key={idx} className="rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-5 dark:bg-inverse-surface/10 backdrop-blur-md">
            <div className="flex justify-between items-center mb-3">
              <span className="font-body text-xs font-semibold text-on-surface-variant uppercase tracking-wider">{m.title}</span>
              <span className="material-symbols-outlined text-primary text-lg">{m.icon}</span>
            </div>
            <h3 className="font-headline text-2xl font-bold text-on-surface dark:text-inverse-on-surface mb-1">{m.value}</h3>
            <p className="font-body text-[11px] text-on-surface-variant leading-normal">{m.description}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-2">
        {/* Confusion Matrix */}
        <div className="lg:col-span-5 rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md">
          <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface mb-2">
            Confusion Matrix
          </h3>
          <p className="font-body text-xs text-on-surface-variant mb-6">
            Classification validation matrix generated on test dataset validation splits.
          </p>

          <div className="grid grid-cols-2 gap-3 max-w-[320px] mx-auto text-center font-body my-4">
            {/* Row 1: True Negative & False Positive */}
            <div className="bg-[#006e4b]/10 border border-[#006e4b]/30 p-4 rounded-xl">
              <span className="text-[10px] text-[#006e4b] uppercase font-bold tracking-wider block mb-1">True Negative</span>
              <span className="text-2xl font-headline font-bold text-on-surface dark:text-inverse-on-surface">{matrix.tn}</span>
              <span className="text-[9px] text-on-surface-variant block mt-1">Correctly Kept</span>
            </div>
            <div className="bg-error-container/20 border border-error/30 p-4 rounded-xl">
              <span className="text-[10px] text-error uppercase font-bold tracking-wider block mb-1">False Positive</span>
              <span className="text-2xl font-headline font-bold text-on-surface dark:text-inverse-on-surface">{matrix.fp}</span>
              <span className="text-[9px] text-on-surface-variant block mt-1">False Alarm</span>
            </div>

            {/* Row 2: False Negative & True Positive */}
            <div className="bg-error-container/20 border border-error/30 p-4 rounded-xl">
              <span className="text-[10px] text-error uppercase font-bold tracking-wider block mb-1">False Negative</span>
              <span className="text-2xl font-headline font-bold text-on-surface dark:text-inverse-on-surface">{matrix.fn}</span>
              <span className="text-[9px] text-on-surface-variant block mt-1">Missed Churn</span>
            </div>
            <div className="bg-[#006e4b]/10 border border-[#006e4b]/30 p-4 rounded-xl">
              <span className="text-[10px] text-[#006e4b] uppercase font-bold tracking-wider block mb-1">True Positive</span>
              <span className="text-2xl font-headline font-bold text-on-surface dark:text-inverse-on-surface">{matrix.tp}</span>
              <span className="text-[9px] text-on-surface-variant block mt-1">Correctly Flagged</span>
            </div>
          </div>

          <div className="mt-6 text-xs text-on-surface-variant space-y-1.5 border-t border-outline-variant/10 pt-4">
            <p>• **Validation Size:** 8,840 customers (20% holdout split)</p>
            <p>• **Total Churners:** 1,000 cases | **Total Retained:** 7,840 cases</p>
          </div>
        </div>

        {/* Feature Importance weights */}
        <div className="lg:col-span-7 rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md">
          <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface mb-2">
            Relative Feature Weight Importances
          </h3>
          <p className="font-body text-xs text-on-surface-variant mb-6">
            Gini importance score representing feature split weights inside XGBoost ensemble.
          </p>

          <div className="space-y-4">
            {features.map((f, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-on-surface dark:text-inverse-on-surface">{f.name}</span>
                  <span className="text-[10px] text-outline-variant uppercase font-bold tracking-wider">{f.category}</span>
                </div>
                <div className="flex items-center gap-3">
                  {/* Progress Bar */}
                  <div className="flex-1 h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all"
                      style={{ width: `${f.weight}%` }}
                    />
                  </div>
                  <span className="font-headline font-bold text-xs text-on-surface dark:text-inverse-on-surface min-w-[28px] text-right">
                    {f.weight}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
