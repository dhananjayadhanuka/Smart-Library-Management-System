import { useState, useEffect } from 'react';
import React from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../lib/auth';
import { BookOpen, Clock, AlertTriangle, BookMarked, Search, Bot } from 'lucide-react';
import { Link } from 'react-router';

export default function StudentDashboard() {
  const { userData, user } = useAuth();
  
  const [stats, setStats] = useState({
    borrowed: 0,
    overdue: 0,
    fines: 0
  });

  const [recommendations, setRecommendations] = useState<any[]>([]);

  const fetchStats = async () => {
    if (!user) return;
    try {
      const borrowsQuery = query(collection(db, 'borrowRecords'), where('userId', '==', user.uid), where('status', '==', 'borrowed'));
      const borrowsSnap = await getDocs(borrowsQuery);
      
      let overdueCount = 0;
      const now = new Date();
      borrowsSnap.forEach(doc => {
        const dueDate = new Date(doc.data().dueDate);
        if (dueDate < now) overdueCount++;
      });
      
      const finesQuery = query(collection(db, 'fines'), where('userId', '==', user.uid), where('status', '==', 'unpaid'));
      const finesSnap = await getDocs(finesQuery);
      
      let totalFines = 0;
      finesSnap.forEach(doc => {
        totalFines += doc.data().amount || 0;
      });

      setStats({
        borrowed: borrowsSnap.size,
        overdue: overdueCount,
        fines: totalFines
      });
      
      // Fetch 3 books for recommendations
      const booksSnap = await getDocs(collection(db, 'books'));
      const booksData = booksSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Just take first 3 for now
      setRecommendations(booksData.slice(0, 3));
    } catch (error) {
      console.error("Error fetching stats", error);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [user]);

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      <div className="mb-8 border-b border-[#E8E2D9] pb-6">
        <h1 className="text-3xl font-serif font-bold text-[#2C2926] tracking-tight">Welcome back, {userData?.fullName?.split(' ')[0]}</h1>
        <p className="mt-2 text-sm text-[#8C8479]">Here's what's happening with your library account today.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-10">
        <div className="bg-white rounded-xl border border-[#E8E2D9] shadow-[0_2px_10px_rgba(44,41,38,0.04)] overflow-hidden flex flex-col transition-all hover:shadow-[0_4px_20px_rgba(44,41,38,0.08)] hover:-translate-y-1">
          <div className="p-6 flex-1">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#F5F2EE] flex items-center justify-center text-[#4A5D4E]">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-[#8C8479] font-medium">Currently Borrowed</p>
                <div className="text-3xl font-serif font-bold text-[#2C2926] mt-1">{stats.borrowed}</div>
              </div>
            </div>
          </div>
          <div className="bg-[#F5F2EE] px-6 py-3 border-t border-[#E8E2D9]">
            <Link to="/student/books" className="text-sm font-bold text-[#4A5D4E] hover:text-[#2C2926] transition-colors">View all borrowed books &rarr;</Link>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D9] shadow-[0_2px_10px_rgba(44,41,38,0.04)] overflow-hidden flex flex-col transition-all hover:shadow-[0_4px_20px_rgba(44,41,38,0.08)] hover:-translate-y-1">
          <div className="p-6 flex-1">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#F5F2EE] flex items-center justify-center text-[#4A5D4E]">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-[#8C8479] font-medium">Overdue Books</p>
                <div className="text-3xl font-serif font-bold text-[#2C2926] mt-1">{stats.overdue}</div>
              </div>
            </div>
          </div>
          <div className="bg-[#F5F2EE] px-6 py-3 border-t border-[#E8E2D9]">
            <Link to="/student/books" className="text-sm font-bold text-[#4A5D4E] hover:text-[#2C2926] transition-colors">Check due dates &rarr;</Link>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D9] shadow-[0_2px_10px_rgba(44,41,38,0.04)] overflow-hidden flex flex-col transition-all hover:shadow-[0_4px_20px_rgba(44,41,38,0.08)] hover:-translate-y-1">
          <div className="p-6 flex-1">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#F5F2EE] flex items-center justify-center text-[#4A5D4E]">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-[#8C8479] font-medium">Unpaid Fines</p>
                <div className="text-3xl font-serif font-bold text-[#2C2926] mt-1">${stats.fines.toFixed(2)}</div>
              </div>
            </div>
          </div>
          <div className="bg-[#F5F2EE] px-6 py-3 border-t border-[#E8E2D9]">
            <Link to="/student/books" className="text-sm font-bold text-[#4A5D4E] hover:text-[#2C2926] transition-colors">Pay fines &rarr;</Link>
          </div>
        </div>
      </div>

      <div className="mb-10">
        <div className="bg-[#4A5D4E] rounded-2xl p-8 relative overflow-hidden flex flex-col justify-center min-h-[200px]">
          <div className="relative z-10 max-w-lg">
            <h2 className="text-2xl font-serif font-bold text-white mb-3">Not sure what to read next?</h2>
            <p className="text-[#E8E2D9] mb-6 leading-relaxed">Our new AI Library Assistant can recommend books based on your classes, interests, and past reads.</p>
            <Link to="/student/ai" className="bg-[#FDFCFB] text-[#4A5D4E] px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-[#F5F2EE] transition-colors shadow-sm inline-flex items-center gap-2">
              Chat with Assistant
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-1/4 translate-y-1/4 pointer-events-none">
            <Bot size={240} />
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-6">
          <BookMarked className="h-5 w-5 text-[#4A5D4E]" /> 
          <h2 className="text-xl font-serif font-bold text-[#2C2926]">Recommended for You</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.map(book => (
            <div key={book.id} className="bg-white rounded-xl border border-[#E8E2D9] shadow-[0_2px_10px_rgba(44,41,38,0.04)] p-6 flex flex-col h-full hover:shadow-[0_4px_20px_rgba(44,41,38,0.08)] transition-all">
              <div className="flex-1">
                <span className="inline-flex items-center px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-[#F5F2EE] text-[#4A5D4E] mb-4">
                  {book.category}
                </span>
                <h3 className="text-lg font-serif font-bold text-[#2C2926] line-clamp-2 mb-1">{book.title}</h3>
                <p className="text-sm text-[#8C8479] mb-6 font-medium">{book.author}</p>
              </div>
              <Link to={`/student/search?q=${encodeURIComponent(book.title)}`} className="w-full flex items-center justify-center px-4 py-2 border border-[#E8E2D9] rounded-lg shadow-sm text-sm font-bold text-[#4A5D4E] bg-white hover:bg-[#F5F2EE] transition-colors">
                <Search className="h-4 w-4 mr-2" /> Find Book
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
