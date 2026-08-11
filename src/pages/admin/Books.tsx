import { useState, useEffect } from 'react';
import React from 'react';
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Plus, Search, Edit2, Trash2, X, Book as BookIcon } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';

interface BookType {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
}

export default function Books() {
  const [books, setBooks] = useState<BookType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '', author: '', isbn: '', category: '', totalCopies: 1, availableCopies: 1
  });

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'books'));
      const booksData = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as BookType));
      setBooks(booksData);
    } catch (error) {
      console.error("Error fetching books", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, 'books', editingId), formData);
      } else {
        await addDoc(collection(db, 'books'), formData);
      }
      setIsDialogOpen(false);
      fetchBooks();
    } catch (error) {
      console.error("Error saving book", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this book?")) {
      try {
        await deleteDoc(doc(db, 'books', id));
        fetchBooks();
      } catch (error) {
        console.error("Error deleting book", error);
      }
    }
  };

  const openNew = () => {
    setEditingId(null);
    setFormData({ title: '', author: '', isbn: '', category: '', totalCopies: 1, availableCopies: 1 });
    setIsDialogOpen(true);
  };

  const openEdit = (book: BookType) => {
    setEditingId(book.id);
    setFormData({
      title: book.title, author: book.author, isbn: book.isbn, 
      category: book.category, totalCopies: book.totalCopies, availableCopies: book.availableCopies
    });
    setIsDialogOpen(true);
  };

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.isbn.includes(searchTerm)
  );

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 border-b border-[#E8E2D9] pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2C2926] tracking-tight">Books Management</h1>
          <p className="mt-2 text-sm text-[#8C8479]">A list of all books in the library inventory.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button onClick={openNew} className="inline-flex items-center justify-center rounded-lg bg-[#4A5D4E] px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#3D4C40] transition-colors focus:outline-none focus:ring-2 focus:ring-[#4A5D4E] focus:ring-offset-2 sm:w-auto">
            <Plus className="-ml-1 mr-2 h-5 w-5" /> Add Book
          </button>
        </div>
      </div>

      <div className="bg-white shadow-[0_2px_10px_rgba(44,41,38,0.04)] rounded-xl border border-[#E8E2D9] overflow-hidden">
        <div className="p-4 border-b border-[#E8E2D9] bg-[#FDFCFB] flex items-center justify-between">
          <div className="relative rounded-md max-w-sm w-full">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-5 w-5 text-[#8C8479]" />
            </div>
            <input
              type="text"
              className="block w-full rounded-lg border-[#E8E2D9] pl-10 focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm py-2.5 border text-[#2C2926] bg-white placeholder-[#8C8479]"
              placeholder="Search by title, author, or ISBN"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#E8E2D9]">
            <thead className="bg-[#F5F2EE]">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-[#8C8479] uppercase tracking-wider">Title & Author</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-[#8C8479] uppercase tracking-wider">ISBN</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-[#8C8479] uppercase tracking-wider">Category</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-[#8C8479] uppercase tracking-wider">Availability</th>
                <th scope="col" className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-[#E8E2D9]">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-4 text-center text-sm text-[#8C8479]">Loading books...</td></tr>
              ) : filteredBooks.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-4 text-center text-sm text-[#8C8479]">No books found.</td></tr>
              ) : filteredBooks.map((book) => (
                <tr key={book.id} className="hover:bg-[#FDFCFB] transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-8 flex-shrink-0 bg-[#F5F2EE] rounded flex items-center justify-center text-[#4A5D4E]">
                        <BookIcon className="h-5 w-5" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-bold text-[#2C2926]">{book.title}</div>
                        <div className="text-sm text-[#8C8479]">{book.author}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#8C8479]">{book.isbn}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-[#F5F2EE] text-[#4A5D4E]">
                      {book.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#8C8479]">
                    <span className={`font-bold ${book.availableCopies > 0 ? 'text-[#4A5D4E]' : 'text-red-600'}`}>
                      {book.availableCopies}
                    </span>
                    {' / '}{book.totalCopies}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => openEdit(book)} className="text-[#8C8479] hover:text-[#4A5D4E] mr-4 transition-colors">
                      <Edit2 className="h-4 w-4 inline" />
                    </button>
                    <button onClick={() => handleDelete(book.id)} className="text-[#8C8479] hover:text-red-600 transition-colors">
                      <Trash2 className="h-4 w-4 inline" />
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
              <Dialog.Title className="text-xl font-serif font-bold text-[#2C2926]">{editingId ? 'Edit Book' : 'Add New Book'}</Dialog.Title>
              <Dialog.Close className="text-[#8C8479] hover:text-[#2C2926] transition-colors"><X className="h-5 w-5" /></Dialog.Close>
            </div>
            
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#2C2926]">Title</label>
                <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="mt-1 block w-full rounded-lg border-[#E8E2D9] shadow-sm focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm border p-2.5 bg-[#FDFCFB] text-[#2C2926]" />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#2C2926]">Author</label>
                <input type="text" required value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} className="mt-1 block w-full rounded-lg border-[#E8E2D9] shadow-sm focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm border p-2.5 bg-[#FDFCFB] text-[#2C2926]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-[#2C2926]">ISBN</label>
                  <input type="text" required value={formData.isbn} onChange={e => setFormData({...formData, isbn: e.target.value})} className="mt-1 block w-full rounded-lg border-[#E8E2D9] shadow-sm focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm border p-2.5 bg-[#FDFCFB] text-[#2C2926]" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[#2C2926]">Category</label>
                  <input type="text" required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="mt-1 block w-full rounded-lg border-[#E8E2D9] shadow-sm focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm border p-2.5 bg-[#FDFCFB] text-[#2C2926]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-[#2C2926]">Total Copies</label>
                  <input type="number" min={1} required value={formData.totalCopies} onChange={e => setFormData({...formData, totalCopies: parseInt(e.target.value)})} className="mt-1 block w-full rounded-lg border-[#E8E2D9] shadow-sm focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm border p-2.5 bg-[#FDFCFB] text-[#2C2926]" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[#2C2926]">Available</label>
                  <input type="number" min={0} max={formData.totalCopies} required value={formData.availableCopies} onChange={e => setFormData({...formData, availableCopies: parseInt(e.target.value)})} className="mt-1 block w-full rounded-lg border-[#E8E2D9] shadow-sm focus:border-[#4A5D4E] focus:ring-[#4A5D4E] sm:text-sm border p-2.5 bg-[#FDFCFB] text-[#2C2926]" />
                </div>
              </div>
              
              <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-[#E8E2D9]">
                <Dialog.Close className="px-4 py-2.5 bg-[#F5F2EE] text-[#4A5D4E] font-bold rounded-lg hover:bg-[#E8E2D9] transition-colors">Cancel</Dialog.Close>
                <button type="submit" className="px-4 py-2.5 bg-[#4A5D4E] text-white font-bold rounded-lg hover:bg-[#3D4C40] transition-colors">Save Book</button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}
