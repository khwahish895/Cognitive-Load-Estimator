
import React from 'react';
import { SessionResult, CognitiveLoad } from '../types';
import { RECOMMENDATIONS } from '../constants';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

interface DashboardProps {
  results: SessionResult;
  onRestart: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ results, onRestart }) => {
  const chartData = results.tasks.map((t, i) => ({
    name: `Task ${i + 1}`,
    time: Math.round(t.completionTime),
    clicks: t.clickCount,
    idle: Math.round(t.idleTime)
  }));

  const COLORS = {
    [CognitiveLoad.LOW]: '#10b981',
    [CognitiveLoad.MEDIUM]: '#f59e0b',
    [CognitiveLoad.HIGH]: '#ef4444'
  };

  const statusColor = COLORS[results.loadCategory];

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Cognitive Load Assessment</h1>
          <p className="text-slate-500">Analysis of digital behavior and interaction patterns</p>
        </div>
        <button 
          onClick={onRestart}
          className="px-6 py-2.5 bg-white border border-slate-200 rounded-lg font-semibold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
        >
          New Assessment
        </button>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Load Meter */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Load Category</h3>
          <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-50" />
              <circle 
                cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" 
                strokeDasharray={Math.PI * 2 * 88}
                strokeDashoffset={Math.PI * 2 * 88 * (1 - (results.loadCategory === 'LOW' ? 0.3 : results.loadCategory === 'MEDIUM' ? 0.6 : 0.9))}
                className="transition-all duration-1000 ease-out"
                style={{ color: statusColor }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black" style={{ color: statusColor }}>{results.loadCategory}</span>
              <span className="text-xs font-medium text-slate-400 mt-1">Mental Effort</span>
            </div>
          </div>
        </div>

        {/* Insight Card */}
        <div className="lg:col-span-2 bg-slate-900 p-8 rounded-3xl shadow-xl shadow-slate-200 text-white flex flex-col justify-center">
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse"></div>
            <span className="text-sm font-semibold uppercase tracking-wider text-blue-400">Analysis Insights</span>
          </div>
          <p className="text-xl md:text-2xl font-medium leading-relaxed mb-6 italic">
            "{RECOMMENDATIONS[results.loadCategory]}"
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t border-slate-800 pt-6">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase mb-1">Avg Time</p>
              <p className="text-lg font-bold">{(results.tasks.reduce((a,b)=>a+b.completionTime, 0)/results.tasks.length).toFixed(1)}s</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase mb-1">Idle Total</p>
              <p className="text-lg font-bold">{(results.tasks.reduce((a,b)=>a+b.idleTime, 0)).toFixed(1)}s</p>
            </div>
            <div className="hidden md:block">
              <p className="text-slate-500 text-xs font-bold uppercase mb-1">Interactions</p>
              <p className="text-lg font-bold">{results.tasks.reduce((a,b)=>a+b.clickCount + b.scrollEvents, 0)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Metric Comparison by Task</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                />
                <Bar dataKey="time" name="Time (s)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="clicks" name="Clicks" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Hesitation & Processing Time (Idle)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                />
                <Line type="monotone" dataKey="idle" name="Idle Time (s)" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 6, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button 
          className="flex items-center space-x-2 text-slate-400 hover:text-slate-600 transition-colors"
          onClick={() => window.print()}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
          <span className="text-sm font-semibold">Print Research Report</span>
        </button>
      </div>
    </div>
  );
};
