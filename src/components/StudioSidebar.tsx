import React from 'react';
import {
  Cpu,
  Clapperboard,
  BookOpen,
  Users,
  Film,
  Sparkles,
  Box,
  Boxes,
  SquarePlay as Youtube,
  ShieldCheck,
  Briefcase,
  ShoppingBag,
  Crown,
  Smartphone,
  MessageSquare,
  Server,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { UserSubscription } from '../types/subscription';

export type StudioTab =
  | 'quantum'
  | 'animation'
  | 'chronicles'
  | 'holo'
  | 'director'
  | 'epoch'
  | 'enterprise'
  | 'meme'
  | 'leo'
  | 'cinema'
  | 'youtube'
  | 'team'
  | 'market';

export interface StudioNavItem {
  id: StudioTab;
  label: string;
  group: 'create' | 'publish' | 'systems';
  icon: React.ComponentType<{ className?: string }>;
}

export const STUDIO_NAV_ITEMS: StudioNavItem[] = [
  { id: 'meme', label: 'Meme 2D', group: 'create', icon: Sparkles },
  { id: 'animation', label: 'Text-to-Animation', group: 'create', icon: Clapperboard },
  { id: 'quantum', label: 'Quantum DiT', group: 'create', icon: Cpu },
  { id: 'leo', label: 'LEO 8K', group: 'create', icon: Film },
  { id: 'chronicles', label: 'Chronicles', group: 'create', icon: BookOpen },
  { id: 'director', label: 'AI Directors', group: 'create', icon: Users },
  { id: 'cinema', label: 'Cinema VFX', group: 'publish', icon: Boxes },
  { id: 'holo', label: 'Holo 3D', group: 'publish', icon: Box },
  { id: 'youtube', label: 'YouTube', group: 'publish', icon: Youtube },
  { id: 'team', label: 'Team Hub', group: 'publish', icon: Users },
  { id: 'market', label: 'Marketplace', group: 'systems', icon: ShoppingBag },
  { id: 'enterprise', label: 'Enterprise B2B', group: 'systems', icon: Briefcase },
  { id: 'epoch', label: 'Epoch 2060', group: 'systems', icon: ShieldCheck },
];

const GROUP_LABELS: Record<'create' | 'publish' | 'systems', string> = {
  create: 'Create',
  publish: 'Finish & Publish',
  systems: 'Systems & Commerce',
};

interface StudioSidebarProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  subscription: UserSubscription;
  onOpenPlans: () => void;
  onOpenAndroid: () => void;
  onOpenDirectorChat: () => void;
  onOpenArchitecture: () => void;
}

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  subscription,
  onOpenPlans,
  onOpenAndroid,
  onOpenDirectorChat,
  onOpenArchitecture,
}) => {
  const planLabel =
    subscription.isActive && subscription.plan === 'company_team'
      ? 'Team Plan'
      : subscription.isActive && subscription.plan === 'india_pro'
      ? 'Creator Pro'
      : 'Free Plan';

  const renderNavContent = (isCompact: boolean) => (
    <div className="flex flex-col h-full bg-[#0c111d] border-r border-slate-800/80 select-none">
      {/* Brand Row */}
      <div className="h-14 px-4 border-b border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
        {!isCompact && (
          <button
            type="button"
            onClick={() => onSelectTab('meme')}
            className="text-sm font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <span className="w-7 h-7 rounded-lg bg-cyan-500 text-slate-950 font-extrabold text-xs flex items-center justify-center shrink-0">
              MF
            </span>
            <span className="font-display">MemeForge</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:flex min-h-[36px] min-w-[36px] rounded-lg items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors ml-auto"
          title={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCompact ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Studio modules" className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {(['create', 'publish', 'systems'] as const).map((groupKey) => {
          const items = STUDIO_NAV_ITEMS.filter((i) => i.group === groupKey);
          return (
            <div key={groupKey} className="space-y-1">
              {!isCompact && (
                <div className="px-2.5 pb-1 text-[11px] font-medium text-slate-500">
                  {GROUP_LABELS[groupKey]}
                </div>
              )}
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      onCloseMobile();
                    }}
                    title={isCompact ? item.label : undefined}
                    className={`w-full min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap ${
                      isCompact ? 'justify-center' : 'justify-start'
                    } ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Studio Utilities Footer */}
      <div className="p-3 border-t border-slate-800/80 space-y-1.5 shrink-0">
        {!isCompact && <PWAInstallButton />}
        <button
          type="button"
          onClick={() => {
            onOpenDirectorChat();
            onCloseMobile();
          }}
          title={isCompact ? 'AI Director Chat' : undefined}
          className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 flex items-center gap-2.5 transition-colors whitespace-nowrap ${
            isCompact ? 'justify-center' : ''
          }`}
        >
          <MessageSquare className="w-4 h-4 text-slate-400 shrink-0" />
          {!isCompact && <span>AI Director Chat</span>}
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenAndroid();
            onCloseMobile();
          }}
          title={isCompact ? 'Export Android APK/AAB' : undefined}
          className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 flex items-center gap-2.5 transition-colors whitespace-nowrap ${
            isCompact ? 'justify-center' : ''
          }`}
        >
          <Smartphone className="w-4 h-4 text-slate-400 shrink-0" />
          {!isCompact && <span>Android APK / AAB</span>}
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenArchitecture();
            onCloseMobile();
          }}
          title={isCompact ? 'Hardware & Architecture Specs' : undefined}
          className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 flex items-center gap-2.5 transition-colors whitespace-nowrap ${
            isCompact ? 'justify-center' : ''
          }`}
        >
          <Server className="w-4 h-4 text-slate-400 shrink-0" />
          {!isCompact && <span>Hardware Specs</span>}
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenPlans();
            onCloseMobile();
          }}
          title={isCompact ? planLabel : undefined}
          className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-xs font-medium text-amber-300 flex items-center gap-2.5 transition-colors whitespace-nowrap ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <Crown className="w-4 h-4 text-amber-400 shrink-0" />
            {!isCompact && <span className="truncate">{planLabel}</span>}
          </span>
          {!isCompact && <span className="text-[11px] text-slate-400">Upgrade</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-[248px]'
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full shadow-2xl">
            {renderNavContent(false)}
          </aside>
        </div>
      )}
    </>
  );
};
