/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shield } from 'lucide-react';
import { Dashboard } from './components/Dashboard';

export default function App() {
  return (
    <div className="min-h-screen transition-colors duration-300">
      <header className="fixed top-0 left-0 right-0 p-4 z-50 flex justify-between items-center pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-500 backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.3)]">
            <Shield size={20} />
          </div>
        </div>
      </header>

      <main className="pt-20 pb-12 px-4 min-h-screen flex flex-col">
        <Dashboard />
      </main>
    </div>
  );
}

