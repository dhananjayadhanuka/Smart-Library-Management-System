import { useState } from 'react';
import React from 'react';
import { useNavigate, Link } from 'react-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { BookOpen, AlertCircle } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';

export default function Login() {
  const navigate = useNavigate();
  const { user, userData, loading: authLoading } = useAuth();
  
  React.useEffect(() => {
    if (!authLoading && user && userData) {
      navigate(userData.role === 'admin' ? '/admin' : '/student', { replace: true });
    }
  }, [user, userData, authLoading, navigate]);

  const [mode, setMode] = useState<'student' | 'admin'>('student');
  const [identifier, setIdentifier] = useState(''); // Email for Admin, Student ID for Student
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let emailToUse = identifier;

      await signInWithEmailAndPassword(auth, emailToUse, password);
      // ProtectedRoute will redirect based on role
      navigate('/'); 
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="bg-[#F5F2EE] p-4 rounded-full border-2 border-[#E8E2D9] shadow-sm text-[#4A5D4E]">
            <BookOpen className="h-10 w-10" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-4xl font-serif font-bold text-[#2C2926] tracking-tight">
          SmartLibrary
        </h2>
        <p className="mt-2 text-center text-sm text-[#8C8479]">
          Welcome back. Please sign in to your account.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-[0_4px_20px_rgba(44,41,38,0.08)] sm:rounded-2xl sm:px-10 border border-[#E8E2D9]">
          
          <Tabs.Root value={mode} onValueChange={(v) => { setMode(v as any); setIdentifier(''); setError(''); }}>
            <Tabs.List className="flex rounded-lg bg-[#F5F2EE] p-1 mb-8 border border-[#E8E2D9]">
              <Tabs.Trigger 
                value="student" 
                className={`flex-1 rounded-md py-2.5 text-sm font-bold transition-all ${mode === 'student' ? 'bg-white text-[#4A5D4E] shadow-sm' : 'text-[#8C8479] hover:text-[#4A5D4E]'}`}
              >
                Student
              </Tabs.Trigger>
              <Tabs.Trigger 
                value="admin" 
                className={`flex-1 rounded-md py-2.5 text-sm font-bold transition-all ${mode === 'admin' ? 'bg-white text-[#4A5D4E] shadow-sm' : 'text-[#8C8479] hover:text-[#4A5D4E]'}`}
              >
                Admin
              </Tabs.Trigger>
            </Tabs.List>

            <form onSubmit={handleLogin} className="space-y-6">
              {error && (
                <div className="bg-[#FDFCFB] border border-red-200 p-4 rounded-lg flex items-start">
                  <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                  <p className="text-sm text-red-700 font-medium">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-[#2C2926]">
                  {mode === 'student' ? 'Student Email' : 'Admin Email'}
                </label>
                <div className="mt-1">
                  <input
                    type="email"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="appearance-none block w-full px-3 py-3 border border-[#E8E2D9] rounded-lg shadow-sm placeholder-[#8C8479] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:border-[#4A5D4E] sm:text-sm transition-colors text-[#2C2926] bg-[#FDFCFB]"
                    placeholder={mode === 'student' ? 'student@example.com' : 'admin@example.com'}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#2C2926]">
                  Password
                </label>
                <div className="mt-1">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="appearance-none block w-full px-3 py-3 border border-[#E8E2D9] rounded-lg shadow-sm placeholder-[#8C8479] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:border-[#4A5D4E] sm:text-sm transition-colors text-[#2C2926] bg-[#FDFCFB]"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-[#4A5D4E] hover:bg-[#3D4C40] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4A5D4E] transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? 'Signing in...' : 'Sign in'}
                </button>
              </div>
            </form>
          </Tabs.Root>

          {mode === 'student' && (
            <div className="mt-8 text-center border-t border-[#E8E2D9] pt-6">
              <p className="text-sm text-[#8C8479]">
                Don't have an account?{' '}
                <Link to="/register" className="font-bold text-[#4A5D4E] hover:text-[#3D4C40] transition-colors">
                  Register here
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
