import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, count } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Book, Users, AlertCircle, Banknote, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalMembers: 0,
    activeBorrows: 0,
    overdueBooks: 0,
    totalFines: 0
  });
  const [loading, setLoading] = useState(true);

  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const usersSnap = await getDocs(query(collection(db, 'users'), where('role', '==', 'student')));
      const booksSnap = await getDocs(collection(db, 'books'));
      const activeBorrowsSnap = await getDocs(query(collection(db, 'borrowRecords'), where('status', '==', 'borrowed')));
      
      const now = new Date();
      let overdueCount = 0;
      activeBorrowsSnap.docs.forEach(doc => {
        const dueDate = new Date(doc.data().dueDate);
        if (dueDate < now) overdueCount++;
      });
      
      const finesSnap = await getDocs(query(collection(db, 'fines'), where('status', '==', 'unpaid')));
      let totalFinesAmount = 0;
      finesSnap.docs.forEach(doc => {
        totalFinesAmount += (doc.data().amount || 0);
      });
      
      setStats({
        totalBooks: booksSnap.size,
        totalMembers: usersSnap.size,
        activeBorrows: activeBorrowsSnap.size,
        overdueBooks: overdueCount,
        totalFines: totalFinesAmount
      });

      // Get recent borrows
      const recentBorrowsSnap = await getDocs(collection(db, 'borrowRecords'));
      const borrows = recentBorrowsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      borrows.sort((a, b) => new Date(b.borrowDate || 0).getTime() - new Date(a.borrowDate || 0).getTime());
      
      setRecentActivities(borrows.slice(0, 5).map(b => ({
        id: b.id,
        content: b.status === 'returned' ? 'Returned' : 'Borrowed',
        target: 'Book ID: ' + b.bookId,
        date: new Date(b.borrowDate).toLocaleDateString(),
        type: b.status
      })));
    } catch (error) {
      console.error("Error fetching stats", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const statCards = [
    { name: 'Total Books', value: stats.totalBooks, icon: Book },
    { name: 'Registered Students', value: stats.totalMembers, icon: Users },
    { name: 'Active Borrows', value: stats.activeBorrows, icon: RefreshCw },
    { name: 'Overdue Books', value: stats.overdueBooks, icon: AlertCircle },
    { name: 'Unpaid Fines', value: `$${stats.totalFines}`, icon: Banknote },
  ];

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-8 border-b border-[#E8E2D9] pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2C2926] tracking-tight">Overview</h1>
          <p className="mt-2 text-sm text-[#8C8479]">Library statistics and recent activities.</p>
        </div>
        <button onClick={fetchStats} className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-[#E8E2D9] rounded-lg shadow-sm text-[#4A5D4E] hover:bg-[#F5F2EE] transition-colors font-medium text-sm w-full sm:w-auto">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 mb-10">
        {statCards.map((stat) => (
          <div key={stat.name} className="bg-white rounded-xl border border-[#E8E2D9] p-6 shadow-[0_2px_10px_rgba(44,41,38,0.04)] transition-all hover:shadow-[0_4px_20px_rgba(44,41,38,0.08)] hover:-translate-y-1">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#F5F2EE] flex items-center justify-center text-[#4A5D4E]">
                <stat.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-[#8C8479] font-medium">{stat.name}</p>
                <p className="text-3xl font-serif font-bold text-[#2C2926] mt-1">{loading ? '...' : stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Recent Activity */}
        <div className="bg-white p-8 rounded-xl border border-[#E8E2D9] shadow-[0_2px_10px_rgba(44,41,38,0.04)]">
          <h2 className="text-xl font-serif font-bold text-[#2C2926] mb-6">Recent Activity</h2>
          <div className="flow-root">
            <ul className="-mb-8">
              {recentActivities.length === 0 ? (
                 <li className="text-sm text-[#8C8479] pb-8">No recent activity found.</li>
              ) : recentActivities.map((event, eventIdx) => (
                <li key={event.id}>
                  <div className="relative pb-8">
                    {eventIdx !== recentActivities.length - 1 ? (
                      <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-[#E8E2D9]" aria-hidden="true" />
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className="h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white bg-[#F5F2EE] text-[#4A5D4E]"> 
                          <div className="h-2 w-2 rounded-full bg-[#4A5D4E]" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                        <div>
                          <p className="text-sm text-[#8C8479]">
                            <span className="font-medium text-[#2C2926]">{event.content}</span>{' '}
                            {event.target}
                          </p>
                        </div>
                        <div className="text-right text-sm whitespace-nowrap text-[#8C8479]">
                          <time>{event.date}</time>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
