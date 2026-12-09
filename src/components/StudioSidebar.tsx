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
  Coins,
  Smartphone,
  MessageSquare,
  Server,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Cloud,
  FlaskConical,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { UserSubscription } from '../types/subscription';
import type { ServerCreditBalance } from '../lib/studioApiClient';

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
  tier: 'core' | 'labs';
  icon: React.ComponentType<{ className?: string }>;
}

export const CORE_STUDIO_TABS: ReadonlySet<StudioTab> = new Set(['meme', 'animation', 'youtube']);

export const STUDIO_NAV_ITEMS: StudioNavItem[] = [
  // Core Web-First MLP workflows
  { id: 'meme', label: 'Meme Studio', tier: 'core', icon: Sparkles },
  { id: 'animation', label: 'Text-to-Animation', tier: 'core', icon: Clapperboard },
  { id: 'youtube', label: 'YouTube Studio', tier: 'core', icon: Youtube },

  // Opt-In Experimental Labs (Interactive UI Prototypes)
  { id: 'cinema', label: 'Cinema VFX', tier: 'labs', icon: Boxes },
  { id: 'leo', label: 'LEO 8K', tier: 'labs', icon: Film },
  { id: 'director', label: 'AI Directors', tier: 'labs', icon: Users },
  { id: 'chronicles', label: 'Chronicles', tier: 'labs', icon: BookOpen },
  { id: 'holo', label: 'Holo 3D', tier: 'labs', icon: Box },
  { id: 'quantum', label: 'Quantum DiT', tier: 'labs', icon: Cpu },
  { id: 'team', label: 'Team Hub', tier: 'labs', icon: Users },
  { id: 'market', label: 'Marketplace', tier: 'labs', icon: ShoppingBag },
  { id: 'enterprise', label: 'Enterprise B2B', tier: 'labs', icon: Briefcase },
  { id: 'epoch', label: 'Epoch 2060', tier: 'labs', icon: ShieldCheck },
];

interface StudioSidebarProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  showExperimentalLabs: boolean;
  onToggleExperimentalLabs: () => void;
  subscription: UserSubscription;
  creditBalance: ServerCreditBalance | null;
  onOpenCloudLibrary: () => void;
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
  showExperimentalLabs,
  onToggleExperimentalLabs,
  creditBalance,
  onOpenCloudLibrary,
  onOpenPlans,
  onOpenAndroid,
  onOpenDirectorChat,
  onOpenArchitecture,
}) => {
  const coreItems = STUDIO_NAV_ITEMS.filter((i) => i.tier === 'core');
  const labItems = STUDIO_NAV_ITEMS.filter((i) => i.tier === 'labs');

  const serverPlanLabel =
    creditBalance?.plan === 'pro'
      ? 'Pro Plan'
      : creditBalance?.plan === 'starter'
      ? 'Starter Plan'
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

      {/* Focused Core Navigation + Opt-In Labs */}
      <nav aria-label="Studio modules" className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        <div className="space-y-1">
          {!isCompact && (
            <div className="px-2.5 pb-1 text-[11px] font-medium text-slate-500">
              Core Studio
            </div>
          )}
          {coreItems.map((item) => {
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
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                {!isCompact && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              onOpenCloudLibrary();
              onCloseMobile();
            }}
            title={isCompact ? 'Cloud Library' : undefined}
            className={`w-full min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent flex items-center gap-2.5 transition-colors whitespace-nowrap ${
              isCompact ? 'justify-center' : 'justify-start'
            }`}
          >
            <Cloud className="w-4 h-4 shrink-0 text-slate-400" />
            {!isCompact && <span className="truncate">Cloud Library</span>}
          </button>
        </div>

        {/* Opt-In Experimental Labs Drawer */}
        <div className="pt-2 border-t border-slate-800/70 space-y-1">
          <button
            type="button"
            onClick={onToggleExperimentalLabs}
            title={isCompact ? 'Toggle Experimental Labs' : undefined}
            className={`w-full min-h-[36px] px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-400 hover:text-amber-300 hover:bg-slate-800/50 flex items-center gap-2 transition-colors ${
              isCompact ? 'justify-center' : 'justify-between'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <FlaskConical className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
              {!isCompact && <span className="truncate">Experimental Labs</span>}
            </span>
            {!isCompact &&
              (showExperimentalLabs ? (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              ))}
          </button>

          {showExperimentalLabs && (
            <div className="space-y-1 pt-1">
              {!isCompact && (
                <p className="px-2.5 pb-1 text-[10px] text-amber-300/70 leading-snug">
                  Interactive UI prototypes — simulated outputs.
                </p>
              )}
              {labItems.map((item) => {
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
                    title={isCompact ? `${item.label} (Preview)` : undefined}
                    className={`w-full min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap ${
                      isCompact ? 'justify-center' : 'justify-between'
                    } ${
                      isActive
                        ? 'bg-amber-500/15 text-amber-200 border border-amber-500/30'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-amber-300' : 'text-slate-500'}`} />
                      {!isCompact && <span className="truncate">{item.label}</span>}
                    </span>
                    {!isCompact && (
                      <span className="text-[9px] font-semibold uppercase text-amber-400/80">Lab</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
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

        {showExperimentalLabs && (
          <>
            <button
              type="button"
              onClick={() => {
                onOpenAndroid();
                onCloseMobile();
              }}
              title={isCompact ? 'Export Android APK/AAB' : undefined}
              className={`w-full min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 flex items-center gap-2.5 transition-colors whitespace-nowrap ${
                isCompact ? 'justify-center' : ''
              }`}
            >
              <Smartphone className="w-4 h-4 text-slate-500 shrink-0" />
              {!isCompact && <span>Android Wrapper</span>}
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenArchitecture();
                onCloseMobile();
              }}
              title={isCompact ? 'Hardware & Architecture Specs' : undefined}
              className={`w-full min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 flex items-center gap-2.5 transition-colors whitespace-nowrap ${
                isCompact ? 'justify-center' : ''
              }`}
            >
              <Server className="w-4 h-4 text-slate-500 shrink-0" />
              {!isCompact && <span>Hardware Specs</span>}
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => {
            onOpenPlans();
            onCloseMobile();
          }}
          title={isCompact ? `${serverPlanLabel} · Credits` : undefined}
          className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-xs font-medium text-amber-300 flex items-center gap-2.5 transition-colors whitespace-nowrap ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <Coins className="w-4 h-4 text-amber-400 shrink-0" />
            {!isCompact && <span className="truncate">{serverPlanLabel}</span>}
          </span>
          {!isCompact && (
            <span className="text-[11px] text-slate-300 tabular-figures">
              {creditBalance ? `${creditBalance.creditsRemaining} cr` : 'Credits'}
            </span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-[248px]'
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>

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
