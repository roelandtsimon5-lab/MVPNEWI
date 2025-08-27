'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  Users,
  UserCheck,
  FileText,
  Package,
  Calendar,
  Receipt,
  Calculator,
  ChevronDown,
  ChevronRight,
  Home,
  Settings,
} from 'lucide-react';

interface MenuItem {
  title: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    title: 'Tableau de bord',
    href: '/dashboard',
    icon: Home,
  },
  {
    title: 'Contacts',
    icon: Users,
    children: [
      {
        title: 'Clients',
        href: '/clients',
        icon: Users,
      },
      {
        title: 'Intervenants',
        href: '/intervenants',
        icon: UserCheck,
      },
    ],
  },
  {
    title: 'Ventes',
    icon: FileText,
    children: [
      {
        title: 'Devis',
        href: '/devis',
        icon: FileText,
      },
      {
        title: 'Catalogue',
        href: '/catalogue',
        icon: Package,
      },
    ],
  },
  {
    title: 'Opérations',
    icon: Calendar,
    children: [
      {
        title: 'Prestations',
        href: '/prestations',
        icon: Settings,
      },
      {
        title: 'Planning',
        href: '/planning',
        icon: Calendar,
      },
    ],
  },
  {
    title: 'Finance',
    icon: Receipt,
    children: [
      {
        title: 'Factures',
        href: '/factures',
        icon: Receipt,
      },
      {
        title: 'Pré-Paie',
        href: '/pre-paie',
        icon: Calculator,
      },
    ],
  },
  {
    title: 'Paramètres',
    href: '/parametres',
    icon: Settings,
  },
];

interface SidebarItemProps {
  item: MenuItem;
  level?: number;
}

function SidebarItem({ item, level = 0 }: SidebarItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const isActive = item.href === pathname;
  const hasChildren = item.children && item.children.length > 0;

  const handleClick = () => {
    if (hasChildren) {
      setIsOpen(!isOpen);
    }
  };

  const ItemContent = (
    <div
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors',
        'hover:bg-gray-100',
        isActive && 'bg-blue-100 text-blue-700',
        level > 0 && 'ml-6'
      )}
      onClick={handleClick}
    >
      <item.icon className="h-5 w-5" />
      <span className="font-medium">{item.title}</span>
      {hasChildren && (
        <div className="ml-auto">
          {isOpen ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </div>
      )}
    </div>
  );

  return (
    <div>
      {item.href && !hasChildren ? (
        <Link href={item.href}>{ItemContent}</Link>
      ) : (
        ItemContent
      )}
      
      {hasChildren && isOpen && (
        <div className="mt-1 space-y-1">
          {item.children?.map((child) => (
            <SidebarItem key={child.title} item={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Sidebar() {
  return (
    <div className="w-64 bg-white border-r border-gray-200 h-full">
      <div className="p-6">
        <h1 className="text-xl font-bold text-gray-900">
          {process.env.NEXT_PUBLIC_APP_NAME || 'SaaS Nettoyage'}
        </h1>
      </div>
      
      <nav className="px-4 pb-4">
        <div className="space-y-2">
          {menuItems.map((item) => (
            <SidebarItem key={item.title} item={item} />
          ))}
        </div>
      </nav>
    </div>
  );
}
