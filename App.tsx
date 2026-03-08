
import React, { useState, useCallback, useEffect } from 'react';
import { AppState, User, TaskMetrics, SessionResult, CognitiveLoad } from './types';
import { TASKS } from './constants';
import { Auth } from './components/Auth';
import { TaskEngine } from './components/TaskEngine';
import { Dashboard } from './components/Dashboard';
import { analyzeMetrics, saveSession } from './services/AnalysisService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    user: null,
    currentStep: 'landing',
    currentTaskIndex: 0,
    sessionResults: null
  });

  const [collectedMetrics, setCollectedMetrics] = useState<TaskMetrics[]>([]);

  useEffect(() => {
    // Check for cached user
    const savedUser = localStorage.getItem('current_user');
    if (savedUser) {
      setState(prev => ({ ...prev, user: JSON.parse(savedUser) }));
    }
  }, []);

  const handleLogin = (user: User) => {
    localStorage.setItem('current_user', JSON.stringify(user));
    setState(prev => ({ ...prev, user, currentStep: 'landing' }));
  };

  const handleLogout = () => {
    localStorage.removeItem('current_user');
    setState({ user: null, currentStep: 'auth', currentTaskIndex: 0, sessionResults: null });
  };

  const startAssessment = () => {
    if (!state.user) {
      setState(prev => ({ ...prev, currentStep: 'auth' }));
    } else {
      setCollectedMetrics([]);
      setState(prev => ({ ...prev, currentStep: 'task', currentTaskIndex: 0 }));
    }
  };

  const handleTaskComplete = (metrics: TaskMetrics) => {
    const newMetrics = [...collectedMetrics, metrics];
    setCollectedMetrics(newMetrics);

    if (state.currentTaskIndex < TASKS.length - 1) {
      setState(prev => ({ ...prev, currentTaskIndex: prev.currentTaskIndex + 1 }));
    } else {
      processResults(newMetrics);
    }
  };

  const processResults = async (metrics: TaskMetrics[]) => {
    setState(prev => ({ ...prev, currentStep: 'processing' }));
    
    // Simulate complex analysis
    setTimeout(() => {
      const { score, category } = analyzeMetrics(metrics);
      const result: SessionResult = {
        sessionId: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        tasks: metrics,
        totalLoadScore: score,
        loadCategory: category
      };
      
      saveSession(result);
      setState(prev => ({ ...prev, currentStep: 'dashboard', sessionResults: result }));
    }, 2500);
  };

  const renderContent = () => {
    switch (state.currentStep) {
      case 'landing':
        return (
          <div className="max-w-4xl mx-auto py-16 px-4 text-center">
            <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight">
              Cognitive <span className="text-blue-600">Load</span><br/>Estimator
            </h1>
            <p className="text-xl text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed">
              Analyze mental effort through interaction behavior. Our engine uses rule-based scoring to measure task difficulty and focus intensity.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 text-left">
              {[
                { title: 'Silent Tracking', desc: 'Captures metrics like scroll speed and click patterns without distraction.' },
                { title: 'Data Driven', desc: 'Converts behavior into standard cognitive load categories.' },
                { title: 'Actionable', desc: 'Provides real-time recommendations to prevent mental fatigue.' }
              ].map((item, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-500">{item.desc}</p>
                </div>
              ))}
            </div>
            <button 
              onClick={startAssessment}
              className="px-10 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl transition-all shadow-xl shadow-slate-200 transform hover:-translate-y-1"
            >
              Start New Assessment
            </button>
            <div className="mt-8 text-slate-400 text-sm flex items-center justify-center space-x-4">
              <span>Scientific Approach</span>
              <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
              <span>Privacy Focused</span>
              <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
              <span>Minor Project Module</span>
            </div>
          </div>
        );

      case 'auth':
        return <Auth onAuth={handleLogin} />;

      case 'task':
        return <TaskEngine taskIndex={state.currentTaskIndex} onComplete={handleTaskComplete} />;

      case 'processing':
        return (
          <div className="flex flex-col items-center justify-center py-32 space-y-8 animate-pulse">
            <div className="w-20 h-20 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Analyzing Interaction Patterns</h2>
              <p className="text-slate-500">Calculating cognitive load based on behavior metrics...</p>
            </div>
            <div className="w-64 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 animate-[loading_2.5s_ease-in-out_infinite]"></div>
            </div>
          </div>
        );

      case 'dashboard':
        return state.sessionResults && (
          <Dashboard results={state.sessionResults} onRestart={() => setState(prev => ({ ...prev, currentStep: 'landing' }))} />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <nav className="border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => setState(prev => ({ ...prev, currentStep: 'landing' }))}
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">CL</span>
            </div>
            <span className="font-bold text-slate-800 hidden sm:block">Cognitive Estimator</span>
          </div>
          
          <div className="flex items-center space-x-4">
            {state.user ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-slate-600">Hi, {state.user.name}</span>
                <button 
                  onClick={handleLogout}
                  className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                  title="Sign Out"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setState(prev => ({ ...prev, currentStep: 'auth' }))}
                className="text-sm font-bold text-blue-600 hover:text-blue-700"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Main Area */}
      <main className="pt-8">
        {renderContent()}
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes loading {
          0% { width: 0; }
          50% { width: 100%; }
          100% { width: 0; }
        }
      `}} />
    </div>
  );
};

export default App;
