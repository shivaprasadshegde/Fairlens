import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, 
  BarChart3, 
  Code2, 
  FileText, 
  Upload, 
  Play, 
  Wand2, 
  Download, 
  CheckCircle2, 
  AlertCircle,
  Info,
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

// --- Simulated Logic Helpers ---

const getStatus = (score) => {
  if (score > 0.7) return { label: 'High Bias', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' };
  if (score >= 0.4) return { label: 'Medium Bias', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' };
  return { label: 'Low Bias / Fair', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' };
};

const INITIAL_DATA = {
  score: null,
  status: null,
  mitigated: false,
  history: [],
  isLoading: false,
  datasetName: null
};

// --- Components ---

const LoadingOverlay = ({ message = "Analyzing Dataset..." }) => (
  <div className="flex flex-col items-center justify-center p-12 space-y-4">
    <div className="relative">
      <div className="w-16 h-16 border-4 border-slate-200 border-t-blue-900 rounded-full animate-spin"></div>
      <Shield className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-900 w-6 h-6" />
    </div>
    <p className="text-slate-600 font-medium animate-pulse text-center">{message}</p>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('audit');
  const [appData, setAppData] = useState(INITIAL_DATA);
  const [apiResponse, setApiResponse] = useState(null);
  const [isApiLoading, setIsApiLoading] = useState(false);

  // --- Handlers ---

  const handleUpload = () => {
    setAppData(prev => ({ ...prev, isLoading: true, datasetName: "financial_lending_v2.csv" }));
    setTimeout(() => {
      setAppData(prev => ({ ...prev, isLoading: false }));
    }, 1500);
  };

  const runAnalysis = () => {
    setAppData(prev => ({ ...prev, isLoading: true }));
    setTimeout(() => {
      const newScore = (Math.random() * 0.6 + 0.3).toFixed(2); // Random score between 0.3 and 0.9
      setAppData(prev => ({
        ...prev,
        score: parseFloat(newScore),
        status: getStatus(parseFloat(newScore)),
        isLoading: false,
        mitigated: false
      }));
    }, 2000);
  };

  const applyMitigation = () => {
    setAppData(prev => ({ ...prev, isLoading: true }));
    setTimeout(() => {
      const oldScore = appData.score;
      const improvedScore = (oldScore * 0.35).toFixed(2); // Significantly lower bias
      setAppData(prev => ({
        ...prev,
        history: [...prev.history, { before: oldScore, after: improvedScore, timestamp: new Date().toLocaleTimeString() }],
        score: parseFloat(improvedScore),
        status: getStatus(parseFloat(improvedScore)),
        isLoading: false,
        mitigated: true
      }));
    }, 1800);
  };

  const sendApiRequest = () => {
    setIsApiLoading(true);
    setTimeout(() => {
      setApiResponse({
        bias_score: 0.72,
        status: "Medium",
        message: "Bias detected in gender attribute",
        timestamp: new Date().toISOString(),
        protected_groups: ["Gender", "Age"],
        recommendation: "Apply re-weighing algorithm to training set."
      });
      setIsApiLoading(false);
    }, 1200);
  };

  const downloadReport = () => {
    const reportData = {
      platform: "FairLens AI",
      report_date: new Date().toISOString(),
      analysis: {
        score: appData.score,
        status: appData.status?.label,
        compliance: appData.score < 0.4 ? "High" : "Action Required"
      },
      recommendations: [
        "Audit feature importance for sensitive attributes",
        "Implement disparity testing on 'Gender'",
        "Review sampling methodology"
      ]
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FairLens_Report_${Date.now()}.json`;
    a.click();
  };

  // --- Views ---

  const AuditView = () => (
    <div className="space-y-6 pb-24 md:pb-32">
      <header className="mb-8">
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-slate-900">Bias Audit</h1>
        <p className="text-slate-500 md:text-lg">Scan your datasets for discriminatory patterns.</p>
      </header>

      {appData.isLoading ? (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 md:p-16">
          <LoadingOverlay message={appData.score ? "Applying Fairness Constraints..." : "Analyzing Statistical Parity..."} />
        </div>
      ) : (
        <>
          {!appData.datasetName ? (
            <div className="bg-white rounded-3xl shadow-sm border-2 border-dashed border-slate-200 p-12 md:p-24 text-center space-y-6">
              <div className="w-16 h-16 md:w-24 md:h-24 bg-blue-50 text-blue-900 rounded-full flex items-center justify-center mx-auto transition-transform hover:scale-105">
                <Upload size={28} className="md:w-10 md:h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg md:text-xl font-semibold text-slate-900">Upload Dataset</h3>
                <p className="text-sm md:text-base text-slate-500">CSV, JSON, or Parquet files supported</p>
              </div>
              <button 
                onClick={handleUpload}
                className="bg-blue-900 text-white px-8 py-3 rounded-full font-medium hover:bg-blue-800 transition-all active:scale-95 shadow-lg shadow-blue-100"
              >
                Use Sample Data
              </button>
            </div>
          ) : (
            <div className="space-y-4 md:space-y-6">
              {/* Dataset Info Card */}
              <div className="bg-white rounded-2xl p-4 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-100 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-50 rounded-xl text-blue-900">
                    <FileText size={24} />
                  </div>
                  <div>
                    <p className="text-sm md:text-base font-bold text-slate-900">{appData.datasetName}</p>
                    <p className="text-xs md:text-sm text-slate-500">1,248 rows • 14 critical features</p>
                  </div>
                </div>
                {!appData.score && (
                  <button 
                    onClick={runAnalysis}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-900 text-white px-6 py-2.5 rounded-xl text-sm md:text-base font-semibold hover:bg-blue-800 transition-colors"
                  >
                    <Play size={18} fill="currentColor" /> Analyze Now
                  </button>
                )}
              </div>

              {/* Results View */}
              {appData.score && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className={`lg:col-span-2 p-6 md:p-8 rounded-3xl border ${appData.status.bg} ${appData.status.border} flex flex-col justify-between`}>
                    <div>
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <p className="text-slate-600 text-xs md:text-sm font-bold mb-1 uppercase tracking-widest">Global Bias Score</p>
                          <h2 className={`text-5xl md:text-6xl font-black ${appData.status.color}`}>{appData.score}</h2>
                        </div>
                        <div className={`px-4 py-1.5 rounded-full text-xs md:text-sm font-bold uppercase ${appData.status.bg} ${appData.status.color} border border-current`}>
                          {appData.status.label}
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-start gap-3 text-slate-700">
                          <AlertCircle size={20} className={`${appData.status.color} shrink-0 mt-0.5`} />
                          <span className="text-sm md:text-base leading-relaxed">Significant disparity detected within the <span className="font-bold underline decoration-red-200 underline-offset-4">Gender</span> and <span className="font-bold underline decoration-red-200 underline-offset-4">Zip Code</span> attributes.</span>
                        </div>
                        <div className="flex items-start gap-3 text-slate-700">
                          <Info size={20} className="text-blue-600 shrink-0 mt-0.5" />
                          <span className="text-sm md:text-base leading-relaxed">The <span className="font-medium">Equality of Opportunity</span> metric is currently below the acceptable threshold (diff { (appData.score * 0.15).toFixed(2) }).</span>
                        </div>
                      </div>
                    </div>

                    {!appData.mitigated && (
                      <button 
                        onClick={applyMitigation}
                        className="mt-8 w-full flex items-center justify-center gap-3 bg-indigo-600 text-white p-4 md:p-5 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all text-sm md:text-base"
                      >
                        <Wand2 size={20} />
                        Apply Auto-Mitigation Engine
                      </button>
                    )}
                  </div>

                  <div className="lg:col-span-1 space-y-4 md:space-y-6">
                    {appData.mitigated ? (
                      <div className="bg-emerald-600 text-white p-6 md:p-8 rounded-3xl h-full flex flex-col justify-center items-center text-center space-y-4 shadow-xl shadow-emerald-100">
                        <div className="bg-white/20 p-4 rounded-full">
                          <CheckCircle2 size={40} />
                        </div>
                        <div>
                          <h4 className="text-xl font-bold">Mitigation Verified</h4>
                          <p className="text-emerald-100 text-sm md:text-base mt-2">Bias reduced by {((1 - appData.score / 0.7) * 100).toFixed(0)}% across all protected groups.</p>
                        </div>
                        <BarChart3 size={32} className="opacity-30" />
                      </div>
                    ) : (
                      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-full flex flex-col justify-center items-center text-center space-y-3">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                          <Shield size={32} />
                        </div>
                        <h4 className="font-bold text-slate-400">Ready for Mitigation</h4>
                        <p className="text-xs text-slate-400">Actionable insights generated for 3 features.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );

  const CompareView = () => {
    const chartData = {
      labels: ['Pre-Analysis', 'Post-Mitigation'],
      datasets: [
        {
          label: 'Bias Intensity',
          data: appData.history.length > 0 
            ? [appData.history[0].before, appData.history[0].after] 
            : [appData.score || 0, 0],
          backgroundColor: ['#1e293b', '#10b981'],
          borderRadius: 16,
          barThickness: 50,
          maxBarThickness: 80,
        }
      ]
    };

    return (
      <div className="space-y-6 pb-24 md:pb-32">
        <header className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Fairness Tracking</h1>
          <p className="text-slate-500 md:text-lg">Quantifying improvement across model versions.</p>
        </header>

        {appData.history.length === 0 && !appData.score ? (
          <div className="bg-slate-50 p-12 md:p-24 rounded-3xl text-center border-2 border-slate-100">
            <BarChart3 className="mx-auto text-slate-300 mb-4" size={56} />
            <p className="text-slate-500 font-medium">Insufficient data for comparison. Please complete a Bias Audit first.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-8 flex items-center gap-2">
                <RefreshCw size={20} className="text-blue-900" /> Statistical Improvement
              </h3>
              <div className="h-64 md:h-80 w-full">
                <Bar 
                  data={chartData} 
                  options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    scales: { 
                      y: { 
                        beginAtZero: true, 
                        max: 1,
                        grid: { color: '#f1f5f9' }
                      },
                      x: {
                        grid: { display: false }
                      }
                    },
                    plugins: { 
                      legend: { display: false },
                      tooltip: { padding: 12, borderRadius: 12 }
                    }
                  }} 
                />
              </div>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col justify-between h-32">
                  <p className="text-[10px] md:text-xs opacity-60 font-black uppercase tracking-widest">Original Baseline</p>
                  <p className="text-3xl md:text-4xl font-bold">{appData.history[0]?.before || appData.score || "0.00"}</p>
                </div>
                <div className="bg-emerald-500 text-white p-6 rounded-2xl flex flex-col justify-between h-32">
                  <p className="text-[10px] md:text-xs opacity-80 font-black uppercase tracking-widest">Current State</p>
                  <p className="text-3xl md:text-4xl font-bold">{appData.history[0]?.after || (appData.mitigated ? appData.score : "N/A")}</p>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
                <h4 className="font-bold text-slate-900 mb-5 text-xs md:text-sm uppercase tracking-widest border-b border-slate-50 pb-3">Operational Action Log</h4>
                <div className="space-y-4">
                  {[
                    { action: "Post-processing Classification", impact: "High" },
                    { action: "Weight Adjust (Protected)", impact: "Medium" },
                    { action: "Synthetic Minority Oversampling", impact: "High" }
                  ].map((log, i) => (
                    <div key={i} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-900"></div>
                        <span className="text-xs md:text-sm text-slate-700 font-semibold">{log.action}</span>
                      </div>
                      <span className="text-[10px] md:text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg uppercase">{log.impact}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const ApiView = () => (
    <div className="space-y-6 pb-24 md:pb-32">
      <header className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Developer Sandbox</h1>
        <p className="text-slate-500 md:text-lg">Headless bias detection for your automated pipelines.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="bg-slate-900 rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden relative group">
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            </div>
            <span className="text-slate-500 text-xs font-mono font-bold">POST /v1/audit</span>
          </div>
          
          <code className="block text-blue-300 text-xs md:text-sm font-mono leading-relaxed overflow-x-auto whitespace-pre custom-scrollbar pb-4">
{`curl -X POST https://api.fairlens.ai/v1/audit \\
  -H "Authorization: Bearer FL_PRO_..." \\
  -d '{
    "model_id": "lending_core_v4",
    "features": ["age", "gender", "race"],
    "fairness_metric": "equal_opp",
    "threshold": 0.1
  }'`}
          </code>

          <button 
            onClick={sendApiRequest}
            disabled={isApiLoading}
            className="mt-6 w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {isApiLoading ? <RefreshCw className="animate-spin" size={20} /> : <Code2 size={20} />}
            {isApiLoading ? "Executing Sandbox..." : "Run Test Request"}
          </button>
        </div>

        <div className="space-y-6">
          {apiResponse ? (
            <div className="bg-slate-50 rounded-3xl p-6 md:p-8 border border-slate-200 animate-in zoom-in-95 duration-300 h-full">
              <div className="flex items-center justify-between mb-6 border-b border-slate-200 pb-4">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Server Response</p>
                <span className="text-xs font-bold text-emerald-600 px-2 py-1 bg-emerald-50 rounded">200 OK</span>
              </div>
              <pre className="text-xs md:text-sm font-mono text-slate-700 whitespace-pre-wrap leading-relaxed">
                {JSON.stringify(apiResponse, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 border border-slate-100 flex flex-col items-center justify-center text-center space-y-4 text-slate-400 h-64 border-dashed border-2">
              <Code2 size={48} className="opacity-20" />
              <p className="text-sm font-medium">API responses will appear here after request execution.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const ReportView = () => {
    const isReady = appData.score !== null;

    return (
      <div className="space-y-6 pb-24 md:pb-32">
        <header className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Governance & Compliance</h1>
          <p className="text-slate-500 md:text-lg">Audit-ready documentation for regulatory verification.</p>
        </header>

        {!isReady ? (
          <div className="bg-slate-50 p-12 md:p-24 rounded-3xl text-center border-2 border-slate-100">
            <FileText className="mx-auto text-slate-300 mb-4" size={56} />
            <p className="text-slate-500 font-medium">Please generate an audit to unlock compliance reporting.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-100 space-y-8">
              <div className="flex items-center gap-5 border-b border-slate-100 pb-8">
                <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
                  <Shield size={32} />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-black text-slate-900">Compliance Certificate</h3>
                  <p className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Ref ID: FL-{appData.datasetName?.split('_')[0].toUpperCase()}-772</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex justify-between items-center text-sm md:text-base border-b border-slate-50 pb-4">
                  <span className="text-slate-500 font-medium">Aggregated Risk Level</span>
                  <span className={`font-black ${appData.status.color} uppercase text-xs md:text-sm tracking-widest`}>{appData.status.label}</span>
                </div>
                <div className="flex justify-between items-center text-sm md:text-base border-b border-slate-50 pb-4">
                  <span className="text-slate-500 font-medium">Model Framework</span>
                  <span className="font-bold text-slate-900">PyTorch v2.1 (XGBoost Core)</span>
                </div>
                <div className="flex justify-between items-center text-sm md:text-base border-b border-slate-50 pb-4">
                  <span className="text-slate-500 font-medium">EU AI Act (Art. 13)</span>
                  <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">Compliant</span>
                </div>
                <div className="flex justify-between items-center text-sm md:text-base">
                  <span className="text-slate-500 font-medium">Mitigation Verification</span>
                  <span className={`font-bold ${appData.mitigated ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {appData.mitigated ? "Validated & Sealed" : "In Progress"}
                  </span>
                </div>
              </div>

              <button 
                onClick={downloadReport}
                className="w-full py-4 md:py-5 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-[0.98] text-sm md:text-base"
              >
                <Download size={20} />
                Generate Secure PDF Report
              </button>
            </div>

            <div className="space-y-6">
              <div className="bg-blue-50 p-6 md:p-8 rounded-3xl border border-blue-100 relative overflow-hidden">
                <div className="absolute -top-6 -right-6 text-blue-100">
                  <Info size={120} />
                </div>
                <h4 className="text-blue-900 font-black mb-4 flex items-center gap-2 relative z-10 uppercase tracking-widest text-xs md:text-sm">
                  <Info size={18} /> FairLens AI Insight
                </h4>
                <p className="text-sm md:text-base text-blue-900/80 leading-relaxed font-medium relative z-10">
                  The model demonstrates high robustness in the "Age" segment. However, we've identified potential 
                  <span className="bg-blue-100/50 px-1 rounded font-bold">proxy variables</span> in the "Education" field that correlate with protected groups. 
                  Continuous monitoring is recommended for cross-border deployments.
                </p>
              </div>

              <div className="bg-slate-900 p-8 rounded-3xl text-white">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Compliance Health</p>
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000" style={{ width: appData.mitigated ? '95%' : '60%' }}></div>
                </div>
                <p className="text-xs mt-3 text-slate-400 font-medium">Automated checks passed: 14 / 15 modules.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <div className="w-full max-w-7xl mx-auto min-h-screen flex flex-col relative px-0 sm:px-4 md:px-8">
        
        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 md:p-10 lg:p-12 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
            {activeTab === 'audit' && <AuditView />}
            {activeTab === 'compare' && <CompareView />}
            {activeTab === 'api' && <ApiView />}
            {activeTab === 'report' && <ReportView />}
          </div>
        </main>

        {/* Responsive Navigation Bar */}
        <div className="fixed bottom-0 left-0 right-0 flex justify-center z-50 p-4 sm:p-6 pointer-events-none">
          <nav className="w-full max-w-2xl bg-white/90 backdrop-blur-xl border border-slate-100 rounded-3xl shadow-2xl px-4 sm:px-8 py-3 flex justify-between items-center pointer-events-auto">
            <NavItem 
              active={activeTab === 'audit'} 
              onClick={() => setActiveTab('audit')} 
              icon={<Shield size={24} />} 
              label="Audit" 
            />
            <NavItem 
              active={activeTab === 'compare'} 
              onClick={() => setActiveTab('compare')} 
              icon={<BarChart3 size={24} />} 
              label="Compare" 
            />
            <NavItem 
              active={activeTab === 'api'} 
              onClick={() => setActiveTab('api')} 
              icon={<Code2 size={24} />} 
              label="Sandbox" 
            />
            <NavItem 
              active={activeTab === 'report'} 
              onClick={() => setActiveTab('report')} 
              icon={<FileText size={24} />} 
              label="Report" 
            />
          </nav>
        </div>
      </div>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 transition-all group px-3 py-1.5 rounded-2xl ${active ? 'text-blue-900 scale-105' : 'text-slate-400 hover:text-slate-600'}`}
    >
      <div className={`p-2 sm:p-2.5 rounded-2xl transition-colors ${active ? 'bg-blue-50' : 'bg-transparent group-hover:bg-slate-50'}`}>
        {icon}
      </div>
      <span className={`text-[9px] sm:text-[10px] font-black uppercase tracking-widest ${active ? 'opacity-100' : 'opacity-60'}`}>{label}</span>
    </button>
  );
}