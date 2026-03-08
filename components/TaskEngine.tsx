
import React, { useState, useEffect, useRef } from 'react';
import { TASKS } from '../constants';
import { TaskMetrics } from '../types';

interface TaskEngineProps {
  taskIndex: number;
  onComplete: (metrics: TaskMetrics) => void;
}

export const TaskEngine: React.FC<TaskEngineProps> = ({ taskIndex, onComplete }) => {
  const task = TASKS[taskIndex];
  const startTimeRef = useRef<number>(Date.now());
  const clickCountRef = useRef<number>(0);
  const scrollCountRef = useRef<number>(0);
  const totalScrollDistRef = useRef<number>(0);
  const lastScrollPosRef = useRef<number>(0);
  const lastActivityRef = useRef<number>(Date.now());
  const totalIdleTimeRef = useRef<number>(0);
  
  const [hasStarted, setHasStarted] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    if (!hasStarted) return;

    const handleScroll = () => {
      scrollCountRef.current++;
      const currentPos = window.scrollY;
      totalScrollDistRef.current += Math.abs(currentPos - lastScrollPosRef.current);
      lastScrollPosRef.current = currentPos;
      trackActivity();
      setIsInteracting(true);
    };

    const handleClick = () => {
      clickCountRef.current++;
      trackActivity();
      setIsInteracting(true);
    };

    const trackActivity = () => {
      const now = Date.now();
      const idle = now - lastActivityRef.current;
      if (idle > 2000) { // Consider > 2s as idle
        totalIdleTimeRef.current += idle;
      }
      lastActivityRef.current = now;
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('click', handleClick);
    
    const idleInterval = setInterval(trackActivity, 1000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('click', handleClick);
      clearInterval(idleInterval);
    };
  }, [hasStarted]);

  const startTask = () => {
    setHasStarted(true);
    startTimeRef.current = Date.now();
    lastActivityRef.current = Date.now();
    setIsInteracting(false);
  };

  const finishTask = () => {
    const endTime = Date.now();
    const duration = (endTime - startTimeRef.current) / 1000;
    
    const metrics: TaskMetrics = {
      taskId: task.id,
      taskType: task.type,
      completionTime: duration,
      scrollEvents: scrollCountRef.current,
      clickCount: clickCountRef.current,
      idleTime: totalIdleTimeRef.current / 1000,
      avgScrollSpeed: duration > 0 ? totalScrollDistRef.current / duration : 0
    };

    onComplete(metrics);
  };

  const handleFormChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    setIsInteracting(true);
  };

  const isTaskReady = () => {
    if (task.type === 'reading') return answer !== null;
    if (task.type === 'form') return Object.keys(formData).length > 0;
    if (task.type === 'discovery') return false; // Handled by target button
    return isInteracting;
  };

  if (!hasStarted) {
    return (
      <div className="max-w-2xl mx-auto p-8 bg-white rounded-2xl shadow-sm border border-slate-100 animate-in fade-in duration-500">
        <div className="flex items-center space-x-2 text-blue-600 font-medium mb-4">
          <span className="px-2 py-0.5 bg-blue-50 rounded text-sm uppercase font-bold tracking-wider">Step {taskIndex + 1} of {TASKS.length}</span>
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-4">{task.title}</h2>
        <p className="text-lg text-slate-600 mb-8 leading-relaxed">{task.instruction}</p>
        <button 
          onClick={startTask}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-100 active:scale-95"
        >
          Initialize Tracking
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-20 px-4">
      <div className="sticky top-20 bg-white/80 backdrop-blur-md p-4 rounded-xl border border-slate-100 shadow-sm z-10 flex justify-between items-center transition-all">
        <h3 className="font-semibold text-slate-700">{task.title}</h3>
        <div className="flex items-center space-x-2">
           <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          <span className="text-xs text-slate-400 font-medium">Monitoring Interaction</span>
        </div>
      </div>

      {task.type === 'reading' && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xl text-slate-700 leading-loose mb-12 whitespace-pre-line text-justify">
            {task.content}
          </p>
          <hr className="my-8 border-slate-100" />
          <h4 className="text-lg font-bold text-slate-800 mb-6 flex items-center space-x-2">
            <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-500">Q</span>
            <span>{task.question}</span>
          </h4>
          <div className="space-y-3">
            {task.options?.map((opt, i) => (
              <label key={i} className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${answer === i ? 'border-blue-500 bg-blue-50 shadow-sm' : 'border-slate-100 hover:bg-slate-50'}`}>
                <input 
                  type="radio" 
                  name="reading-opt" 
                  className="hidden" 
                  onChange={() => { setAnswer(i); setIsInteracting(true); }}
                  checked={answer === i}
                />
                <span className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center transition-all ${answer === i ? 'border-blue-500 bg-blue-500' : 'border-slate-200'}`}>
                   {answer === i && <div className="w-2 h-2 rounded-full bg-white" />}
                </span>
                <span className={`text-slate-700 ${answer === i ? 'font-semibold' : ''}`}>{opt}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {task.type === 'form' && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {task.fields?.map((field, i) => (
              <div key={i} className={field.type === 'checkbox' ? 'md:col-span-2' : ''}>
                <label className="block text-sm font-semibold text-slate-600 mb-2 uppercase tracking-tight">{field.label}</label>
                {field.type === 'select' ? (
                  <select 
                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50"
                    onChange={(e) => handleFormChange(field.name, e.target.value)}
                  >
                    <option value="">Select option...</option>
                    {field.options?.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : field.type === 'checkbox' ? (
                  <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleFormChange(field.name, 'checked')}>
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer" 
                      checked={!!formData[field.name]}
                      readOnly
                    />
                    <span className="text-slate-600 font-medium select-none">{field.label}</span>
                  </div>
                ) : (
                  <input 
                    type={field.type} 
                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50" 
                    placeholder={`Enter ${field.label.toLowerCase()}...`}
                    onChange={(e) => handleFormChange(field.name, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {task.type === 'discovery' && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <div className="p-4 bg-blue-50 rounded-xl mb-8 flex items-start space-x-3">
             <svg className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             <p className="text-sm text-blue-700 leading-relaxed font-medium">Behavioral tracking is intensified during discovery tasks to measure visual scan paths and cognitive search efficiency.</p>
          </div>
          <div className="flex flex-wrap gap-4 justify-center">
            {Array.from({ length: task.listCount || 0 }).map((_, i) => {
              const isTarget = i === 37;
              return (
                <button
                  key={i}
                  onClick={() => {
                    if (isTarget) {
                      finishTask();
                    } else {
                      setIsInteracting(true);
                      clickCountRef.current++;
                    }
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${isTarget ? 'bg-slate-800 text-white hover:bg-blue-600 shadow-md transform hover:-translate-y-0.5' : 'bg-slate-50 text-slate-300 border border-slate-100 hover:border-slate-200'}`}
                >
                  {isTarget ? 'REDUNDANCY' : 'METRIC_' + (i + 100)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-col items-center pt-8 border-t border-slate-100">
        {!isTaskReady() && task.type !== 'discovery' && (
          <p className="text-xs text-amber-600 font-bold uppercase tracking-widest mb-4 flex items-center animate-pulse">
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            Complete the task interaction to proceed
          </p>
        )}
        <button 
          onClick={finishTask}
          disabled={!isTaskReady() && task.type !== 'discovery'}
          className={`px-12 py-4 font-bold rounded-2xl transition-all shadow-xl disabled:opacity-30 disabled:cursor-not-allowed disabled:grayscale disabled:scale-100 transform active:scale-95 ${isTaskReady() ? 'bg-slate-900 text-white hover:bg-black shadow-slate-200' : 'bg-slate-200 text-slate-400'}`}
        >
          {task.type === 'discovery' ? 'Scroll to find keyword' : 'Submit & Analyze'}
        </button>
      </div>
    </div>
  );
};
