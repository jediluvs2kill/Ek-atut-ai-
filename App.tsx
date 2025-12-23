
import React, { useState, useMemo } from 'react';
import { EntityType, AssessmentState, Scorecard, Layer, Question } from './types';
import { METRICS, QUESTIONS as FALLBACK_QUESTIONS } from './constants';
import EKRadarChart from './components/RadarChart';
import { 
  generateBrutalVerdict, 
  generateLayerInsight, 
  generateRemediationProtocol, 
  generateDiagnosticQuestions 
} from './services/gemini';

const App: React.FC = () => {
  const [state, setState] = useState<AssessmentState>({
    entityType: null,
    questions: [],
    answers: {},
    step: 'entity-selection',
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [verdict, setVerdict] = useState<string | null>(null);
  const [layerInsights, setLayerInsights] = useState<Record<string, string>>({});
  const [remediation, setRemediation] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const scorecard = useMemo((): Scorecard => {
    const metricScores: Record<string, number> = {};
    METRICS.forEach(m => metricScores[m.id] = 0);

    (Object.entries(state.answers) as [string, number][]).forEach(([qId, score]) => {
      const question = state.questions.find(q => q.id === qId) || FALLBACK_QUESTIONS.find(q => q.id === qId);
      if (question) {
        // Since we have 9 questions (1 per metric), and max points 5, 
        // we multiply by 2 to reach max 10 per metric, total 90.
        metricScores[question.metricId] = score * 2;
      }
    });

    const build = (metricScores['energy'] || 0) + (metricScores['assets'] || 0) + (metricScores['momentum'] || 0);
    const govern = (metricScores['legitimacy'] || 0) + (metricScores['fairness'] || 0) + (metricScores['competence'] || 0);
    const purge = (metricScores['ego_cut'] || 0) + (metricScores['decay_removal'] || 0) + (metricScores['reset_ability'] || 0);

    return { build, govern, purge, metrics: metricScores, total: build + govern + purge };
  }, [state.answers, state.questions]);

  const handleEntitySelect = async (type: EntityType) => {
    setState(prev => ({ ...prev, entityType: type, step: 'generating-questions' }));
    
    try {
      const bespokeQuestions = await generateDiagnosticQuestions(type);
      setState(prev => ({ 
        ...prev, 
        questions: bespokeQuestions.length > 0 ? bespokeQuestions : FALLBACK_QUESTIONS.slice(0, 9), 
        step: 'assessment' 
      }));
    } catch (e) {
      setState(prev => ({ ...prev, questions: FALLBACK_QUESTIONS.slice(0, 9), step: 'assessment' }));
    }
  };

  const handleAnswer = (score: number) => {
    const question = state.questions[currentQuestionIndex];
    setState(prev => ({
      ...prev,
      answers: { ...prev.answers, [question.id]: score }
    }));

    if (currentQuestionIndex < state.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finalize();
    }
  };

  const finalize = async () => {
    setState(prev => ({ ...prev, step: 'results' }));
    setLoading(true);
    
    const [v, buildI, governI, purgeI, rem] = await Promise.all([
      generateBrutalVerdict(scorecard, state.entityType!),
      generateLayerInsight(Layer.BUILD, scorecard.build, state.entityType!),
      generateLayerInsight(Layer.GOVERN, scorecard.govern, state.entityType!),
      generateLayerInsight(Layer.PURGE, scorecard.purge, state.entityType!),
      generateRemediationProtocol(scorecard, state.entityType!)
    ]);

    setVerdict(v);
    setLayerInsights({
      [Layer.BUILD]: buildI,
      [Layer.GOVERN]: governI,
      [Layer.PURGE]: purgeI
    });
    setRemediation(rem);
    setLoading(false);
  };

  const currentQuestion = state.questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-black text-zinc-300 selection:bg-red-500/30">
      {/* Dynamic Ambient Background */}
      <div className="fixed inset-0 pointer-events-none opacity-20 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-red-600 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto p-6 md:p-12 flex flex-col min-h-screen">
        <header className="mb-16 flex justify-between items-center border-b border-zinc-800 pb-8">
          <div>
            <h1 className="text-5xl font-black tracking-tighter text-white italic drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">EK-ATUT™</h1>
            <p className="text-[10px] mono uppercase tracking-[0.4em] text-zinc-500 mt-2">Unbreakable Systems Engine</p>
          </div>
          <div className="mono text-[10px] text-zinc-700 space-y-1 text-right">
            <p>SYNC_STATUS: ACTIVE</p>
            <p>ENTITY: {state.entityType?.toUpperCase() || 'WAITING'}</p>
          </div>
        </header>

        <main className="flex-grow">
          {state.step === 'entity-selection' && (
            <div className="max-w-4xl mx-auto py-12 space-y-16 animate-in fade-in slide-in-from-top-4 duration-1000">
              <div className="text-center space-y-4">
                <h2 className="text-4xl md:text-6xl font-bold text-white tracking-tight leading-none">Kya Analyze Karein?</h2>
                <p className="text-zinc-500 text-lg max-w-xl mx-auto">Select who stands before the Judgment Engine. AI will customize the questions accordingly.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {(['me', 'person', 'startup', 'idea', 'leader', 'relationship'] as EntityType[]).map(type => (
                  <button
                    key={type}
                    onClick={() => handleEntitySelect(type)}
                    className="group relative p-10 bg-zinc-900/40 backdrop-blur-md border border-zinc-800 hover:border-red-600/50 transition-all duration-500 text-center overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-red-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="block text-[10px] mono text-zinc-600 mb-4 uppercase tracking-[0.2em]">{type}</span>
                    <span className="text-2xl font-black text-zinc-400 group-hover:text-white transition-colors uppercase italic">{type}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {state.step === 'generating-questions' && (
            <div className="max-w-xl mx-auto py-32 text-center space-y-10">
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 border-4 border-red-900/20 rounded-full" />
                <div className="absolute inset-0 border-4 border-red-600 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(220,38,38,0.4)]" />
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-black mono text-white uppercase tracking-widest">Generating Logic...</h2>
                <p className="text-zinc-500 mono text-xs leading-relaxed max-w-xs mx-auto italic">
                  Asking Gemini to build a custom Hinglish diagnostic for your {state.entityType}. This is a non-breakable process.
                </p>
              </div>
            </div>
          )}

          {state.step === 'assessment' && currentQuestion && (
            <div className="max-w-3xl mx-auto py-12 space-y-16 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-[10px] mono text-zinc-500 tracking-widest uppercase">
                <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 rounded border border-zinc-800">
                  <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
                  <span>LAYER: {METRICS.find(m => m.id === currentQuestion.metricId)?.layer}</span>
                </div>
                <span>PROTOCOL STEP: {currentQuestionIndex + 1} OF {state.questions.length}</span>
              </div>
              
              <div className="space-y-12">
                <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-tight text-white drop-shadow-lg">
                  {currentQuestion.text}
                </h2>
                
                <div className="grid grid-cols-1 gap-4">
                  {currentQuestion.options.map((opt, idx) => (
                    <button
                      key={`${currentQuestion.id}-${idx}`}
                      onClick={() => handleAnswer(opt.value)}
                      className="group p-6 bg-zinc-900/40 backdrop-blur-sm border border-zinc-800 hover:border-zinc-400 transition-all duration-300 text-left flex justify-between items-center relative overflow-hidden active:scale-[0.98]"
                    >
                      <div className="absolute left-0 top-0 h-full w-1 bg-zinc-700 group-hover:bg-red-600 transition-colors" />
                      <span className="text-lg font-bold text-zinc-400 group-hover:text-white transition-colors">
                        {opt.label}
                      </span>
                      <div className="w-8 h-8 rounded-full border border-zinc-800 group-hover:border-white transition-all flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-zinc-800 group-hover:bg-white rounded-full" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full bg-zinc-900 h-1.5 relative rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-red-800 to-red-500 h-full transition-all duration-700 ease-out shadow-[0_0_20px_rgba(220,38,38,0.6)]" 
                  style={{ width: `${((currentQuestionIndex + 1) / state.questions.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          {state.step === 'results' && (
            <div className="space-y-16 animate-in fade-in zoom-in-95 duration-1000 pb-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
                <div className="lg:col-span-5 space-y-12">
                  <div className="relative">
                    <div className="absolute -inset-4 bg-red-600/10 blur-2xl rounded-full" />
                    <h2 className="text-9xl font-black mono text-white leading-none tracking-tighter relative">
                      {scorecard.total}
                    </h2>
                    <p className="text-zinc-500 mono mt-6 uppercase tracking-[0.5em] text-xs font-bold italic border-l-2 border-red-600 pl-4">Integrity IQ</p>
                  </div>
                  
                  <div className="space-y-6">
                    {[
                      { id: Layer.BUILD, label: 'BUILD (VASU)', score: scorecard.build, color: 'from-blue-600/20 to-transparent', border: 'border-blue-500/50' },
                      { id: Layer.GOVERN, label: 'GOVERN (ADITYA)', score: scorecard.govern, color: 'from-amber-600/20 to-transparent', border: 'border-amber-500/50' },
                      { id: Layer.PURGE, label: 'PURGE (RUDRA)', score: scorecard.purge, color: 'from-red-600/20 to-transparent', border: 'border-red-500/50' }
                    ].map(layer => (
                      <div key={layer.id} className={`p-6 bg-zinc-900/40 backdrop-blur-sm border ${layer.border} relative group`}>
                        <div className={`absolute inset-0 bg-gradient-to-r ${layer.color} opacity-40`} />
                        <div className="relative">
                          <div className="flex justify-between items-center mb-4">
                            <span className="mono font-black text-xs text-white uppercase">{layer.label}</span>
                            <span className="text-3xl font-black text-white italic">{layer.score}</span>
                          </div>
                          <p className="text-[11px] text-zinc-400 mono leading-relaxed border-t border-zinc-800/50 pt-4">
                            {loading ? <span className="animate-pulse">Analyzing...</span> : layerInsights[layer.id]}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-10">
                  <div className="p-4 bg-zinc-950/50 border border-zinc-800 min-h-[400px] flex items-center justify-center rounded-2xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-900 to-transparent opacity-50" />
                    <EKRadarChart scorecard={scorecard} />
                  </div>

                  <div className="p-10 bg-white text-black rounded-none shadow-[20px_20px_0_0_rgba(220,38,38,0.1)] relative">
                    <p className="text-[10px] mono uppercase font-black text-zinc-400 mb-6 tracking-widest italic border-b border-zinc-100 pb-2">Final Diagnostic Verdict:</p>
                    {loading ? (
                      <div className="space-y-4">
                        <div className="h-8 bg-zinc-100 animate-pulse w-full" />
                        <div className="h-8 bg-zinc-100 animate-pulse w-2/3" />
                      </div>
                    ) : (
                      <h3 className="text-4xl font-black leading-tight italic uppercase drop-shadow-sm">
                        "{verdict}"
                      </h3>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-16 border-t border-zinc-900">
                <div className="md:col-span-1 space-y-4">
                  <h4 className="text-2xl font-black mono text-red-500 uppercase italic tracking-tighter">System Patch</h4>
                  <p className="text-zinc-500 text-sm leading-relaxed mono">The following protocols are mandatory to achieve unbreakability.</p>
                </div>
                <div className="md:col-span-2 space-y-6">
                  {loading ? (
                     <div className="space-y-6">
                       {[1,2,3].map(i => <div key={i} className="h-12 bg-zinc-900 animate-pulse border border-zinc-800" />)}
                     </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6">
                      {remediation.map((step, idx) => (
                        <div key={idx} className="flex gap-6 items-center p-6 bg-zinc-900/30 border-l-4 border-red-600 border border-zinc-800/50">
                          <span className="mono font-black text-4xl text-red-600/30">0{idx+1}</span>
                          <p className="text-xl font-bold text-zinc-300 tracking-tight leading-none uppercase italic">{step.replace(/^\d+\.\s*/, '')}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-20 text-center">
                <button 
                  onClick={() => window.location.reload()}
                  className="px-16 py-5 border border-zinc-800 hover:border-white hover:bg-white hover:text-black transition-all duration-500 mono font-black text-xs tracking-[0.4em] uppercase"
                >
                  NEW PROTOCOL INITIATE
                </button>
              </div>
            </div>
          )}
        </main>

        <footer className="mt-24 py-12 border-t border-zinc-900 text-[9px] mono text-zinc-700 flex flex-col md:flex-row justify-between items-center gap-6 uppercase tracking-[0.3em]">
          <div className="flex items-center gap-6">
            <span className="px-2 py-1 bg-zinc-900 border border-zinc-800 text-zinc-500">ENGINE_v1.2</span>
            <span>© EK-ATUT SYSTEMS</span>
          </div>
          <div className="text-zinc-800 font-black">Truth is Non-Breakable</div>
          <div className="flex gap-8">
            <span>SYNC: 100%</span>
            <span>LATENCY: 0.02ms</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
