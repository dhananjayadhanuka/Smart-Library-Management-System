import { useState, useEffect } from 'react';
import React from 'react';
import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../lib/auth';
import { Search as SearchIcon, Book, CheckCircle, Clock, Bot } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';

interface BookItem {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  availableCopies: number;
}

export default function Search() {
  const { user } = useAuth();
  const [books, setBooks] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const snap = await getDocs(collection(db, 'books'));
        const booksData = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as BookItem));
        setBooks(booksData);
      } catch (error) {
        console.error("Error fetching books", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, []);

  const handleBorrow = async () => {
    if (!selectedBook || !user) return;
    setActionLoading(true);
    try {
      // In a real app, this should be a transaction to decrement availableCopies
      // and create a borrow record simultaneously.
      await addDoc(collection(db, 'borrowRecords'), {
        bookId: selectedBook.id,
        bookTitle: selectedBook.title,
        userId: user.uid,
        status: 'pending_approval',
        requestDate: new Date().toISOString()
      });
      alert('Borrow request sent to Admin!');
      setSelectedBook(null);
    } catch (error) {
      console.error("Error requesting book", error);
      alert('Failed to send request');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      <div className="mb-8 border-b border-[#E8E2D9] pb-6">
        <h1 className="text-3xl font-serif font-bold text-[#2C2926] tracking-tight">Search Library</h1>
        <p className="mt-2 text-sm text-[#8C8479]">Find books by title, author, or category.</p>
      </div>

      <div className="bg-white rounded-xl shadow-[0_2px_10px_rgba(44,41,38,0.04)] border border-[#E8E2D9] p-2 mb-10 flex items-center transition-all focus-within:shadow-[0_4px_20px_rgba(44,41,38,0.08)] focus-within:border-[#4A5D4E]">
        <div className="pl-4 pr-3 text-[#8C8479]">
          <SearchIcon className="h-6 w-6" />
        </div>
        <input
          type="text"
          className="w-full py-3 px-2 text-lg text-[#2C2926] placeholder-[#8C8479] bg-transparent focus:outline-none"
          placeholder="What do you want to read?"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-20 text-[#8C8479] font-medium">Loading library catalog...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBooks.map((book) => (
            <div key={book.id} className="bg-white rounded-xl border border-[#E8E2D9] shadow-[0_2px_10px_rgba(44,41,38,0.04)] overflow-hidden flex flex-col hover:shadow-[0_4px_20px_rgba(44,41,38,0.08)] hover:-translate-y-1 transition-all cursor-pointer group" onClick={() => setSelectedBook(book)}>
              <div className="h-48 bg-[#F5F2EE] flex items-center justify-center border-b border-[#E8E2D9] relative overflow-hidden">
                <Book className="h-16 w-16 text-[#E8E2D9] group-hover:scale-110 transition-transform duration-500" />
                {book.availableCopies > 0 ? (
                  <span className="absolute top-4 right-4 inline-flex items-center px-2.5 py-1 rounded text-[10px] font-bold bg-white text-[#4A5D4E] shadow-sm uppercase tracking-wider">
                    Available
                  </span>
                ) : (
                  <span className="absolute top-4 right-4 inline-flex items-center px-2.5 py-1 rounded text-[10px] font-bold bg-white text-red-600 shadow-sm uppercase tracking-wider">
                    Waitlist
                  </span>
                )}
              </div>
              <div className="p-6 flex-1 flex flex-col bg-[#FDFCFB]">
                <span className="text-[10px] font-bold text-[#8C8479] uppercase tracking-wider mb-2">{book.category}</span>
                <h3 className="text-lg font-serif font-bold text-[#2C2926] line-clamp-2 mb-1 group-hover:text-[#4A5D4E] transition-colors">{book.title}</h3>
                <p className="text-sm text-[#8C8479] mb-4 font-medium">{book.author}</p>
                <div className="mt-auto pt-4 border-t border-[#E8E2D9]">
                  <p className="text-xs text-[#8C8479] font-medium">ISBN: {book.isbn}</p>
                </div>
              </div>
            </div>
          ))}
          {filteredBooks.length === 0 && (
            <div className="col-span-full text-center py-20 text-[#8C8479] font-medium">
              No books found matching your search.
            </div>
          )}
        </div>
      )}

      {/* Book Details Modal */}
      <Dialog.Root open={!!selectedBook} onOpenChange={(open) => !open && setSelectedBook(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-[#2C2926]/40 backdrop-blur-sm z-50 transition-opacity" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl p-0 w-full max-w-lg shadow-[0_8px_30px_rgba(44,41,38,0.12)] z-50 overflow-hidden border border-[#E8E2D9]">
            {selectedBook && (
              <>
                <div className="h-32 bg-[#4A5D4E] relative"></div>
                <div className="px-8 pb-8 -mt-16 relative bg-[#FDFCFB]">
                  <div className="h-32 w-24 bg-[#F5F2EE] rounded-lg shadow-sm border-4 border-white flex items-center justify-center mb-6">
                    <Book className="h-10 w-10 text-[#4A5D4E]" />
                  </div>
                  <h2 className="text-2xl font-serif font-bold text-[#2C2926] mb-1">{selectedBook.title}</h2>
                  <p className="text-lg text-[#8C8479] mb-8 font-medium">{selectedBook.author}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-white p-4 rounded-xl border border-[#E8E2D9] shadow-sm">
                      <p className="text-[10px] text-[#8C8479] mb-1 uppercase tracking-wider font-bold">Category</p>
                      <p className="font-bold text-[#2C2926]">{selectedBook.category}</p>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-[#E8E2D9] shadow-sm">
                      <p className="text-[10px] text-[#8C8479] mb-1 uppercase tracking-wider font-bold">Status</p>
                      <p className={`font-bold ${selectedBook.availableCopies > 0 ? 'text-[#4A5D4E]' : 'text-red-600'}`}>
                        {selectedBook.availableCopies > 0 ? `${selectedBook.availableCopies} Available` : 'Currently Unavailable'}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button className="flex-1 py-3 px-4 bg-[#F5F2EE] text-[#4A5D4E] font-bold rounded-xl hover:bg-[#E8E2D9] transition-colors" onClick={() => setSelectedBook(null)}>
                      Cancel
                    </button>
                    {selectedBook.availableCopies > 0 ? (
                      <button 
                        onClick={handleBorrow}
                        disabled={actionLoading}
                        className="flex-1 py-3 px-4 bg-[#4A5D4E] text-white font-bold rounded-xl hover:bg-[#3D4C40] transition-colors flex items-center justify-center disabled:opacity-70 shadow-sm"
                      >
                        {actionLoading ? 'Requesting...' : <><CheckCircle className="w-5 h-5 mr-2" /> Request Borrow</>}
                      </button>
                    ) : (
                      <button className="flex-1 py-3 px-4 bg-[#2C2926] text-white font-bold rounded-xl hover:bg-black transition-colors flex items-center justify-center shadow-sm">
                        <Clock className="w-5 h-5 mr-2" /> Reserve
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
