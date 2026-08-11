import { useState } from 'react';
import React from 'react';
import { useNavigate, Link } from 'react-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { BookOpen, AlertCircle } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const { user, userData, loading: authLoading } = useAuth();
  
  React.useEffect(() => {
    if (!authLoading && user && userData) {
      navigate(userData.role === 'admin' ? '/admin' : '/student', { replace: true });
    }
  }, [user, userData, authLoading, navigate]);

  const [formData, setFormData] = useState({
    fullName: '',
    studentId: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      // Check if admin email is trying to register as a student. If it's the admin email, we set role to admin.
      const isAdminEmail = formData.email === 'dhananjayadhanuka460@gmail.com';
      const role = isAdminEmail ? 'admin' : 'student';

      // 1. Create Auth User
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      
      // 2. Create Firestore User Document
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        fullName: formData.fullName,
        studentId: formData.studentId,
        email: formData.email,
        role: role,
        status: 'active',
        createdAt: new Date().toISOString()
      });

      navigate('/'); // App will handle redirecting to proper dashboard
    } catch (err: any) {
      setError(err.message || 'Failed to register account');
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
          Student Registration
        </h2>
        <p className="mt-2 text-center text-sm text-[#8C8479]">
          Create your library account to borrow books and more.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-[0_4px_20px_rgba(44,41,38,0.08)] sm:rounded-2xl sm:px-10 border border-[#E8E2D9]">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-[#FDFCFB] border border-red-200 p-4 rounded-lg flex items-start">
                <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-[#2C2926]">Full Name</label>
              <input
                type="text" required
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className="mt-1 appearance-none block w-full px-3 py-3 border border-[#E8E2D9] rounded-lg shadow-sm placeholder-[#8C8479] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:border-[#4A5D4E] sm:text-sm transition-colors text-[#2C2926] bg-[#FDFCFB]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#2C2926]">Student ID</label>
              <input
                type="text" required
                placeholder="e.g. 2021/ICTS/01"
                value={formData.studentId}
                onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                className="mt-1 appearance-none block w-full px-3 py-3 border border-[#E8E2D9] rounded-lg shadow-sm placeholder-[#8C8479] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:border-[#4A5D4E] sm:text-sm transition-colors text-[#2C2926] bg-[#FDFCFB]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#2C2926]">Email Address</label>
              <input
                type="email" required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="mt-1 appearance-none block w-full px-3 py-3 border border-[#E8E2D9] rounded-lg shadow-sm placeholder-[#8C8479] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:border-[#4A5D4E] sm:text-sm transition-colors text-[#2C2926] bg-[#FDFCFB]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#2C2926]">Password</label>
              <input
                type="password" required minLength={6}
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="mt-1 appearance-none block w-full px-3 py-3 border border-[#E8E2D9] rounded-lg shadow-sm placeholder-[#8C8479] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:border-[#4A5D4E] sm:text-sm transition-colors text-[#2C2926] bg-[#FDFCFB]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#2C2926]">Confirm Password</label>
              <input
                type="password" required minLength={6}
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                className="mt-1 appearance-none block w-full px-3 py-3 border border-[#E8E2D9] rounded-lg shadow-sm placeholder-[#8C8479] focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:border-[#4A5D4E] sm:text-sm transition-colors text-[#2C2926] bg-[#FDFCFB]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-[#4A5D4E] hover:bg-[#3D4C40] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4A5D4E] transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? 'Registering...' : 'Register Account'}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center border-t border-[#E8E2D9] pt-6">
            <p className="text-sm text-[#8C8479]">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#4A5D4E] hover:text-[#3D4C40] transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
