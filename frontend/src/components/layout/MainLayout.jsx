import { Outlet } from 'react-router-dom';

import Header from './Header';
import Sidebar from './Sidebar';

function MainLayout() {
  return (
    <div className="app-container min-h-screen bg-[#0b0e14] text-white">
      {/* TOP HEADER */}
      <Header />

      <div className="flex min-h-[calc(100vh-64px)]">
        {/* LEFT SIDEBAR */}
        <Sidebar />

        {/* MAIN CONTENT */}
        <main className="ml-[72px] min-h-[calc(100vh-64px)] min-w-0 flex-1">
          <div className="h-full w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
