import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { useAuth } from '../../lib/auth';
import { LayoutDashboard, Book, Users, Bell, Search, Menu, X, LogOut, FileText, Settings } from 'lucide-react';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { userData } = useAuth();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Books', href: '/admin/books', icon: Book },
    { name: 'Members', href: '/admin/members', icon: Users },
    { name: 'Reports', href: '/admin/reports', icon: FileText },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="h-full w-full flex overflow-hidden bg-[#FDFCFB]">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 flex z-40 md:hidden ${sidebarOpen ? '' : 'pointer-events-none'}`}>
        <div className={`fixed inset-0 bg-[#2C2926] bg-opacity-75 transition-opacity duration-300 ease-linear ${sidebarOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setSidebarOpen(false)}></div>
        <div className={`relative flex-1 flex flex-col max-w-xs w-full bg-[#F5F2EE] border-r border-[#E8E2D9] transition ease-in-out duration-300 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#4A5D4E]" onClick={() => setSidebarOpen(false)}>
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex-shrink-0 flex items-center px-6 border-b border-[#E8E2D9] pb-6 mb-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#4A5D4E] rounded flex items-center justify-center text-white font-serif italic text-xl">
                  {userData?.fullName?.charAt(0) || 'A'}
                </div>
                <span className="font-serif text-lg font-bold tracking-tight text-[#2C2926]">SmartLibrary</span>
              </div>
            </div>
            <div className="px-6 mt-2 text-[10px] uppercase tracking-widest text-[#8C8479] font-semibold mb-2">Admin Control Panel</div>
            <nav className="mt-2 px-4 space-y-1">
              {navItems.map((item) => (
                <Link key={item.name} to={item.href} className={`group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${location.pathname === item.href ? 'bg-white text-[#4A5D4E] shadow-sm' : 'text-[#8C8479] hover:bg-[#E8E2D9]'}`}>
                  <item.icon className={`mr-4 flex-shrink-0 h-5 w-5 ${location.pathname === item.href ? 'text-[#4A5D4E]' : 'text-[#8C8479] group-hover:text-[#4A5D4E]'}`} />
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex-shrink-0 flex p-4 border-t border-[#E8E2D9]">
            <button onClick={handleLogout} className="flex-shrink-0 group block w-full text-left">
              <div className="flex items-center gap-3 p-2 hover:bg-[#E8E2D9] rounded-lg transition-colors">
                <div className="w-10 h-10 rounded-full bg-[#D6CFB1] border-2 border-white shadow-sm flex items-center justify-center font-bold text-[#4A5D4E]">
                  {userData?.fullName?.charAt(0) || 'A'}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#2C2926]">{userData?.fullName}</p>
                  <p className="text-[10px] text-[#8C8479] group-hover:text-[#4A5D4E] flex items-center mt-1">
                    <LogOut className="h-3 w-3 mr-1" /> Logout
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Static sidebar for desktop */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64 bg-[#F5F2EE] border-r border-[#E8E2D9]">
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 flex flex-col pt-6 pb-4 overflow-y-auto">
              <div className="flex-shrink-0 px-6 border-b border-[#E8E2D9] pb-6 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#4A5D4E] rounded flex items-center justify-center text-white font-serif italic text-xl">
                    {userData?.fullName?.charAt(0) || 'A'}
                  </div>
                  <span className="font-serif text-lg font-bold tracking-tight text-[#2C2926]">SmartLibrary</span>
                </div>
                <div className="mt-2 text-[10px] uppercase tracking-widest text-[#8C8479] font-semibold">Admin Control Panel</div>
              </div>
              
              <nav className="mt-4 flex-1 px-4 space-y-1">
                {navItems.map((item) => (
                  <Link key={item.name} to={item.href} className={`group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${location.pathname === item.href ? 'bg-white text-[#4A5D4E] shadow-sm' : 'text-[#8C8479] hover:bg-[#E8E2D9]'}`}>
                    <item.icon className={`mr-3 flex-shrink-0 h-5 w-5 ${location.pathname === item.href ? 'text-[#4A5D4E]' : 'text-[#8C8479] group-hover:text-[#4A5D4E]'}`} />
                    {item.name}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="flex-shrink-0 p-4 border-t border-[#E8E2D9]">
              <button onClick={handleLogout} className="flex-shrink-0 w-full group block hover:bg-[#E8E2D9] p-2 rounded-lg transition-colors text-left">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#D6CFB1] border-2 border-white shadow-sm flex items-center justify-center font-bold text-[#4A5D4E]">
                    {userData?.fullName?.charAt(0) || 'A'}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#2C2926]">{userData?.fullName}</p>
                    <p className="text-[10px] text-[#8C8479] group-hover:text-[#4A5D4E] flex items-center mt-1">
                      <LogOut className="h-3 w-3 mr-1" /> Sign out
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        <div className="md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-[#FDFCFB] border-b border-[#E8E2D9] flex items-center justify-between">
          <button className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-[#8C8479] hover:text-[#4A5D4E] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#4A5D4E]" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-6 w-6" />
          </button>
          <span className="font-serif text-lg font-bold tracking-tight text-[#2C2926] mr-4">SmartLibrary</span>
        </div>
        <main className="flex-1 flex flex-col relative z-0 overflow-y-auto focus:outline-none bg-[#FDFCFB]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
