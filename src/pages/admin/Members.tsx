import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, doc, updateDoc, setDoc } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { db, firebaseConfig } from '../../lib/firebase';
import { Search, UserX, UserCheck, Shield, Plus, X, AlertCircle } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';

interface User {
  id: string;
  fullName: string;
  studentId: string;
  email: string;
  status: 'active' | 'suspended';
  role: string;
}

export default function Members() {
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', studentId: '', email: '', password: '' });
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'student'));
      const snap = await getDocs(q);
      const membersData = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setMembers(membersData);
    } catch (error) {
      console.error("Error fetching members", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const toggleStatus = async (member: User) => {
    const newStatus = member.status === 'active' ? 'suspended' : 'active';
    if (confirm(`Are you sure you want to ${newStatus === 'suspended' ? 'suspend' : 'activate'} ${member.fullName}?`)) {
      try {
        await updateDoc(doc(db, 'users', member.id), { status: newStatus });
        fetchMembers();
      } catch (error) {
        console.error("Error updating member status", error);
      }
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setActionLoading(true);
    
    try {
      // Create secondary app to prevent admin logout
      const secondaryApp = initializeApp(firebaseConfig, 'Secondary');
      const secondaryAuth = getAuth(secondaryApp);
      
      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, formData.email, formData.password);
      
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        fullName: formData.fullName,
        studentId: formData.studentId,
        email: formData.email,
        role: 'student',
        status: 'active',
        createdAt: new Date().toISOString()
      });
      
      await secondaryAuth.signOut();
      
      setIsDialogOpen(false);
      setFormData({ fullName: '', studentId: '', email: '', password: '' });
      fetchMembers();
    } catch (err: any) {
      setError(err.message || 'Failed to add member');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredMembers = members.filter(m => 
    m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 border-b border-[#E8E2D9] pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2C2926] tracking-tight">Member Management</h1>
          <p className="mt-2 text-sm text-[#8C8479]">Manage student accounts, view statuses, and control access.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button onClick={() => setIsDialogOpen(true)} className="inline-flex items-center justify-center rounded-lg bg-[#4A5D4E] px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#3D4C40] transition-colors focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:ring-offset-2 sm:w-auto">
            <Plus className="-ml-1 mr-2 h-5 w-5" /> Add Member
          </button>
        </div>
      </div>

      <div className="bg-white shadow-[0_2px_10px_rgba(44,41,38,0.04)] rounded-xl border border-[#E8E2D9] overflow-hidden">
        <div className="p-4 border-b border-[#E8E2D9] bg-[#FDFCFB]">
          <div className="relative rounded-md max-w-sm w-full">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-5 w-5 text-[#8C8479]" />
            </div>
            <input
              type="text"
              className="block w-full rounded-lg border-[#E8E2D9] pl-10 focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm py-2.5 border text-[#2C2926] bg-white placeholder-[#8C8479]"
              placeholder="Search by name, ID, or email"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#E8E2D9]">
            <thead className="bg-[#F5F2EE]">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-[#8C8479] uppercase tracking-wider">Student</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-[#8C8479] uppercase tracking-wider">Student ID</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-[#8C8479] uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-[#8C8479] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-[#E8E2D9]">
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-4 text-center text-sm text-[#8C8479]">Loading members...</td></tr>
              ) : filteredMembers.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-4 text-center text-sm text-[#8C8479]">No members found.</td></tr>
              ) : filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-[#FDFCFB] transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0 bg-[#F5F2EE] rounded-full flex items-center justify-center text-[#4A5D4E] font-bold">
                        {member.fullName.charAt(0)}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-bold text-[#2C2926]">{member.fullName}</div>
                        <div className="text-sm text-[#8C8479] font-medium">{member.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#8C8479] font-bold">{member.studentId}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${member.status === 'active' ? 'bg-[#F5F2EE] text-[#4A5D4E]' : 'bg-red-50 text-red-700'}`}>
                      {member.status === 'active' ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={() => toggleStatus(member)} 
                      className={`inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-bold rounded-lg shadow-sm text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${member.status === 'active' ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' : 'bg-[#4A5D4E] hover:bg-[#3D4C40] focus:ring-[#4A5D4E]'}`}
                    >
                      {member.status === 'active' ? <><UserX className="mr-1.5 h-4 w-4" /> Suspend</> : <><UserCheck className="mr-1.5 h-4 w-4" /> Activate</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-[#2C2926]/40 z-50 backdrop-blur-sm transition-opacity" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-6 w-full max-w-md shadow-[0_8px_30px_rgba(44,41,38,0.12)] z-50 border border-[#E8E2D9]">
            <div className="flex justify-between items-center mb-6 border-b border-[#E8E2D9] pb-4">
              <Dialog.Title className="text-xl font-serif font-bold text-[#2C2926]">Add New Member</Dialog.Title>
              <Dialog.Close className="text-[#8C8479] hover:text-[#2C2926] transition-colors"><X className="h-5 w-5" /></Dialog.Close>
            </div>
            
            <form onSubmit={handleAddMember} className="space-y-4">
              {error && (
                <div className="bg-[#FDFCFB] border border-red-200 p-3 rounded-lg flex items-start">
                  <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                  <p className="text-sm text-red-700 font-medium">{error}</p>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-bold text-[#2C2926]">Full Name</label>
                <input type="text" required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="mt-1 block w-full rounded-lg border-[#E8E2D9] shadow-sm focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm border p-2.5 bg-[#FDFCFB] text-[#2C2926]" />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-[#2C2926]">Student ID</label>
                <input type="text" required value={formData.studentId} onChange={e => setFormData({...formData, studentId: e.target.value})} className="mt-1 block w-full rounded-lg border-[#E8E2D9] shadow-sm focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm border p-2.5 bg-[#FDFCFB] text-[#2C2926]" />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#2C2926]">Email Address</label>
                <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="mt-1 block w-full rounded-lg border-[#E8E2D9] shadow-sm focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm border p-2.5 bg-[#FDFCFB] text-[#2C2926]" />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#2C2926]">Temporary Password</label>
                <input type="password" required minLength={6} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="mt-1 block w-full rounded-lg border-[#E8E2D9] shadow-sm focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm border p-2.5 bg-[#FDFCFB] text-[#2C2926]" />
              </div>
              
              <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-[#E8E2D9]">
                <Dialog.Close className="px-4 py-2.5 bg-[#F5F2EE] text-[#4A5D4E] font-bold rounded-lg hover:bg-[#E8E2D9] transition-colors" type="button">Cancel</Dialog.Close>
                <button type="submit" disabled={actionLoading} className="px-4 py-2.5 bg-[#4A5D4E] text-white font-bold rounded-lg hover:bg-[#3D4C40] transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
                  {actionLoading ? 'Adding...' : 'Add Member'}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
