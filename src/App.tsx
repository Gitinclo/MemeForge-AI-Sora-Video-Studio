import React, { useState, useRef, useEffect, Suspense, lazy } from 'react';
import { MemeCanvas } from './components/MemeCanvas';
import { MemeToolbar } from './components/MemeToolbar';
import { MemeTemplateSelector } from './components/MemeTemplateSelector';
import { StudioSidebar, STUDIO_NAV_ITEMS, CORE_STUDIO_TABS, StudioTab } from './components/StudioSidebar';
import { CloudProjectsDrawer } from './components/CloudProjectsDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { CloudProjectRecord, useFirebase } from './contexts/FirebaseContext';
import {
  CREDITS_UPDATED_EVENT,
  ServerCreditBalance,
  fetchServerCreditBalance,
} from './lib/studioApiClient';
import { QuantumClipHandoffPayload } from './types/cinemaEngine';
import { MEME_TEMPLATES } from './data/memeTemplates';
import { UserSubscription } from './types/subscription';
import {
  TextLayer,
  MemeSticker,
  CanvasFilter,
  MemeTemplate,
  MagicCaption,
  VersionSnapshot,
  CryptoWalletState,
  TransactionRecord,
  MarketplaceListing,
  MemeAudioConfig,
  MemeExportableCanvasElement,
} from './types/meme';
import {
  MEME_AUDIO_EFFECTS,
  playMemeAudio,
  stopMemeAudio,
  exportMemeVideoWithAudio,
} from './utils/memeAudioEngine';
import {
  detectImageAspectRatio,
  createCustomTemplateFromDrop,
} from './utils/dragDropUtils';
import {
  Wand2,
  Download,
  Copy,
  Film,
  Plus,
  Check,
  Coins,
  Play,
  Square,
  SquarePlay as Youtube,
  Cloud,
  Menu,
} from 'lucide-react';

// Code-split secondary workspaces and heavy modals on demand to keep initial load fast
const LeoStudioTab = lazy(() => import('./components/LeoStudioTab').then((m) => ({ default: m.LeoStudioTab })));
const TeamWorkspaceTab = lazy(() => import('./components/TeamWorkspaceTab').then((m) => ({ default: m.TeamWorkspaceTab })));
const MarketplaceTab = lazy(() => import('./components/MarketplaceTab').then((m) => ({ default: m.MarketplaceTab })));
const CinemaVfxEditorTab = lazy(() => import('./components/CinemaVfxEditorTab').then((m) => ({ default: m.CinemaVfxEditorTab })));
const YouTubePublishTab = lazy(() => import('./components/YouTubePublishTab').then((m) => ({ default: m.YouTubePublishTab })));
const EnterpriseB2BTab = lazy(() => import('./components/EnterpriseB2BTab').then((m) => ({ default: m.EnterpriseB2BTab })));
const HoloSpatialCanvasTab = lazy(() => import('./components/HoloSpatialCanvasTab').then((m) => ({ default: m.HoloSpatialCanvasTab })));
const QuantumEngineHubTab = lazy(() => import('./components/QuantumEngineHubTab').then((m) => ({ default: m.QuantumEngineHubTab })));
const MultiAgentDirectorTab = lazy(() => import('./components/MultiAgentDirectorTab').then((m) => ({ default: m.MultiAgentDirectorTab })));
const Epoch2060DiagnosticTab = lazy(() => import('./components/Epoch2060DiagnosticTab').then((m) => ({ default: m.Epoch2060DiagnosticTab })));
const UnifiedTimelineTab = lazy(() => import('./components/UnifiedTimelineTab').then((m) => ({ default: m.UnifiedTimelineTab })));
const TextToAnimationTab = lazy(() => import('./components/TextToAnimationTab').then((m) => ({ default: m.TextToAnimationTab })));

const MagicCaptionModal = lazy(() => import('./components/MagicCaptionModal').then((m) => ({ default: m.MagicCaptionModal })));
const AiDirectorChatModal = lazy(() => import('./components/AiDirectorChatModal').then((m) => ({ default: m.AiDirectorChatModal })));
const AndroidPackageModal = lazy(() => import('./components/AndroidPackageModal').then((m) => ({ default: m.AndroidPackageModal })));
const MarketplaceCheckoutModal = lazy(() => import('./components/MarketplaceCheckoutModal').then((m) => ({ default: m.MarketplaceCheckoutModal })));
const SubscriptionModal = lazy(() => import('./components/SubscriptionModal').then((m) => ({ default: m.SubscriptionModal })));
const LegalDocsModal = lazy(() => import('./components/LegalDocsModal').then((m) => ({ default: m.LegalDocsModal })));
const HardwareArchitectureModal = lazy(() => import('./components/HardwareArchitectureModal').then((m) => ({ default: m.HardwareArchitectureModal })));

const WorkspaceLoadingSkeleton: React.FC = () => (
  <div
    role="status"
    aria-live="polite"
    className="rounded-2xl border border-slate-800/80 bg-[#0d1320] p-6 space-y-5 animate-pulse"
  >
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-2">
        <div className="h-5 w-48 rounded-lg bg-slate-800" />
        <div className="h-3.5 w-72 rounded bg-slate-800/70" />
      </div>
      <div className="h-9 w-32 rounded-lg bg-slate-800" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 h-72 rounded-xl bg-slate-900 border border-slate-800/70" />
      <div className="lg:col-span-5 h-72 rounded-xl bg-slate-900 border border-slate-800/70" />
    </div>
    <span className="sr-only">Loading studio workspace...</span>
  </div>
);

export default function App() {
  const { user, cloudProjects, saveProjectToCloud } = useFirebase();
  const [activeTab, setActiveTab] = useState<StudioTab>('meme');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showExperimentalLabs, setShowExperimentalLabs] = useState(false);
  const [creditBalance, setCreditBalance] = useState<ServerCreditBalance | null>(null);
  const [isCloudDrawerOpen, setIsCloudDrawerOpen] = useState(false);
  const [quantumScenePrompt, setQuantumScenePrompt] = useState<string>(
    '2060 Quantum temporal vortex cascading through neon spacetime crystals'
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [canvasSnapshotForYouTube, setCanvasSnapshotForYouTube] = useState<string | null>(null);
  const [leoPublishContext, setLeoPublishContext] = useState<{ title: string; prompt: string } | null>(null);
  const [isAndroidModalOpen, setIsAndroidModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [subscriptionModalCategory, setSubscriptionModalCategory] = useState<'individual' | 'company'>('individual');
  const [legalDocModal, setLegalDocModal] = useState<'terms' | 'privacy' | null>(null);
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);
  const [quantumHandoffClip, setQuantumHandoffClip] = useState<QuantumClipHandoffPayload | null>(null);
  const [animationPromptState, setAnimationPromptState] = useState<{
    prompt?: string;
    presetId?: string;
    nonce: number;
  }>({ presetId: 'master-timeline', nonce: 0 });

  const navigateToTab = (tab: StudioTab) => {
    if (!CORE_STUDIO_TABS.has(tab)) {
      setShowExperimentalLabs(true);
    }
    setActiveTab(tab);
  };

  // Server-authoritative plan & credits (never trusted from localStorage)
  const [subscription] = useState<UserSubscription>({
    plan: 'free',
    isActive: true,
    country: 'IN',
    priceInr: 0,
  });

  const refreshServerCredits = async () => {
    const balance = await fetchServerCreditBalance();
    if (balance) {
      setCreditBalance(balance);
    }
  };

  useEffect(() => {
    void refreshServerCredits();
    const handleCreditsEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ creditsRemaining?: number; mode?: 'verified' | 'guest' }>).detail;
      if (typeof detail?.creditsRemaining === 'number') {
        setCreditBalance((prev) =>
          prev
            ? { ...prev, creditsRemaining: detail.creditsRemaining!, mode: detail.mode || prev.mode }
            : {
                mode: detail.mode || 'guest',
                plan: 'free',
                creditsRemaining: detail.creditsRemaining!,
                creditsUsed: 0,
                billingConfigured: false,
              }
        );
      }
    };
    window.addEventListener(CREDITS_UPDATED_EVENT, handleCreditsEvent);
    return () => window.removeEventListener(CREDITS_UPDATED_EVENT, handleCreditsEvent);
  }, [user]);

  // Active Meme state
  const defaultTemplate = MEME_TEMPLATES[0];
  const [currentImageSrc, setCurrentImageSrc] = useState<string>(defaultTemplate.svgDataUri);
  const [activeTemplate, setActiveTemplate] = useState<MemeTemplate | null>(defaultTemplate);

  const [textLayers, setTextLayers] = useState<TextLayer[]>([
    {
      id: 'top_1',
      text: defaultTemplate.defaultTopText,
      x: 50,
      y: 12,
      fontSize: 44,
      fontFamily: 'Impact',
      textColor: '#ffffff',
      outlineColor: '#000000',
      outlineWidth: 4,
      backgroundColor: 'transparent',
      textAlign: 'center',
      isUppercase: true,
      isBold: true,
      shadow: true,
      rotation: 0,
    },
    {
      id: 'bottom_1',
      text: defaultTemplate.defaultBottomText,
      x: 50,
      y: 88,
      fontSize: 44,
      fontFamily: 'Impact',
      textColor: '#ffffff',
      outlineColor: '#000000',
      outlineWidth: 4,
      backgroundColor: 'transparent',
      textAlign: 'center',
      isUppercase: true,
      isBold: true,
      shadow: true,
      rotation: 0,
    },
  ]);

  const [selectedLayerId, setSelectedLayerId] = useState<string | null>('top_1');
  const [stickers, setStickers] = useState<MemeSticker[]>([]);
  const [filter, setFilter] = useState<CanvasFilter>('none');
  const [aspectRatio, setAspectRatio] = useState<string>('1:1');

  // Audio Layer state
  const [audioConfig, setAudioConfig] = useState<MemeAudioConfig>({
    selectedEffectId: 'airhorn', // MLG Airhorn pre-attached by default
    volume: 0.9,
    playbackRate: 1.0,
    loop: false,
    delaySec: 0,
  });
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [exportProgress, setExportProgress] = useState<{ percent: number; status: string } | null>(null);

  const activeAudioEffect = MEME_AUDIO_EFFECTS.find(
    (e) => e.id === audioConfig.selectedEffectId
  );

  // Modals state
  const [isMagicCaptionOpen, setIsMagicCaptionOpen] = useState(false);
  const [isDirectorChatOpen, setIsDirectorChatOpen] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Crypto & UPI Marketplace State
  const [wallet, setWallet] = useState<CryptoWalletState>({
    connected: true,
    address: '0x71C...4e8b',
    network: 'Ethereum Mainnet & UPI',
    balances: {
      eth: 0.15,
      sol: 6.8,
      meme: 5000,
      usdt: 250,
    },
  });

  const [unlockedTemplateIds, setUnlockedTemplateIds] = useState<string[]>([]);
  const [checkoutTemplate, setCheckoutTemplate] = useState<MemeTemplate | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Marketplace Listings
  const [marketplaceListings, setMarketplaceListings] = useState<MarketplaceListing[]>([
    {
      id: 'list_1',
      templateId: 'golden_doge_nft',
      title: 'Cyber Golden Doge 2026 (Exclusive)',
      creator: '0xSatoshi_Meme',
      category: 'Community',
      mood: 'Smug',
      priceCrypto: 0.005,
      cryptoCurrency: 'ETH',
      priceUpiInr: 49,
      previewImage: MEME_TEMPLATES.find((t) => t.id === 'golden_doge_nft')?.svgDataUri || '',
      likes: 142,
    },
    {
      id: 'list_2',
      templateId: 'sad_pablo_escobar',
      title: 'Sad Pablo Escobar (Waiting Forever)',
      creator: '0xMedellin_Art',
      category: 'Sad',
      mood: 'Sad',
      priceCrypto: 0.002,
      cryptoCurrency: 'ETH',
      priceUpiInr: 29,
      previewImage: MEME_TEMPLATES.find((t) => t.id === 'sad_pablo_escobar')?.svgDataUri || '',
      likes: 89,
    },
    {
      id: 'list_3',
      templateId: 'crying_cat',
      title: 'Crying Cat with Heavy Tears',
      creator: '0xMeow_Dev',
      category: 'Sad',
      mood: 'Sad',
      priceCrypto: 0.003,
      cryptoCurrency: 'ETH',
      priceUpiInr: 35,
      previewImage: MEME_TEMPLATES.find((t) => t.id === 'crying_cat')?.svgDataUri || '',
      likes: 215,
    },
    {
      id: 'list_4',
      templateId: 'stonks',
      title: 'Diamond Hands Stonks Up NFT',
      creator: '0xWallStreetBets',
      category: 'Trending',
      mood: 'Smug',
      priceCrypto: 0.004,
      cryptoCurrency: 'ETH',
      priceUpiInr: 45,
      previewImage: MEME_TEMPLATES.find((t) => t.id === 'stonks')?.svgDataUri || '',
      likes: 310,
    },
  ]);

  // Transaction Ledger
  const [transactions, setTransactions] = useState<TransactionRecord[]>([
    {
      id: 'tx_init_1',
      type: 'deposit',
      method: 'crypto',
      amountStr: '+0.15 ETH',
      itemTitle: 'Initial Web3 Faucet Grant',
      timestamp: 'Today, 10:14 AM',
      status: 'completed',
      txHash: '0x8f2a...391c',
    },
    {
      id: 'tx_init_2',
      type: 'deposit',
      method: 'upi',
      amountStr: '+INR 10,000 (UPI)',
      itemTitle: 'UPI Virtual Account Top-up',
      timestamp: 'Today, 10:15 AM',
      status: 'completed',
      utr: 'UTR920194821039',
    },
  ]);

  // Version Snapshots history
  const [versionHistory, setVersionHistory] = useState<VersionSnapshot[]>([
    {
      id: 'v_init',
      tag: 'v1.0.0-init',
      timestamp: 'Initial template',
      author: 'You (Creator)',
      role: 'Owner',
      note: 'Loaded Drake Hotline Bling template',
      memeState: {
        templateId: defaultTemplate.id,
        imageSrc: defaultTemplate.svgDataUri,
        textLayers: [
          {
            id: 'top_1',
            text: defaultTemplate.defaultTopText,
            x: 50,
            y: 12,
            fontSize: 44,
            fontFamily: 'Impact',
            textColor: '#ffffff',
            outlineColor: '#000000',
            outlineWidth: 4,
            backgroundColor: 'transparent',
            textAlign: 'center',
            isUppercase: true,
            isBold: true,
            shadow: true,
            rotation: 0,
          },
          {
            id: 'bottom_1',
            text: defaultTemplate.defaultBottomText,
            x: 50,
            y: 88,
            fontSize: 44,
            fontFamily: 'Impact',
            textColor: '#ffffff',
            outlineColor: '#000000',
            outlineWidth: 4,
            backgroundColor: 'transparent',
            textAlign: 'center',
            isUppercase: true,
            isBold: true,
            shadow: true,
            rotation: 0,
          },
        ],
        filter: 'none',
      },
    },
  ]);

  // Record a new snapshot in history (BUG FIX: captures currentImageSrc)
  const recordSnapshot = (
    note: string,
    updatedLayers = textLayers,
    currentFilter = filter,
    imgSrc = currentImageSrc
  ) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newSnap: VersionSnapshot = {
      id: `v_${Date.now()}`,
      tag: `v1.${versionHistory.length}.0`,
      timestamp: time,
      author: 'You (Creator)',
      role: 'Meme Lord',
      note,
      memeState: {
        templateId: activeTemplate?.id || 'custom',
        imageSrc: imgSrc,
        textLayers: JSON.parse(JSON.stringify(updatedLayers)),
        filter: currentFilter,
      },
    };
    setVersionHistory((prev) => [newSnap, ...prev]);
  };

  // Select a template from catalog
  const handleSelectTemplate = (template: MemeTemplate) => {
    setActiveTemplate(template);
    setCurrentImageSrc(template.svgDataUri);
    setAspectRatio(template.aspectRatio);

    const newLayers: TextLayer[] = [
      {
        id: `top_${Date.now()}`,
        text: template.defaultTopText,
        x: 50,
        y: 12,
        fontSize: 44,
        fontFamily: 'Impact',
        textColor: '#ffffff',
        outlineColor: '#000000',
        outlineWidth: 4,
        backgroundColor: 'transparent',
        textAlign: 'center',
        isUppercase: true,
        isBold: true,
        shadow: true,
        rotation: 0,
      },
      {
        id: `bottom_${Date.now() + 1}`,
        text: template.defaultBottomText,
        x: 50,
        y: 88,
        fontSize: 44,
        fontFamily: 'Impact',
        textColor: '#ffffff',
        outlineColor: '#000000',
        outlineWidth: 4,
        backgroundColor: 'transparent',
        textAlign: 'center',
        isUppercase: true,
        isBold: true,
        shadow: true,
        rotation: 0,
      },
    ];

    setTextLayers(newLayers);
    setSelectedLayerId(newLayers[0].id);
    recordSnapshot(`Switched to ${template.name}`, newLayers, filter, template.svgDataUri);
  };

  // Upload custom image
  const handleCustomImageUpload = (imageSrc: string, name: string) => {
    setActiveTemplate(null);
    setCurrentImageSrc(imageSrc);

    const newLayers: TextLayer[] = [
      {
        id: `top_${Date.now()}`,
        text: 'TOP TEXT HERE',
        x: 50,
        y: 12,
        fontSize: 44,
        fontFamily: 'Impact',
        textColor: '#ffffff',
        outlineColor: '#000000',
        outlineWidth: 4,
        backgroundColor: 'transparent',
        textAlign: 'center',
        isUppercase: true,
        isBold: true,
        shadow: true,
        rotation: 0,
      },
      {
        id: `bottom_${Date.now() + 1}`,
        text: 'BOTTOM TEXT HERE',
        x: 50,
        y: 88,
        fontSize: 44,
        fontFamily: 'Impact',
        textColor: '#ffffff',
        outlineColor: '#000000',
        outlineWidth: 4,
        backgroundColor: 'transparent',
        textAlign: 'center',
        isUppercase: true,
        isBold: true,
        shadow: true,
        rotation: 0,
      },
    ];

    setTextLayers(newLayers);
    setSelectedLayerId(newLayers[0].id);
    recordSnapshot(`Uploaded custom image: ${name}`, newLayers, filter, imageSrc);
  };

  // Handle direct drag-and-drop of desktop files onto MemeCanvas
  const handleDropImageAsTemplate = (imageDataUrl: string, fileName: string) => {
    // 1. Detect image dimensions and apply natural aspect ratio
    const img = new Image();
    img.onload = () => {
      const detected = detectImageAspectRatio(img.width, img.height);
      setAspectRatio(detected);
    };
    img.src = imageDataUrl;

    // 2. Create custom template instance
    const customTemplate = createCustomTemplateFromDrop(fileName, imageDataUrl);
    setActiveTemplate(customTemplate);
    setCurrentImageSrc(imageDataUrl);

    // 3. Reset text layers for clean template placement
    const newLayers: TextLayer[] = [
      {
        id: `top_${Date.now()}`,
        text: 'TOP TEXT HERE',
        x: 50,
        y: 12,
        fontSize: 44,
        fontFamily: 'Impact',
        textColor: '#ffffff',
        outlineColor: '#000000',
        outlineWidth: 4,
        backgroundColor: 'transparent',
        textAlign: 'center',
        isUppercase: true,
        isBold: true,
        shadow: true,
        rotation: 0,
      },
      {
        id: `bottom_${Date.now() + 1}`,
        text: 'BOTTOM TEXT HERE',
        x: 50,
        y: 88,
        fontSize: 44,
        fontFamily: 'Impact',
        textColor: '#ffffff',
        outlineColor: '#000000',
        outlineWidth: 4,
        backgroundColor: 'transparent',
        textAlign: 'center',
        isUppercase: true,
        isBold: true,
        shadow: true,
        rotation: 0,
      },
    ];

    setTextLayers(newLayers);
    setSelectedLayerId(newLayers[0].id);
    recordSnapshot(`Dropped desktop template: ${fileName}`, newLayers, filter, imageDataUrl);
  };

  // Apply Magic Caption to Meme
  const handleApplyMagicCaption = (caption: MagicCaption) => {
    let updatedLayers: TextLayer[];

    if (textLayers.length >= 2) {
      updatedLayers = [
        {
          ...textLayers[0],
          text: caption.topText || caption.singleLine,
        },
        {
          ...textLayers[1],
          text: caption.bottomText || '',
        },
        ...textLayers.slice(2),
      ];
    } else {
      updatedLayers = [
        {
          id: `top_${Date.now()}`,
          text: caption.topText || caption.singleLine,
          x: 50,
          y: 12,
          fontSize: 44,
          fontFamily: 'Impact',
          textColor: '#ffffff',
          outlineColor: '#000000',
          outlineWidth: 4,
          backgroundColor: 'transparent',
          textAlign: 'center',
          isUppercase: true,
          isBold: true,
          shadow: true,
          rotation: 0,
        },
        {
          id: `bottom_${Date.now() + 1}`,
          text: caption.bottomText || '',
          x: 50,
          y: 88,
          fontSize: 44,
          fontFamily: 'Impact',
          textColor: '#ffffff',
          outlineColor: '#000000',
          outlineWidth: 4,
          backgroundColor: 'transparent',
          textAlign: 'center',
          isUppercase: true,
          isBold: true,
          shadow: true,
          rotation: 0,
        },
      ];
    }

    setTextLayers(updatedLayers);
    recordSnapshot(`Applied Magic Caption: ${caption.vibe || 'AI Suggestion'}`, updatedLayers);
  };

  // Update specific text layer
  const handleUpdateLayer = (id: string, updates: Partial<TextLayer>) => {
    setTextLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...updates } : l))
    );
  };

  // Update layer position (from canvas drag)
  const handleUpdateLayerPosition = (id: string, x: number, y: number) => {
    setTextLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, x, y } : l))
    );
  };

  // Add new custom text layer
  const handleAddLayer = () => {
    const newId = `layer_${Date.now()}`;
    const newLayer: TextLayer = {
      id: newId,
      text: 'NEW TEXT',
      x: 50,
      y: 50,
      fontSize: 40,
      fontFamily: 'Impact',
      textColor: '#facc15',
      outlineColor: '#000000',
      outlineWidth: 4,
      backgroundColor: 'transparent',
      textAlign: 'center',
      isUppercase: true,
      isBold: true,
      shadow: true,
      rotation: 0,
    };
    const updated = [...textLayers, newLayer];
    setTextLayers(updated);
    setSelectedLayerId(newId);
    recordSnapshot('Added text layer', updated);
  };

  // Remove text layer
  const handleRemoveLayer = (id: string) => {
    if (textLayers.length <= 1) return;
    const updated = textLayers.filter((l) => l.id !== id);
    setTextLayers(updated);
    setSelectedLayerId(updated[0]?.id || null);
    recordSnapshot('Removed text layer', updated);
  };

  // Stickers management
  const handleAddSticker = (
    type: MemeSticker['type'],
    emoji: string,
    label: string,
    scale = 1
  ) => {
    const newSticker: MemeSticker = {
      id: `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      emoji,
      label,
      x: 50 + (Math.random() * 20 - 10),
      y: 50 + (Math.random() * 20 - 10),
      scale,
      rotation: 0,
    };
    setStickers((prev) => [...prev, newSticker]);
  };

  const handleUpdateStickerPosition = (id: string, x: number, y: number) => {
    setStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, x, y } : s))
    );
  };

  const handleRemoveSticker = (id: string) => {
    setStickers((prev) => prev.filter((s) => s.id !== id));
  };

  const handleClearStickers = () => {
    setStickers([]);
  };

  // Rollback to historical snapshot (BUG FIX: properly restores custom imageSrc)
  const handleRollback = (snap: VersionSnapshot) => {
    if (snap.memeState.textLayers) {
      setTextLayers(snap.memeState.textLayers);
      setSelectedLayerId(snap.memeState.textLayers[0]?.id || null);
    }
    if (snap.memeState.filter) {
      setFilter(snap.memeState.filter);
    }
    if (snap.memeState.imageSrc) {
      setCurrentImageSrc(snap.memeState.imageSrc);
    }
    const matchedTpl = MEME_TEMPLATES.find((t) => t.id === snap.memeState.templateId);
    if (matchedTpl) {
      setActiveTemplate(matchedTpl);
    } else {
      setActiveTemplate(null);
    }
  };

  // Open Checkout Modal for Crypto / UPI template unlock
  const handleOpenCheckout = (template: MemeTemplate) => {
    setCheckoutTemplate(template);
    setIsCheckoutOpen(true);
  };

  // Handle successful Crypto purchase
  const handleSuccessCrypto = (templateId: string, amount: number, currency: 'ETH' | 'SOL' | 'MEME') => {
    setUnlockedTemplateIds((prev) => [...prev, templateId]);
    setWallet((prev) => ({
      ...prev,
      balances: {
        ...prev.balances,
        eth: Math.max(0, prev.balances.eth - (currency === 'ETH' ? amount : 0)),
        sol: Math.max(0, prev.balances.sol - (currency === 'SOL' ? amount : 0)),
        meme: Math.max(0, prev.balances.meme - (currency === 'MEME' ? amount : 0)),
      },
    }));

    const newTx: TransactionRecord = {
      id: `tx_${Date.now()}`,
      type: 'buy',
      method: 'crypto',
      amountStr: `-${amount} ${currency}`,
      itemTitle: checkoutTemplate?.name || 'Meme Template',
      timestamp: 'Just now',
      status: 'completed',
      txHash: `0x${Math.random().toString(16).slice(2, 10)}...`,
    };
    setTransactions((prev) => [newTx, ...prev]);

    // Automatically load template to canvas
    if (checkoutTemplate) {
      handleSelectTemplate(checkoutTemplate);
    }
  };

  // Handle successful UPI purchase
  const handleSuccessUpi = (templateId: string, amount: number, upiId: string, utr: string) => {
    setUnlockedTemplateIds((prev) => [...prev, templateId]);
    const newTx: TransactionRecord = {
      id: `tx_${Date.now()}`,
      type: 'buy',
      method: 'upi',
      amountStr: `-INR ${amount} (UPI)`,
      itemTitle: checkoutTemplate?.name || 'Meme Template',
      timestamp: 'Just now',
      status: 'completed',
      utr,
    };
    setTransactions((prev) => [newTx, ...prev]);

    if (checkoutTemplate) {
      handleSelectTemplate(checkoutTemplate);
    }
  };

  // Faucet grant (adds free testnet Crypto & UPI balance)
  const handleDepositFaucet = () => {
    setWallet((prev) => ({
      ...prev,
      balances: {
        ...prev.balances,
        eth: prev.balances.eth + 0.1,
        sol: prev.balances.sol + 2.5,
        meme: prev.balances.meme + 1000,
      },
    }));

    const newTx: TransactionRecord = {
      id: `tx_${Date.now()}`,
      type: 'deposit',
      method: 'crypto',
      amountStr: '+0.100 ETH & +INR 2,000 (UPI)',
      itemTitle: 'Testnet Faucet Grant',
      timestamp: 'Just now',
      status: 'completed',
      txHash: `0x${Math.random().toString(16).slice(2, 10)}...`,
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  // List current meme on marketplace
  const handleListMemeForSale = (listing: Partial<MarketplaceListing>) => {
    const canvas = canvasRef.current as MemeExportableCanvasElement | null;
    let preview = currentImageSrc;
    if (canvas) {
      canvas.drawCleanForExport?.();
      preview = canvas.toDataURL('image/png', 0.9);
      canvas.restoreInteractiveSelection?.();
    }

    const newListing: MarketplaceListing = {
      id: `list_${Date.now()}`,
      templateId: `custom_${Date.now()}`,
      title: listing.title || 'Community Viral Meme',
      creator: wallet.address,
      category: 'Community',
      mood: listing.mood || 'Sarcastic',
      priceCrypto: listing.priceCrypto || 0.005,
      cryptoCurrency: 'ETH',
      priceUpiInr: listing.priceUpiInr || 49,
      previewImage: preview,
      likes: 1,
    };

    setMarketplaceListings((prev) => [newListing, ...prev]);

    const newTx: TransactionRecord = {
      id: `tx_${Date.now()}`,
      type: 'sell',
      method: 'crypto',
      amountStr: `Listed @ ${newListing.priceCrypto} ETH`,
      itemTitle: newListing.title,
      timestamp: 'Just now',
      status: 'completed',
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  // BUG FIX: Pristine download without selection rectangle baked in
  const handleDownload = (format: 'png' | 'jpeg' | 'webp' = 'png') => {
    const canvas = canvasRef.current as MemeExportableCanvasElement | null;
    if (!canvas) return;

    // Draw clean without dashed selection box
    canvas.drawCleanForExport?.();

    const mimeType =
      format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
    const dataUrl = canvas.toDataURL(mimeType, 0.95);

    // Restore interactive selection box
    canvas.restoreInteractiveSelection?.();

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `meme_${Date.now()}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // BUG FIX: Pristine clipboard copy without selection rectangle baked in
  const handleCopyToClipboard = async () => {
    const canvas = canvasRef.current as MemeExportableCanvasElement | null;
    if (!canvas) return;

    // Draw clean without dashed selection box
    canvas.drawCleanForExport?.();

    try {
      canvas.toBlob(async (blob) => {
        // Restore interactive selection box
        canvas.restoreInteractiveSelection?.();

        if (!blob) return;
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob }),
          ]);
          setCopiedToast(true);
          setTimeout(() => setCopiedToast(false), 3000);
        } catch (err) {
          console.warn('Clipboard write failed:', err);
          handleDownload('png');
        }
      }, 'image/png');
    } catch (e) {
      canvas.restoreInteractiveSelection?.();
      console.warn('Clipboard error:', e);
    }
  };

  // Capture canvas snapshot and open YouTube Publish Tab
  const handleOpenYouTubePublishFromMeme = () => {
    const canvas = canvasRef.current as MemeExportableCanvasElement | null;
    if (canvas) {
      canvas.drawCleanForExport?.();
      const dataUrl = canvas.toDataURL('image/png', 0.95);
      canvas.restoreInteractiveSelection?.();
      setCanvasSnapshotForYouTube(dataUrl);
    }
    navigateToTab('youtube');
  };

  const handleUpdateAudioConfig = (updates: Partial<MemeAudioConfig>) => {
    setAudioConfig((prev) => ({ ...prev, ...updates }));
  };

  // Play/Stop attached meme audio effect
  const handlePlayMemeAudio = () => {
    if (isPlayingAudio) {
      stopMemeAudio();
      setIsPlayingAudio(false);
      return;
    }

    if (!audioConfig.selectedEffectId && !audioConfig.customAudioUrl) {
      return;
    }

    setIsPlayingAudio(true);
    playMemeAudio(audioConfig, () => {
      setIsPlayingAudio(false);
    });
  };

  // Export Meme Video (.webm / .mp4) with embedded Audio Track
  const handleExportVideoWithAudio = async () => {
    const canvas = canvasRef.current as MemeExportableCanvasElement | null;
    if (!canvas) return;

    try {
      setIsExportingVideo(true);
      setExportProgress({ percent: 10, status: 'Preparing audio stream & canvas frames...' });

      // Clean canvas without dashed bounding box
      canvas.drawCleanForExport?.();

      const blob = await exportMemeVideoWithAudio(canvas, audioConfig, (percent, status) => {
        setExportProgress({ percent, status });
      });

      // Restore interactive selection box
      canvas.restoreInteractiveSelection?.();

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meme_video_${Date.now()}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);

      setIsExportingVideo(false);
      setExportProgress(null);
    } catch (err) {
      console.warn('Video export error:', err);
      canvas.restoreInteractiveSelection?.();
      setIsExportingVideo(false);
      setExportProgress(null);
    }
  };

  // Paste image directly into canvas with Ctrl+V
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              const dataUri = event.target?.result as string;
              if (dataUri) {
                handleCustomImageUpload(dataUri, 'Pasted Clipboard Image');
              }
            };
            reader.readAsDataURL(file);
          }
          break;
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const activeNavItem = STUDIO_NAV_ITEMS.find((item) => item.id === activeTab);

  const handleSaveCurrentMemeToCloud = async (title: string) => {
    await saveProjectToCloud({
      kind: 'meme',
      title,
      summary: textLayers.map((l) => l.text).filter(Boolean).join(' / ').slice(0, 350),
      templateId: activeTemplate?.id,
      tags: activeTemplate?.category ? [activeTemplate.category, filter] : [filter],
      payload: {
        templateId: activeTemplate?.id || '',
        filter,
        aspectRatio,
        textLayers: textLayers.map((l) => ({ ...l })),
        stickers: stickers.map((s) => ({ ...s })),
        audioEffectId: audioConfig.selectedEffectId || '',
      },
    });
  };

  const handleSaveCurrentAnimationToCloud = async (title: string) => {
    await saveProjectToCloud({
      kind: 'animation',
      title,
      summary: (animationPromptState.prompt || quantumScenePrompt).slice(0, 350),
      tags: ['animation', animationPromptState.presetId || 'custom'],
      payload: {
        prompt: animationPromptState.prompt || quantumScenePrompt,
        presetId: animationPromptState.presetId || 'master-timeline',
      },
    });
  };

  const handleLoadCloudProject = (project: CloudProjectRecord) => {
    if (project.kind === 'meme') {
      const payload = project.payload || {};
      const matchedTpl = MEME_TEMPLATES.find((t) => t.id === (project.templateId || payload.templateId));
      if (matchedTpl) {
        setActiveTemplate(matchedTpl);
        setCurrentImageSrc(matchedTpl.svgDataUri);
      }
      if (Array.isArray(payload.textLayers) && payload.textLayers.length > 0) {
        setTextLayers(payload.textLayers as TextLayer[]);
        setSelectedLayerId((payload.textLayers as TextLayer[])[0]?.id || null);
      }
      if (typeof payload.filter === 'string') {
        setFilter(payload.filter as CanvasFilter);
      }
      if (Array.isArray(payload.stickers)) {
        setStickers(payload.stickers as MemeSticker[]);
      }
      navigateToTab('meme');
      return;
    }

    if (project.kind === 'animation') {
      const payload = project.payload || {};
      setAnimationPromptState({
        prompt: typeof payload.prompt === 'string' ? payload.prompt : project.summary,
        presetId: typeof payload.presetId === 'string' ? payload.presetId : 'master-timeline',
        nonce: Date.now(),
      });
      navigateToTab('animation');
      return;
    }

    navigateToTab('cinema');
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex">
      {/* Streamlined Collapsible Studio Sidebar */}
      <StudioSidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'youtube') {
            handleOpenYouTubePublishFromMeme();
          } else {
            navigateToTab(tab);
          }
        }}
        collapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        mobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        showExperimentalLabs={showExperimentalLabs}
        onToggleExperimentalLabs={() => setShowExperimentalLabs((prev) => !prev)}
        subscription={subscription}
        creditBalance={creditBalance}
        onOpenCloudLibrary={() => setIsCloudDrawerOpen(true)}
        onOpenPlans={() => {
          setSubscriptionModalCategory('individual');
          setIsSubscriptionModalOpen(true);
        }}
        onOpenAndroid={() => setIsAndroidModalOpen(true)}
        onOpenDirectorChat={() => setIsDirectorChatOpen(true)}
        onOpenArchitecture={() => setIsArchModalOpen(true)}
      />

      {/* Right Column: Minimal Single-Row Top Bar + Main Viewport + Quiet Footer */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-[#090d16]/95 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between gap-4">
          {/* Left: Mobile drawer button + Contextual Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open studio navigation"
              className="lg:hidden min-h-[40px] min-w-[40px] rounded-lg border border-slate-800 bg-slate-900 text-slate-200 hover:text-white flex items-center justify-center shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-display font-semibold text-slate-400 whitespace-nowrap hidden sm:inline">
                MemeForge Studio
              </span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-white truncate">
                {activeNavItem?.label || 'Workspace'}
              </span>
            </nav>
          </div>

          {/* Right: Server Credits + Cloud Account + Single Contextual Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsSubscriptionModalOpen(true)}
              className="hidden sm:inline-flex min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-800 bg-[#111827] hover:bg-slate-800 text-xs font-medium text-amber-300 items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 tabular-figures"
              title="Server-enforced AI generation credits"
            >
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{creditBalance ? `${creditBalance.creditsRemaining} credits` : 'Credits'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCloudDrawerOpen(true)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-800 bg-[#111827] hover:bg-slate-800 text-xs font-medium text-slate-200 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Cloud className={`w-3.5 h-3.5 ${user ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>{user ? (user.displayName?.split(' ')[0] || 'Synced') : 'Cloud Sync'}</span>
              {user && (
                <span className="text-[11px] text-slate-400 tabular-figures hidden sm:inline">
                  · {cloudProjects.length}
                </span>
              )}
            </button>

            {activeTab === 'meme' ? (
              <button
                type="button"
                onClick={() => setIsMagicCaptionOpen(true)}
                className="min-h-[38px] px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Magic Caption</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsCloudDrawerOpen(true)}
                className="min-h-[38px] px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Save Project</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Studio Viewport */}
        <main className="flex-1 max-w-[1360px] w-full mx-auto p-4 sm:p-6 space-y-6">
        {!CORE_STUDIO_TABS.has(activeTab) && (
          <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-200">
            <span>
              <strong>Experimental Lab Preview:</strong> This workspace demonstrates UI concepts and simulated telemetry. Switch to <strong>Meme Studio</strong>, <strong>Text-to-Animation</strong>, or <strong>YouTube Studio</strong> for production workflows.
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('meme')}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 font-semibold whitespace-nowrap self-start sm:self-auto transition-colors"
            >
              Back to Meme Studio
            </button>
          </div>
        )}
        <Suspense fallback={<WorkspaceLoadingSkeleton />}>
        {/* 2060 TAB 1: QUANTUM-TEMPORAL DIT ENGINE HUB */}
        {activeTab === 'quantum' && (
          <QuantumEngineHubTab
            initialPrompt={quantumScenePrompt}
            onSendToCinema={(payload) => {
              setQuantumHandoffClip(payload);
              navigateToTab('cinema');
            }}
          />
        )}

        {/* TEXT-TO-ANIMATION VIDEO GENERATOR */}
        {activeTab === 'animation' && (
          <TextToAnimationTab
            key={animationPromptState.nonce}
            initialPrompt={animationPromptState.prompt}
            initialPresetId={animationPromptState.presetId}
            onSendToCinema={(payload) => {
              setQuantumHandoffClip(payload);
              navigateToTab('cinema');
            }}
          />
        )}

        {/* UNIFIED TIMELINE & CROSSOVER CHRONICLES */}
        {activeTab === 'chronicles' && (
          <UnifiedTimelineTab
            onSendToQuantum={(prompt) => {
              setQuantumScenePrompt(prompt);
              navigateToTab('quantum');
            }}
            onAnimateStory={(prompt, presetId) => {
              setAnimationPromptState({
                prompt,
                presetId,
                nonce: Date.now(),
              });
              navigateToTab('animation');
            }}
            onSendToDirectors={() => navigateToTab('director')}
          />
        )}

        {/* 2060 TAB 2: HOLOGRAPHIC 3D SPATIAL CANVAS */}
        {activeTab === 'holo' && (
          <HoloSpatialCanvasTab
            current2DTextLayers={textLayers}
            current2DImageSrc={currentImageSrc}
            onSendToQuantum={(prompt) => {
              setQuantumScenePrompt(prompt);
              navigateToTab('quantum');
            }}
          />
        )}

        {/* 2060 TAB 3: AUTONOMOUS MULTI-AGENT AI DIRECTORS */}
        {activeTab === 'director' && (
          <MultiAgentDirectorTab
            onApplyCameraAction={(_params) => {
              navigateToTab('holo');
            }}
            onSendToQuantum={(prompt) => {
              setQuantumScenePrompt(prompt);
              navigateToTab('quantum');
            }}
          />
        )}

        {/* 2060 TAB 4: EPOCH 2060 DIAGNOSTIC SUITE & TIME-TRAVEL SIMULATOR */}
        {activeTab === 'epoch' && <Epoch2060DiagnosticTab />}

        {/* TAB 0: ENTERPRISE B2B VIDEO SUITE */}
        {activeTab === 'enterprise' && (
          <EnterpriseB2BTab
            subscription={subscription}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
            onSendPromptToLeoStudio={(prompt) => {
              setLeoPublishContext({ title: 'Enterprise B2B Commercial', prompt });
              navigateToTab('leo');
            }}
          />
        )}

        {/* TAB 1: MEME GENERATOR & LIVE EDITOR */}
        {activeTab === 'meme' && (
          <div className="space-y-6">
            {/* Top Workspace Grid: Canvas (Left/Center) + Live Editor (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left & Center: Canvas Viewport (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <MemeCanvas
                  imageSrc={currentImageSrc}
                  textLayers={textLayers}
                  stickers={stickers}
                  filter={filter}
                  aspectRatio={aspectRatio}
                  selectedLayerId={selectedLayerId}
                  onSelectLayer={setSelectedLayerId}
                  onUpdateLayerPosition={handleUpdateLayerPosition}
                  onUpdateStickerPosition={handleUpdateStickerPosition}
                  onDropImageAsTemplate={handleDropImageAsTemplate}
                  canvasRefOut={canvasRef}
                  isPlayingAudio={isPlayingAudio}
                  activeAudioName={audioConfig.customAudioName || activeAudioEffect?.name}
                />

                {/* Quick Action Bar under Canvas */}
                <div className="p-3 bg-slate-900 border border-slate-800 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-lg">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setIsMagicCaptionOpen(true)}
                      className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      Magic Caption AI
                    </button>

                    <button
                      onClick={handleAddLayer}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors border border-slate-700"
                    >
                      <Plus className="w-3.5 h-3.5 text-amber-400" />
                      Add Text
                    </button>

                    {/* Audio Layer Quick Test Controls */}
                    {(audioConfig.selectedEffectId || audioConfig.customAudioUrl) && (
                      <div className="flex items-center gap-1.5 p-1 px-2 bg-slate-950 border border-amber-500/30 rounded-xl">
                        <span className="text-sm">{activeAudioEffect?.emoji || '🎵'}</span>
                        <span className="text-xs font-bold text-amber-300 hidden md:inline truncate max-w-[100px]">
                          {audioConfig.customAudioName || activeAudioEffect?.name || 'Meme SFX'}
                        </span>
                        <button
                          onClick={handlePlayMemeAudio}
                          className={`px-2 py-1 text-xs font-bold rounded-lg flex items-center gap-1 transition-all ${
                            isPlayingAudio
                              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                              : 'bg-slate-800 hover:bg-slate-700 text-amber-300'
                          }`}
                          title="Play Meme with attached audio"
                        >
                          {isPlayingAudio ? (
                            <>
                              <Square className="w-3 h-3 fill-current" />
                              <span>Stop</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3 fill-current" />
                              <span>Play Sound</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Sell on Marketplace Quick Button */}
                    <button
                      onClick={() => {
                        handleListMemeForSale({
                          title: activeTemplate?.name || 'Custom Viral Meme',
                          mood: activeTemplate?.mood || 'Sarcastic',
                          priceCrypto: 0.005,
                          priceUpiInr: 49,
                        });
                        navigateToTab('market');
                      }}
                      className="px-3 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold text-xs rounded-xl border border-emerald-500/30 flex items-center gap-1.5 transition-all"
                      title="Sell this created meme on the marketplace for Crypto & UPI"
                    >
                      <Coins className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="hidden sm:inline">Sell Meme</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Quick Video Export Button when Audio is Attached */}
                    {(audioConfig.selectedEffectId || audioConfig.customAudioUrl) && (
                      <button
                        onClick={handleExportVideoWithAudio}
                        disabled={isExportingVideo}
                        className="px-3 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs rounded-xl shadow-md shadow-purple-600/20 transition-all flex items-center gap-1.5"
                        title="Export Video Meme with Audio (.webm)"
                      >
                        <Film className="w-3.5 h-3.5 text-amber-300" />
                        <span className="hidden sm:inline">
                          {isExportingVideo ? 'Exporting...' : 'Export Video'}
                        </span>
                      </button>
                    )}

                    <button
                      onClick={handleCopyToClipboard}
                      className="px-3 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold rounded-xl border border-slate-800 transition-colors flex items-center gap-1.5"
                    >
                      {copiedToast ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleOpenYouTubePublishFromMeme}
                      className="px-3.5 py-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 text-white text-xs font-black rounded-xl shadow-md shadow-red-600/30 transition-all flex items-center gap-1.5"
                      title="Publish Meme to YouTube with Gemini 4 Hydrogen"
                    >
                      <Youtube className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Publish to YouTube</span>
                    </button>

                    <button
                      onClick={() => handleDownload('png')}
                      className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold rounded-xl shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export PNG
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Live Customizer Editor Toolbar (5 cols) */}
              <div className="lg:col-span-5">
                <MemeToolbar
                  textLayers={textLayers}
                  selectedLayerId={selectedLayerId}
                  onSelectLayer={setSelectedLayerId}
                  onUpdateLayer={handleUpdateLayer}
                  onAddLayer={handleAddLayer}
                  onRemoveLayer={handleRemoveLayer}
                  stickers={stickers}
                  onAddSticker={handleAddSticker}
                  onRemoveSticker={handleRemoveSticker}
                  onClearStickers={handleClearStickers}
                  filter={filter}
                  onFilterChange={(f) => {
                    setFilter(f);
                    recordSnapshot(`Applied filter: ${f}`);
                  }}
                  aspectRatio={aspectRatio}
                  onAspectRatioChange={(r) => {
                    setAspectRatio(r);
                    recordSnapshot(`Changed aspect ratio to ${r}`);
                  }}
                  onDownload={handleDownload}
                  onCopyToClipboard={handleCopyToClipboard}
                  copiedToast={copiedToast}
                  audioConfig={audioConfig}
                  onChangeAudioConfig={handleUpdateAudioConfig}
                  onExportVideoWithAudio={handleExportVideoWithAudio}
                  isExportingVideo={isExportingVideo}
                  exportProgress={exportProgress}
                />
              </div>
            </div>

            {/* Bottom: Trending Meme Templates with Tag & Mood Filter */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <span>Meme Template Library &amp; Mood Filters</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Filter by Mood (Sad, Sarcastic, Big Brain), Category (Classic, Trending), or custom Tags
                  </p>
                </div>
              </div>

              <MemeTemplateSelector
                onSelectTemplate={handleSelectTemplate}
                onCustomImageUpload={handleCustomImageUpload}
                activeTemplateId={activeTemplate?.id || null}
                onOpenCheckout={handleOpenCheckout}
                unlockedTemplateIds={unlockedTemplateIds}
              />
            </div>
          </div>
        )}

        {/* TAB 2: MARKETPLACE & CRYPTO / UPI HUB */}
        {activeTab === 'market' && (
          <MarketplaceTab
            wallet={wallet}
            transactions={transactions}
            onOpenCheckout={handleOpenCheckout}
            onDepositFaucet={handleDepositFaucet}
            currentCanvasImage={currentImageSrc}
            onListMemeForSale={handleListMemeForSale}
            listings={marketplaceListings}
          />
        )}

        {/* TAB 3: LEO VIDEO STUDIO */}
        {activeTab === 'leo' && (
          <LeoStudioTab
            subscription={subscription}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
            onOpenCinemaVfx={() => navigateToTab('cinema')}
            onOpenEnterpriseB2B={() => navigateToTab('enterprise')}
            onOpenYouTubePublish={(title, prompt) => {
              if (title && prompt) setLeoPublishContext({ title, prompt });
              navigateToTab('youtube');
            }}
          />
        )}

        {/* TAB 4: CINEMA VFX STUDIO (32K / 1000 FPS / 192 kHz) */}
        {activeTab === 'cinema' && (
          <CinemaVfxEditorTab
            subscription={subscription}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
            incomingClip={quantumHandoffClip}
            onClearIncomingClip={() => setQuantumHandoffClip(null)}
          />
        )}

        {/* TAB 5: PUBLISH TO YOUTUBE (DATA API v3, GEMINI 4 ARGON & WORKMANAGER) */}
        {activeTab === 'youtube' && (
          <YouTubePublishTab
            currentMemeCanvasSnapshot={canvasSnapshotForYouTube || currentImageSrc}
            currentMemeTitle={activeTemplate?.name || 'Meme Masterpiece'}
            leoVideoTitle={leoPublishContext?.title || 'Neon Odyssey: Hyper-Reality'}
            leoVideoPrompt={leoPublishContext?.prompt || 'A cyberpunk courier gliding on an anti-gravity hoverboard through rain-slicked Tokyo skyscrapers, neon reflections, 4K detail'}
            onOpenMemeStudio={() => navigateToTab('meme')}
            onOpenLeoStudio={() => navigateToTab('leo')}
          />
        )}

        {/* TAB 5: TEAM WORKSPACE & COLLABORATION */}
        {activeTab === 'team' && (
          <TeamWorkspaceTab
            versionHistory={versionHistory}
            onRollback={handleRollback}
            subscription={subscription}
            onOpenSubscriptionModal={(category?: 'individual' | 'company') => {
              setSubscriptionModalCategory(category || 'company');
              setIsSubscriptionModalOpen(true);
            }}
          />
        )}
        </Suspense>
      </main>

      {/* Lazy-Loaded Studio Modals (fetched only when opened) */}
      <Suspense fallback={null}>
        {isMagicCaptionOpen && (
          <MagicCaptionModal
            isOpen={isMagicCaptionOpen}
            onClose={() => setIsMagicCaptionOpen(false)}
            onSelectCaption={handleApplyMagicCaption}
            currentImagePreview={currentImageSrc}
            templateName={activeTemplate?.name || 'Custom Image'}
          />
        )}

        {isDirectorChatOpen && (
          <AiDirectorChatModal
            isOpen={isDirectorChatOpen}
            onClose={() => setIsDirectorChatOpen(false)}
          />
        )}

        {isAndroidModalOpen && (
          <AndroidPackageModal
            isOpen={isAndroidModalOpen}
            onClose={() => setIsAndroidModalOpen(false)}
          />
        )}

        {isCheckoutOpen && (
          <MarketplaceCheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            onSwitchToMemeStudio={() => {
              setIsCheckoutOpen(false);
              setActiveTab('meme');
            }}
            template={checkoutTemplate}
            wallet={wallet}
            onSuccessCrypto={handleSuccessCrypto}
            onSuccessUpi={handleSuccessUpi}
            onDepositFaucet={handleDepositFaucet}
          />
        )}

        {isSubscriptionModalOpen && (
          <SubscriptionModal
            isOpen={isSubscriptionModalOpen}
            onClose={() => setIsSubscriptionModalOpen(false)}
            subscription={subscription}
            creditBalance={creditBalance}
            onRefreshCredits={refreshServerCredits}
            initialPlanCategory={subscriptionModalCategory}
            onUpdateSubscription={() => {
              void refreshServerCredits();
            }}
          />
        )}

        {legalDocModal !== null && (
          <LegalDocsModal
            isOpen={legalDocModal !== null}
            onClose={() => setLegalDocModal(null)}
            initialDoc={legalDocModal || 'terms'}
          />
        )}

        {isArchModalOpen && (
          <HardwareArchitectureModal
            isOpen={isArchModalOpen}
            onClose={() => setIsArchModalOpen(false)}
          />
        )}
      </Suspense>

      {/* Account & Firestore Cloud Sync Drawer */}
      <CloudProjectsDrawer
        isOpen={isCloudDrawerOpen}
        onClose={() => setIsCloudDrawerOpen(false)}
        onSaveCurrentMeme={handleSaveCurrentMemeToCloud}
        onSaveCurrentAnimation={handleSaveCurrentAnimationToCloud}
        onLoadProject={handleLoadCloudProject}
      />

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Quiet Studio Footer */}
      <footer className="mt-auto border-t border-slate-800/80 bg-[#090d16] px-4 sm:px-6 py-3 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-slate-400">
          <span>MemeForge Studio</span>
          <span aria-hidden="true">·</span>
          <span>Offline-first PWA &amp; Cloud Sync</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500">
          <span className="hidden md:inline">
            Paste image with <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">Ctrl+V</kbd>
          </span>
          <span className="hidden md:inline text-slate-700" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setLegalDocModal('terms')}
            className="hover:text-slate-200 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Terms
          </button>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setLegalDocModal('privacy')}
            className="hover:text-slate-200 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Privacy
          </button>
        </div>
      </footer>
      </div>
    </div>
  );
}
