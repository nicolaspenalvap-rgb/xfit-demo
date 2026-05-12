'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { href: '/cobros', label: 'Cobros', icon: '💰' },
    { href: '/alumnos', label: 'Alumnos', icon: '👥' },
    { href: '/asistencias', label: 'Asistencias', icon: '✓' },
    { href: '/config', label: 'Ajustes', icon: '⚙️' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
      <div className="flex justify-around">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname?.startsWith(tab.href + '/');
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex-1 flex flex-col items-center py-2 ${
                isActive ? 'text-[#B23A48]' : 'text-gray-700'
              }`}
            >
              <span className="text-2xl mb-1">{tab.icon}</span>
              <span className="text-sm font-bold">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
