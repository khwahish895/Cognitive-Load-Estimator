
import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface AuthProps {
  onAuth: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuth }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const getUsers = (): any[] => {
    return JSON.parse(localStorage.getItem('app_users') || '[]');
  };

  const saveUser = (user: any) => {
    const users = getUsers();
    users.push(user);
    localStorage.setItem('app_users', JSON.stringify(users));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const users = getUsers();

    if (isLogin) {
      const userMatch = users.find(u => u.email === email);
      if (!userMatch) {
        setError("Account not found. Please register first.");
        return;
      }
      if (userMatch.password !== password) {
        setError("Incorrect password. Please try again.");
        return;
      }
      onAuth({ id: userMatch.id, email: userMatch.email, name: userMatch.name });
    } else {
      const userExists = users.some(u => u.email === email);
      if (userExists) {
        setError("An account with this email already exists.");
        return;
      }
      
      const newUser = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        password,
        name: name || email.split('@')[0]
      };
      saveUser(newUser);
      setError(null);
      // Automatically log in after registration
      onAuth({ id: newUser.id, email: newUser.email, name: newUser.name });
    }
  };

  return (
    <div className="max-w-md w-full mx-auto mt-20 p-8 bg-white rounded-2xl shadow-sm border border-slate-100 animate-in fade-in zoom-in duration-300">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">
        {isLogin ? 'Sign In' : 'Create Account'}
      </h2>
      
      {error && (
        <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-center space-x-2">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Full Name</label>
            <input 
              type="text" 
              required
              className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
            />
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Email Address</label>
          <input 
            type="email" 
            required
            className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Password</label>
          <input 
            type="password" 
            required
            className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>
        <button 
          type="submit"
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-md shadow-blue-200 mt-4 active:scale-[0.98]"
        >
          {isLogin ? 'Sign In' : 'Register Now'}
        </button>
      </form>
      
      <div className="mt-6 text-center text-sm text-slate-500">
        {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
        <button 
          onClick={() => {
            setIsLogin(!isLogin);
            setError(null);
          }}
          className="text-blue-600 font-semibold hover:underline"
        >
          {isLogin ? 'Register' : 'Login'}
        </button>
      </div>
    </div>
  );
};
