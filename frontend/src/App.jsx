import React, { useState } from 'react';

function App() {
  const [screen, setScreen] = useState('setup'); 
  const [startupDetails, setStartupDetails] = useState({ name: '', industry: '', pitch: '' });
  const [chatHistory, setChatHistory] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentVCIndex, setCurrentVCIndex] = useState(0);
  const [userResponse, setUserResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [finalVerdict, setFinalVerdict] = useState(null);

  const vcOrder = ["The Tech Optimist", "The Skeptical CFO", "The Product Purist"];
  const totalRounds = 3;

  // Helper to give each VC a distinct, premium visual badge
  const getVCAvatarStyle = (name) => {
    if (name === "The Tech Optimist") return { bg: "bg-cyan-500/10", border: "border-cyan-500/30", text: "text-cyan-400", label: "Growth & Scale" };
    if (name === "The Skeptical CFO") return { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-400", label: "Finance & Costs" };
    return { bg: "bg-purple-500/10", border: "border-purple-500/30", text: "text-purple-400", label: "Product & UX" };
  };

  const fetchNextQuestion = async (updatedHistory, nextVcName) => {
    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/pitch/next-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startup_name: startupDetails.name,
          industry: startupDetails.industry,
          pitch: startupDetails.pitch,
          chat_history: updatedHistory,
          next_vc: nextVcName
        })
      });
      const data = await response.json();
      setCurrentQuestion(data);
    } catch (error) {
      console.error("Backend connection error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const submitSetupForm = (e) => {
    e.preventDefault();
    setScreen('pitch');
    fetchNextQuestion([], vcOrder[0]); 
  };

  const handleAnswerSubmit = (e) => {
    e.preventDefault();
    if (!userResponse.trim() || isLoading) return;

    const currentVCTurn = { role: 'vc', vc_name: currentQuestion.vc_name, content: currentQuestion.question };
    const newFounderTurn = { role: 'founder', content: userResponse };
    const updatedHistory = [...chatHistory, currentVCTurn, newFounderTurn];
    
    setChatHistory(updatedHistory);
    setUserResponse('');

    const nextIndex = currentVCIndex + 1;
    if (nextIndex >= totalRounds) {
      processFinalEvaluation(updatedHistory);
    } else {
      setCurrentVCIndex(nextIndex);
      fetchNextQuestion(updatedHistory, vcOrder[nextIndex]);
    }
  };

  const processFinalEvaluation = async (finalHistory) => {
    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/pitch/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startup_name: startupDetails.name,
          industry: startupDetails.industry,
          pitch: startupDetails.pitch,
          chat_history: finalHistory,
          next_vc: vcOrder[0] 
        })
      });
      const data = await response.json();
      setFinalVerdict(data);
      setScreen('verdict');
    } catch (error) {
      console.error("Evaluation failure:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased p-4 md:p-8 flex items-center justify-center selection:bg-emerald-500/30">
      {/* Background soft glow effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-3xl bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl relative overflow-hidden">
        
        {/* Top Header */}
        <div className="border-b border-slate-800/80 px-6 py-5 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/40">
          <div className="text-center sm:text-left">
            <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
              Vercetii Pitch Simulator
            </h1>
            <p className="text-slate-400 text-xs mt-0.5 font-medium">Test your startup project against an AI Investment Committee</p>
          </div>
          {screen === 'pitch' && (
            <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-full border border-slate-800 text-xs font-semibold text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Round {currentVCIndex + 1} of {totalRounds}
            </div>
          )}
        </div>

        <div className="p-6 md:p-8">
          {/* SCREEN 1: Setup Workspace View */}
          {screen === 'setup' && (
            <form onSubmit={submitSetupForm} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Startup Venture Name</label>
                  <input 
                    type="text" required placeholder="e.g., EcoDrop"
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 shortcuts focus:ring-emerald-500/20 transition-all duration-200 shadow-inner"
                    value={startupDetails.name} onChange={e => setStartupDetails({...startupDetails, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Target Market / Industry</label>
                  <input 
                    type="text" required placeholder="e.g., CleanTech / Logistics"
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 transition-all duration-200 shadow-inner"
                    value={startupDetails.industry} onChange={e => setStartupDetails({...startupDetails, industry: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Core Elevator Pitch</label>
                <textarea 
                  rows="4" required placeholder="Describe your business value proposition, what problem you solve, and how you plan to scale it simply..."
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 transition-all duration-200 resize-none shadow-inner leading-relaxed"
                  value={startupDetails.pitch} onChange={e => setStartupDetails({...startupDetails, pitch: e.target.value})}
                />
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-950/40 hover:shadow-emerald-900/40 text-sm tracking-wide">
                Enter Boardroom Chamber
              </button>
            </form>
          )}

          {/* SCREEN 2: Live Room Interrogation Board UI */}
          {screen === 'pitch' && (
            <div className="flex flex-col h-[480px]">
              {/* Scrollable Conversation Stream */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 scrollbar-thin">
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'founder' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                      msg.role === 'founder' 
                        ? 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-tr-none' 
                        : 'bg-slate-950 border border-slate-850 rounded-tl-none'
                    }`}>
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider mb-1 opacity-75">
                        {msg.role === 'founder' ? 'Your Answer' : msg.vc_name}
                      </div>
                      <div>{msg.content}</div>
                    </div>
                  </div>
                ))}
                
                {/* Active incoming question card */}
                {currentQuestion && !isLoading && (
                  <div className="flex justify-start">
                    {(() => {
                      const style = getVCAvatarStyle(currentQuestion.vc_name);
                      return (
                        <div className="max-w-[85%] bg-slate-950 border border-slate-800 rounded-2xl rounded-tl-none px-5 py-4 shadow-xl relative overflow-hidden transition-all duration-300">
                          {/* Colored Accent Strip */}
                          <div className={`absolute top-0 left-0 bottom-0 w-1 ${currentQuestion.vc_name === "The Tech Optimist" ? "bg-cyan-500" : currentQuestion.vc_name === "The Skeptical CFO" ? "bg-amber-500" : "bg-purple-500"}`}></div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${style.bg} ${style.border} ${style.text}`}>
                              {currentQuestion.vc_name}
                            </span>
                            <span className="text-[10px] font-medium text-slate-500">
                              Focus: {style.label}
                            </span>
                          </div>
                          <div className="text-slate-200 font-medium text-sm leading-relaxed">{currentQuestion.question}</div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {isLoading && (
                  <div className="flex items-center gap-2 text-slate-500 text-xs font-medium italic p-2 bg-slate-950/40 rounded-xl border border-slate-900 w-fit">
                    <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></div>
                    The committee is reviewing your response...
                  </div>
                )}
              </div>

              {/* Response Input Interaction Form */}
              <form onSubmit={handleAnswerSubmit} className="flex gap-3 border-t border-slate-800/60 pt-4 bg-slate-900/20">
                <input 
                  type="text" disabled={isLoading} placeholder={isLoading ? "Analyzing..." : "Defend your startup here..."}
                  className="flex-1 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3.5 text-slate-100 text-sm focus:outline-none focus:border-emerald-500 disabled:opacity-40 transition-all duration-200 shadow-inner"
                  value={userResponse} onChange={e => setUserResponse(e.target.value)}
                />
                <button type="submit" disabled={isLoading || !userResponse.trim()} className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-600 text-white font-bold px-6 rounded-xl text-sm transition-all duration-200 shadow-md">
                  Send
                </button>
              </form>
            </div>
          )}

          {/* SCREEN 3: Analytics Term Scorecard Result Board */}
          {screen === 'verdict' && finalVerdict && (
            <div className="space-y-6">
              {/* Main Banner Check Block */}
              <div className={`relative overflow-hidden p-6 md:p-8 rounded-2xl border text-center transition-all duration-300 shadow-lg ${
                finalVerdict.decision === 'FUND' 
                  ? 'bg-emerald-500/5 border-emerald-500/20 shadow-emerald-950/10' 
                  : 'bg-rose-500/5 border-rose-500/20 shadow-rose-950/10'
              }`}>
                <div className="text-xs font-bold tracking-widest text-slate-400 uppercase">Boardroom Consensus</div>
                <div className={`text-4xl font-black mt-2 tracking-tight ${finalVerdict.decision === 'FUND' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {finalVerdict.decision === 'FUND' ? '🚀 FUNDING OFFER EXTENDED' : '❌ INCUBATION PASS'}
                </div>
                
                {finalVerdict.decision === 'FUND' ? (
                  <div className="mt-6 grid grid-cols-2 gap-4 max-w-md mx-auto pt-5 border-t border-slate-800/60">
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Investment Check</div>
                      <div className="text-2xl font-black text-slate-100 mt-1">${finalVerdict.investment_amount.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Equity Valuation</div>
                      <div className="text-2xl font-black text-slate-100 mt-1">${finalVerdict.valuation.toLocaleString()}</div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 max-w-sm mx-auto mt-3 leading-relaxed">
                    The committee decided not to invest at this time. Use their feedback below to pivot your model.
                  </p>
                )}
              </div>

              {/* Scorecard Grading Matrix Bars */}
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-5 md:p-6 space-y-4 shadow-inner">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Scorecard Metrics Matrix</h3>
                <div className="space-y-4">
                  {[
                    ['Market Size Potential', finalVerdict.scores.market_size, 'from-cyan-500 to-blue-500'],
                    ['Costs & Pricing (Unit Economics)', finalVerdict.scores.unit_economics, 'from-emerald-500 to-teal-500'],
                    ['Competition Defense (Moat)', finalVerdict.scores.product_moat, 'from-purple-500 to-indigo-500']
                  ].map(([label, val, gradient]) => (
                    <div key={label} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-300">
                        <span>{label}</span>
                        <span className="font-bold">{val} <span className="text-slate-600">/ 10</span></span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                        <div className={`bg-gradient-to-r ${gradient} h-full rounded-full transition-all duration-1000 shadow-sm`} style={{ width: `${val * 10}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed Feedback Notes */}
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-5 md:p-6 space-y-2.5 shadow-inner">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Committee Evaluation Thesis</h4>
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line font-medium">{finalVerdict.feedback_summary}</p>
              </div>

              {/* Reset Button */}
              <button onClick={() => { setScreen('setup'); setChatHistory([]); setCurrentVCIndex(0); setStartupDetails({ name: '', industry: '', pitch: '' }); }}
                      className="w-full bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold py-3 rounded-xl transition-all duration-250 text-sm tracking-wide shadow-sm">
                Pitch a New Idea
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;