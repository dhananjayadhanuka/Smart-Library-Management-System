/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import React from 'react';
import { AuthProvider, useAuth } from './lib/auth';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import Books from './pages/admin/Books';
import Members from './pages/admin/Members';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';
import StudentLayout from './pages/student/StudentLayout';
import StudentDashboard from './pages/student/Dashboard';
import Search from './pages/student/Search';
import StudentBooks from './pages/student/Books';
import AiAssistant from './pages/student/AiAssistant';
import { BookOpen } from 'lucide-react';

const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole?: 'admin' | 'student' }) => {
  const { user, userData, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#FDFCFB]"><BookOpen className="w-8 h-8 animate-pulse text-[#4A5D4E]" /></div>;
  }

  if (!user || !userData) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && userData.role !== allowedRole) {
    return <Navigate to={userData.role === 'admin' ? '/admin' : '/student'} replace />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/admin" element={
            <ProtectedRoute allowedRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="books" element={<Books />} />
            <Route path="members" element={<Members />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="/student" element={
            <ProtectedRoute allowedRole="student">
              <StudentLayout />
            </ProtectedRoute>
          }>
            <Route index element={<StudentDashboard />} />
            <Route path="search" element={<Search />} />
            <Route path="books" element={<StudentBooks />} />
            <Route path="ai" element={<AiAssistant />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
