import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../lib/auth';
import { Book, Clock, AlertTriangle } from 'lucide-react';

interface BorrowRecord {
  id: string;
  bookTitle: string;
  requestDate: string;
  status: string;
}

export default function StudentBooks() {
  const { user } = useAuth();
  const [records, setRecords] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecords = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const q = query(collection(db, 'borrowRecords'), where('userId', '==', user.uid));
        const snap = await getDocs(q);
        const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as BorrowRecord));
        setRecords(data);
      } catch (error) {
        console.error("Error fetching records", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecords();
  }, [user]);

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      <div className="mb-8 border-b border-[#E8E2D9] pb-6">
        <h1 className="text-3xl font-serif font-bold text-[#2C2926] tracking-tight">My Books</h1>
        <p className="mt-2 text-sm text-[#8C8479]">View your current borrows, reservations, and history.</p>
      </div>

      <div className="bg-white shadow-[0_2px_10px_rgba(44,41,38,0.04)] rounded-xl border border-[#E8E2D9] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#E8E2D9]">
            <thead className="bg-[#F5F2EE]">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-[#8C8479] uppercase tracking-wider">Book</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-[#8C8479] uppercase tracking-wider">Date Requested</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-[#8C8479] uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D9] bg-white">
              {loading ? (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-[#8C8479] font-medium">Loading your books...</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-[#8C8479] font-medium">You don't have any book records yet.</td></tr>
              ) : records.map((record) => (
                <tr key={record.id} className="hover:bg-[#FDFCFB] transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-8 bg-[#F5F2EE] rounded flex items-center justify-center mr-4 text-[#4A5D4E]">
                        <Book className="h-5 w-5" />
                      </div>
                      <span className="font-bold text-[#2C2926]">{record.bookTitle}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#8C8479]">
                    {new Date(record.requestDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {record.status === 'pending_approval' ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded text-[10px] font-bold bg-[#E8E2D9] text-[#2C2926] uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5 mr-1.5" /> Pending Approval
                      </span>
                    ) : record.status === 'borrowed' ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded text-[10px] font-bold bg-[#4A5D4E] text-white uppercase tracking-wider">
                        Currently Borrowed
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded text-[10px] font-bold bg-[#F5F2EE] text-[#8C8479] uppercase tracking-wider">
                        {record.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
