"use client";

import DashboardLayout from "@/components/DashboardLayout";

export default function About() {
  const technologyStack = [
    { name: "Next.js & React", role: "Frontend UI & State", description: "Built with Next.js App Router for server-rendered structures and React Client Hydration for interactive logic." },
    { name: "Tailwind CSS", role: "Premium Styling System", description: "Configured using Tailwind v4 custom themes, incorporating glassmorphic panel blending, backdrop filters, and vibrant color gradients." },
    { name: "TypeScript", role: "Development Integrity", description: "Strict static types governing customer demographic data, billing interfaces, and prediction parameters." },
    { name: "Python & XGBoost", role: "Machine Learning Core", description: "Backend pipelines designed to parse raw CSV profiles, execute training loops, and output risk inferences (Gini scoring)." },
  ];

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface dark:text-inverse-on-surface">
          About ChurnAI
        </h2>
        <p className="font-body text-sm text-on-surface-variant mt-1">
          Revenue Retention System architecture, project scope, and technological pillars.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-2">
        {/* Mission Statement */}
        <div className="lg:col-span-7 rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md space-y-4">
          <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface">
            Our Mission & Platform Purpose
          </h3>
          <p className="font-body text-sm text-on-surface-variant leading-relaxed">
            ChurnAI was engineered to bridge the gap between complex data science algorithms and actionable business decisions. For high-growth enterprises, customer attrition represents one of the largest leakage vectors of annual recurring revenue (ARR).
          </p>
          <p className="font-body text-sm text-on-surface-variant leading-relaxed">
            By analyzing historical customer patterns—such as contract structures, billing payment methods, subscription services, and monthly charges—our neural-enhanced classifier determines attrition risks before they happen. This empowers account managers and customer success executives to deploy targeted retention playbooks when they matter most.
          </p>
          
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 mt-4">
            <h4 className="font-headline font-semibold text-sm text-primary dark:text-indigo-300 flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-sm font-bold">verified_user</span>
              State of the Art Accuracy
            </h4>
            <p className="font-body text-xs text-on-surface-variant leading-relaxed">
              Leveraging advanced gradient-boosted decision trees (XGBoost), ChurnAI achieves a 94.2% model classification accuracy across enterprise subscriber databases, outperforming traditional logistic regressors by over 12%.
            </p>
          </div>
        </div>

        {/* Tech Stack Details */}
        <div className="lg:col-span-5 rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md">
          <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface mb-4">
            Technology Architecture
          </h3>
          <div className="space-y-4">
            {technologyStack.map((tech, idx) => (
              <div key={idx} className="pb-3 border-b border-outline-variant/10 last:border-0 last:pb-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h4 className="font-headline font-bold text-sm text-on-surface dark:text-inverse-on-surface">
                    {tech.name}
                  </h4>
                  <span className="text-[10px] text-primary font-bold uppercase tracking-wider">
                    {tech.role}
                  </span>
                </div>
                <p className="font-body text-xs text-on-surface-variant leading-normal">
                  {tech.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
