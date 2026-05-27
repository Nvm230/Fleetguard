'use client';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { useSocket } from '@/hooks/useSocket';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  useSocket(); // Initialize WebSocket connection
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
