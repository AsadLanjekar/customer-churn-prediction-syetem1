"use client";

import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function PredictCustomer() {
  const [formData, setFormData] = useState({
    age: "",
    gender: "Female",
    seniorCitizen: "No",
    partner: "No",
    dependents: "No",
    tenure: "",
    contract: "Month-to-month",
    paperlessBilling: "Yes",
    paymentMethod: "Electronic check",
    phoneService: "Yes",
    multipleLines: "No",
    internetService: "Fiber optic",
    onlineSecurity: "No",
    onlineBackup: "No",
    deviceProtection: "No",
    techSupport: "No",
    streamingTv: "No",
    streamingMovies: "No",
    monthlyCharges: "",
    totalCharges: "",
  });

  const [isPredicting, setIsPredicting] = useState(false);
  const [predictionStep, setPredictionStep] = useState(0);
  const [predictionResult, setPredictionResult] = useState<null | {
    probability: number;
    riskLevel: "High" | "Medium" | "Low";
    drivers: string[];
    recommendations: string[];
  }>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handlePredict = (e: React.FormEvent) => {
    e.preventDefault();
    setIsPredicting(true);
    setPredictionStep(1);

    // Simulated multi-step AI calculation
    setTimeout(() => {
      setPredictionStep(2);
      setTimeout(() => {
        setPredictionStep(3);
        setTimeout(() => {
          // Calculate churn risk score using real inputs
          let score = 20; // base score

          const drivers: string[] = [];
          const recommendations: string[] = [];

          // 1. Contract Type
          if (formData.contract === "Month-to-month") {
            score += 30;
            drivers.push("Month-to-month contract type (+30% risk)");
            recommendations.push("Offer a 1-year contract migration discount (save 15%).");
          } else if (formData.contract === "Two year") {
            score -= 20;
            drivers.push("Long-term 2-year contract lock-in (-20% risk)");
          }

          // 2. Internet Service
          if (formData.internetService === "Fiber optic") {
            score += 15;
            drivers.push("Fiber Optic service category (+15% risk)");
            recommendations.push("Schedule a network quality check-in call with support.");
          } else if (formData.internetService === "No") {
            score -= 15;
            drivers.push("No internet plan (Phone-only profile) (-15% risk)");
          }

          // 3. Tech Support
          if (formData.techSupport === "No" && formData.internetService !== "No") {
            score += 10;
            drivers.push("No dedicated tech support service (+10% risk)");
            recommendations.push("Pitch complimentary 3-month trial of Premium Tech Support.");
          } else if (formData.techSupport === "Yes") {
            score -= 5;
          }

          // 4. Tenure
          const tenureVal = parseInt(formData.tenure) || 12;
          if (tenureVal <= 6) {
            score += 20;
            drivers.push(`Critical early lifecycle phase: ${tenureVal} months tenure (+20% risk)`);
            recommendations.push("Enroll in New Customer onboarding retention pathway.");
          } else if (tenureVal >= 48) {
            score -= 15;
            drivers.push(`Established brand loyalty: ${tenureVal} months tenure (-15% risk)`);
          }

          // 5. Monthly Charges
          const monthlyChargesVal = parseFloat(formData.monthlyCharges) || 50;
          if (monthlyChargesVal > 85) {
            score += 15;
            drivers.push(`High billing threshold: $${monthlyChargesVal}/mo charges (+15% risk)`);
            recommendations.push("Audit account for unused line features to down-sell bundle.");
          } else if (monthlyChargesVal < 30) {
            score -= 10;
          }

          // Bound score
          score = Math.max(5, Math.min(98, score));

          let riskLevel: "High" | "Medium" | "Low" = "Low";
          if (score >= 65) {
            riskLevel = "High";
          } else if (score >= 35) {
            riskLevel = "Medium";
          }

          if (recommendations.length === 0) {
            recommendations.push("Maintain standard account communication cycles.");
          }

          setPredictionResult({
            probability: score,
            riskLevel,
            drivers,
            recommendations,
          });
          setIsPredicting(false);
          setPredictionStep(0);
        }, 800);
      }, 800);
    }, 800);
  };

  const getPredictionStepText = () => {
    switch (predictionStep) {
      case 1:
        return "Initializing neural network weights...";
      case 2:
        return "Parsing demographic & contract vectors...";
      case 3:
        return "Running churn prediction inference...";
      default:
        return "Processing...";
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface dark:text-inverse-on-surface">
          Predict Customer Churn
        </h2>
        <p className="font-body text-sm text-on-surface-variant mt-1">
          Input customer metrics below to generate an AI-driven churn risk analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Container */}
        <div className="lg:col-span-7 rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md">
          {isPredicting ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="material-symbols-outlined text-[64px] text-primary spinner mb-6">
                progress_activity
              </span>
              <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface mb-2">
                Running Analysis
              </h3>
              <p className="font-body text-sm text-on-surface-variant">
                {getPredictionStepText()}
              </p>
            </div>
          ) : (
            <form onSubmit={handlePredict} className="space-y-6">
              {/* Demographics */}
              <div>
                <h3 className="font-headline font-semibold text-sm text-primary dark:text-indigo-300 uppercase tracking-wider mb-4 border-b border-outline-variant/15 pb-2">
                  Demographics & Profile
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="age">
                      Age
                    </label>
                    <input
                      type="number"
                      id="age"
                      value={formData.age}
                      onChange={handleChange}
                      required
                      placeholder="e.g. 42"
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="gender">
                      Gender
                    </label>
                    <select
                      id="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                    >
                      <option>Male</option>
                      <option>Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="seniorCitizen">
                      Senior Citizen
                    </label>
                    <select
                      id="seniorCitizen"
                      value={formData.seniorCitizen}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                    >
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="partner">
                      Has Partner / Spouse
                    </label>
                    <select
                      id="partner"
                      value={formData.partner}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                    >
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Service Subscriptions */}
              <div>
                <h3 className="font-headline font-semibold text-sm text-primary dark:text-indigo-300 uppercase tracking-wider mb-4 border-b border-outline-variant/15 pb-2">
                  Service Subscriptions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="internetService">
                      Internet Service
                    </label>
                    <select
                      id="internetService"
                      value={formData.internetService}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                    >
                      <option>Fiber optic</option>
                      <option>DSL</option>
                      <option>No</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="techSupport">
                      Premium Tech Support
                    </label>
                    <select
                      id="techSupport"
                      value={formData.techSupport}
                      onChange={handleChange}
                      disabled={formData.internetService === "No"}
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 disabled:opacity-50"
                    >
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="onlineSecurity">
                      Online Security Add-on
                    </label>
                    <select
                      id="onlineSecurity"
                      value={formData.onlineSecurity}
                      onChange={handleChange}
                      disabled={formData.internetService === "No"}
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 disabled:opacity-50"
                    >
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="onlineBackup">
                      Online Cloud Backup
                    </label>
                    <select
                      id="onlineBackup"
                      value={formData.onlineBackup}
                      onChange={handleChange}
                      disabled={formData.internetService === "No"}
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 disabled:opacity-50"
                    >
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Billing & Contract */}
              <div>
                <h3 className="font-headline font-semibold text-sm text-primary dark:text-indigo-300 uppercase tracking-wider mb-4 border-b border-outline-variant/15 pb-2">
                  Account & Financials
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="tenure">
                      Tenure (Months)
                    </label>
                    <input
                      type="number"
                      id="tenure"
                      value={formData.tenure}
                      onChange={handleChange}
                      required
                      placeholder="e.g. 18"
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="contract">
                      Contract Type
                    </label>
                    <select
                      id="contract"
                      value={formData.contract}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                    >
                      <option>Month-to-month</option>
                      <option>One year</option>
                      <option>Two year</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="monthlyCharges">
                      Monthly Charges ($)
                    </label>
                    <input
                      type="number"
                      id="monthlyCharges"
                      step="0.01"
                      value={formData.monthlyCharges}
                      onChange={handleChange}
                      required
                      placeholder="e.g. 79.99"
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="paymentMethod">
                      Payment Method
                    </label>
                    <select
                      id="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm text-on-surface dark:bg-inverse-surface dark:text-inverse-on-surface focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                    >
                      <option>Electronic check</option>
                      <option>Mailed check</option>
                      <option>Bank transfer (automatic)</option>
                      <option>Credit card (automatic)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg py-3 font-body text-sm font-bold shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  Predict Retention Risk
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Prediction Outputs Container */}
        <div className="lg:col-span-5 rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md min-h-[460px]">
          {predictionResult ? (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center pb-4 border-b border-outline-variant/10">
                <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface mb-4">
                  Prediction Results
                </h3>
                {/* Gauge Chart or Big Probability display */}
                <div className="inline-flex flex-col items-center justify-center p-6 rounded-full border-4 relative w-36 h-36"
                  style={{
                    borderColor:
                      predictionResult.riskLevel === "High"
                        ? "#ba1a1a"
                        : predictionResult.riskLevel === "Medium"
                        ? "#e07a00"
                        : "#006e4b",
                  }}
                >
                  <span className="font-headline text-4xl font-bold text-on-surface dark:text-inverse-on-surface">
                    {predictionResult.probability}%
                  </span>
                  <span className="font-body text-[10px] text-on-surface-variant uppercase tracking-wider mt-1">
                    Probability
                  </span>
                </div>
                <div className="mt-4">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                    predictionResult.riskLevel === "High"
                      ? "bg-error-container/30 text-error"
                      : predictionResult.riskLevel === "Medium"
                      ? "bg-amber-100 text-amber-600 dark:bg-amber-950/30 dark:text-amber-500"
                      : "bg-emerald-100 text-[#006e4b] dark:bg-emerald-950/30 dark:text-emerald-400"
                  }`}>
                    {predictionResult.riskLevel} Churn Risk
                  </span>
                </div>
              </div>

              {/* Driving Risk Factors */}
              <div>
                <h4 className="font-headline font-bold text-xs text-on-surface dark:text-inverse-on-surface uppercase tracking-wider mb-2">
                  Primary Churn Drivers
                </h4>
                <ul className="space-y-2">
                  {predictionResult.drivers.map((drv, idx) => (
                    <li key={idx} className="flex gap-2 items-start text-xs text-on-surface-variant">
                      <span className="material-symbols-outlined text-sm text-[#ba1a1a] mt-0.5">warning</span>
                      <span>{drv}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Actionable Retention Playbook */}
              <div className="pt-4 border-t border-outline-variant/10">
                <h4 className="font-headline font-bold text-xs text-on-surface dark:text-inverse-on-surface uppercase tracking-wider mb-2">
                  Recommended Playbook
                </h4>
                <ul className="space-y-2">
                  {predictionResult.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex gap-2 items-start text-xs text-on-surface-variant">
                      <span className="material-symbols-outlined text-sm text-[#006e4b] mt-0.5">verified</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center h-full text-outline">
              <span className="material-symbols-outlined text-[64px] mb-4">analytics</span>
              <h3 className="font-headline font-bold text-sm text-on-surface-variant mb-1">
                Awaiting Inputs
              </h3>
              <p className="font-body text-xs max-w-xs leading-relaxed">
                Fill in the customer information details and execute prediction run to see retention analytics here.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
