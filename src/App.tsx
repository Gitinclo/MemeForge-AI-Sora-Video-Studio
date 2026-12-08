import React, { useState, useRef, useEffect } from 'react';
import { MemeCanvas } from './components/MemeCanvas';
import { MemeToolbar } from './components/MemeToolbar';
import { MemeTemplateSelector } from './components/MemeTemplateSelector';
import { MagicCaptionModal } from './components/MagicCaptionModal';
import { LeoStudioTab } from './components/LeoStudioTab';
import { TeamWorkspaceTab } from './components/TeamWorkspaceTab';
import { AiDirectorChatModal } from './components/AiDirectorChatModal';
import { AndroidPackageModal } from './components/AndroidPackageModal';
import { MarketplaceTab } from './components/MarketplaceTab';
import { MarketplaceCheckoutModal } from './components/MarketplaceCheckoutModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { CinemaVfxEditorTab } from './components/CinemaVfxEditorTab';
import { YouTubePublishTab } from './components/YouTubePublishTab';
import { EnterpriseB2BTab } from './components/EnterpriseB2BTab';
import { LegalDocsModal } from './components/LegalDocsModal';
import { HoloSpatialCanvasTab } from './components/HoloSpatialCanvasTab';
import { QuantumEngineHubTab } from './components/QuantumEngineHubTab';
import { MultiAgentDirectorTab } from './components/MultiAgentDirectorTab';
import { Epoch2060DiagnosticTab } from './components/Epoch2060DiagnosticTab';
import { UnifiedTimelineTab } from './components/UnifiedTimelineTab';
import { TextToAnimationTab } from './components/TextToAnimationTab';
import { HardwareArchitectureModal } from './components/HardwareArchitectureModal';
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
  Sparkles,
  Download,
  Copy,
  Layers,
  Film,
  Users,
  MessageSquare,
  RotateCcw,
  Plus,
  Sliders,
  Check,
  Flame,
  Camera,
  Share2,
  Smartphone,
  Package,
  ShoppingBag,
  Coins,
  CreditCard,
  Music,
  Volume2,
  Play,
  Square,
  Crown,
  Building2,
  Boxes,
  SquarePlay as Youtube,
  Briefcase,
  Box,
  Cpu,
  ShieldCheck,
  MoreVertical,
  X,
  Server,
  BookOpen,
  Clapperboard,
} from 'lucide-react';

type StudioTab =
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

const TAB_TO_MODE: Record<StudioTab, 'synthesize' | 'composite' | 'compute'> = {
  quantum: 'synthesize',
  animation: 'synthesize',
  chronicles: 'synthesize',
  director: 'synthesize',
  leo: 'synthesize',
  meme: 'synthesize',
  holo: 'composite',
  cinema: 'composite',
  youtube: 'composite',
  team: 'composite',
  epoch: 'compute',
  enterprise: 'compute',
  market: 'compute',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>('quantum');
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
  const [studioModeFilter, setStudioModeFilter] = useState<'all' | 'synthesize' | 'composite' | 'compute'>('all');

  const navigateToTab = (tab: StudioTab) => {
    setActiveTab(tab);
    setStudioModeFilter((prev) => (prev === 'all' ? 'all' : TAB_TO_MODE[tab]));
  };

  // User Subscription State (persisted in localStorage, default Free)
  const [subscription, setSubscription] = useState<UserSubscription>(() => {
    try {
      const saved = localStorage.getItem('memeforge_subscription');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return {
      plan: 'free',
      isActive: true,
      country: 'IN',
      priceInr: 0,
    };
  });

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
    const canvas = canvasRef.current;
    let preview = currentImageSrc;
    if (canvas) {
      (canvas as any).drawCleanForExport?.();
      preview = canvas.toDataURL('image/png', 0.9);
      (canvas as any).restoreInteractiveSelection?.();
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
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Draw clean without dashed selection box
    (canvas as any).drawCleanForExport?.();

    const mimeType =
      format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
    const dataUrl = canvas.toDataURL(mimeType, 0.95);

    // Restore interactive selection box
    (canvas as any).restoreInteractiveSelection?.();

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `meme_${Date.now()}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // BUG FIX: Pristine clipboard copy without selection rectangle baked in
  const handleCopyToClipboard = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Draw clean without dashed selection box
    (canvas as any).drawCleanForExport?.();

    try {
      canvas.toBlob(async (blob) => {
        // Restore interactive selection box
        (canvas as any).restoreInteractiveSelection?.();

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
      (canvas as any).restoreInteractiveSelection?.();
      console.warn('Clipboard error:', e);
    }
  };

  // Capture canvas snapshot and open YouTube Publish Tab
  const handleOpenYouTubePublishFromMeme = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      (canvas as any).drawCleanForExport?.();
      const dataUrl = canvas.toDataURL('image/png', 0.95);
      (canvas as any).restoreInteractiveSelection?.();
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
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      setIsExportingVideo(true);
      setExportProgress({ percent: 10, status: 'Preparing audio stream & canvas frames...' });

      // Clean canvas without dashed bounding box
      (canvas as any).drawCleanForExport?.();

      const blob = await exportMemeVideoWithAudio(canvas, audioConfig, (percent, status) => {
        setExportProgress({ percent, status });
      });

      // Restore interactive selection box
      (canvas as any).restoreInteractiveSelection?.();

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
      (canvas as any).restoreInteractiveSelection?.();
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Main Navigation Header - 2060 Cybernetic Dark HUD */}
      <header className="sticky top-0 z-40 w-full overflow-x-hidden bg-[#080C14]/95 backdrop-blur-xl border-b border-slate-800/80 px-3 sm:px-6 py-2.5 flex flex-col gap-2">
        {/* Row 1: Brand Identity (Left) + Studio Quick Actions (Right) */}
        <div className="flex items-center justify-between gap-2 w-full min-w-0">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-purple-600 flex items-center justify-center text-slate-950 font-black shadow-md shadow-cyan-500/20 shrink-0">
              <Cpu className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-nowrap">
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-white whitespace-nowrap">
                  MemeForge 2060
                </span>
                <button
                  type="button"
                  onClick={() => setIsArchModalOpen(true)}
                  className="text-[9px] sm:text-[10px] font-mono px-1.5 sm:px-2 py-0.5 rounded bg-cyan-950/90 hover:bg-cyan-900 text-cyan-300 border border-cyan-700/80 uppercase cursor-pointer flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                  title="Inspect 06/11/2026 Hardware Architect & Software Architecture Specifications"
                >
                  <span>06/11/2026</span>
                  <span className="hidden sm:inline">ARCHITECT</span>
                  <Server className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-cyan-400" />
                </button>
              </div>
              <div className="text-[10px] text-slate-400 hidden lg:flex items-center gap-1.5 font-mono">
                <span>Quantum DiT</span>
                <span aria-hidden="true">·</span>
                <span>Holo 3D</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400">64-Bit Resilient</span>
              </div>
            </div>
          </div>

          {/* Mobile Right: Compact Plan & Overflow Menu (Hidden on Desktop) */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                setSubscriptionModalCategory(subscription.plan === 'company_team' ? 'company' : 'individual');
                setIsSubscriptionModalOpen(true);
              }}
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 bg-slate-900 border border-slate-800 text-amber-300 hover:text-white whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                {subscription.isActive && subscription.plan === 'company_team'
                  ? 'Team'
                  : subscription.isActive && subscription.plan === 'india_pro'
                  ? 'Pro'
                  : 'Plans'}
              </span>
            </button>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="More Actions"
              className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
              title="More Actions"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4 text-cyan-400" /> : <MoreVertical className="w-4 h-4" />}
            </button>
          </div>

          {/* Desktop Right: Quick Action Buttons (Hidden on Mobile) */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {/* PWA Install Button */}
            <PWAInstallButton />

            {/* Subscription Plan button (Individual ₹999/mo or Team ₹99,999/mo) */}
            <button
              onClick={() => {
                setSubscriptionModalCategory(subscription.plan === 'company_team' ? 'company' : 'individual');
                setIsSubscriptionModalOpen(true);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-sm whitespace-nowrap ${
                subscription.isActive && subscription.plan === 'company_team'
                  ? 'bg-gradient-to-r from-purple-600/30 via-indigo-600/30 to-cyan-500/30 hover:from-purple-600/40 text-cyan-300 border border-cyan-500/50'
                  : subscription.isActive && subscription.plan === 'india_pro'
                  ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 text-emerald-300 border border-emerald-500/40'
                  : 'bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-indigo-500/20 hover:from-amber-500/30 text-amber-300 hover:text-white border border-amber-500/40'
              }`}
              title="Manage Subscriptions: Individual Pro (₹999/mo) or Team Enterprise (₹99,999/mo)"
            >
              {subscription.isActive && subscription.plan === 'company_team' ? (
                <Building2 className="w-4 h-4 text-cyan-400" />
              ) : (
                <Crown className="w-4 h-4 text-amber-400" />
              )}
              <span className="w-3.5 h-2.5 rounded-xs overflow-hidden flex flex-col border border-white/20 shrink-0">
                <span className="h-1/3 bg-[#FF9933] w-full" />
                <span className="h-1/3 bg-white w-full flex items-center justify-center">
                  <span className="w-0.5 h-0.5 rounded-full bg-[#000080]" />
                </span>
                <span className="h-1/3 bg-[#138808] w-full" />
              </span>
              <span>
                {subscription.isActive && subscription.plan === 'company_team'
                  ? 'Team (₹99,999)'
                  : subscription.isActive && subscription.plan === 'india_pro'
                  ? 'Pro (₹999)'
                  : 'Plans: ₹999 / ₹99,999'}
              </span>
            </button>

            {/* Android APK & AAB Packaging Modal Button */}
            <button
              onClick={() => setIsAndroidModalOpen(true)}
              className="min-h-[38px] px-3 py-1.5 bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 hover:from-emerald-500/25 hover:to-cyan-500/25 text-emerald-300 hover:text-emerald-200 rounded-xl border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm whitespace-nowrap"
              title="Build and export Android APK & AAB packages"
            >
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <span>Export APK</span>
            </button>

            {/* AI Co-Director / Comedy writer button */}
            <button
              onClick={() => setIsDirectorChatOpen(true)}
              className="min-h-[38px] px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-amber-300 rounded-xl border border-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              title="Ask AI Co-Director for joke ideas"
            >
              <MessageSquare className="w-4 h-4 text-purple-400" />
              <span>AI Director</span>
            </button>

            {/* Core Feature: Magic Caption Prominent Button */}
            {activeTab === 'meme' && (
              <button
                onClick={() => setIsMagicCaptionOpen(true)}
                className="min-h-[38px] px-3.5 py-1.5 bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-purple-500/25 transition-all whitespace-nowrap"
              >
                <Wand2 className="w-4 h-4 text-amber-300" />
                <span>Magic Caption</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: 3-Mode Studio Grouping + Filtered Studio Tabs */}
        <div className="flex flex-col md:flex-row md:items-center gap-1.5 sm:gap-2 w-full min-w-0">
          {/* 3-Mode Studio Grouping: Synthesize, Composite, Compute */}
          <div className="flex items-center justify-between sm:justify-start gap-1 bg-slate-900/95 p-1 rounded-xl border border-slate-800 text-[11px] font-mono shrink-0 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setStudioModeFilter('all')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                studioModeFilter === 'all'
                  ? 'bg-slate-800 text-white font-bold'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              ALL
            </button>
            <button
              onClick={() => {
                setStudioModeFilter('synthesize');
                if (['holo', 'cinema', 'youtube', 'team', 'epoch', 'enterprise', 'market'].includes(activeTab)) {
                  setActiveTab('quantum');
                }
              }}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                studioModeFilter === 'synthesize'
                  ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-800/80 shadow-sm'
                  : 'text-slate-400 hover:text-cyan-300'
              }`}
            >
              SYNTHESIZE
            </button>
            <button
              onClick={() => {
                setStudioModeFilter('composite');
                if (['quantum', 'animation', 'chronicles', 'director', 'leo', 'meme', 'epoch', 'enterprise', 'market'].includes(activeTab)) {
                  setActiveTab('cinema');
                }
              }}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                studioModeFilter === 'composite'
                  ? 'bg-indigo-950 text-indigo-300 font-bold border border-indigo-800/80 shadow-sm'
                  : 'text-slate-400 hover:text-indigo-300'
              }`}
            >
              COMPOSITE
            </button>
            <button
              onClick={() => {
                setStudioModeFilter('compute');
                if (['quantum', 'animation', 'chronicles', 'director', 'leo', 'meme', 'holo', 'cinema', 'youtube', 'team'].includes(activeTab)) {
                  setActiveTab('epoch');
                }
              }}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                studioModeFilter === 'compute'
                  ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-800/80 shadow-sm'
                  : 'text-slate-400 hover:text-emerald-300'
              }`}
            >
              COMPUTE
            </button>
          </div>

          {/* Studio Navigation Tabs with Smooth Horizontal Scroll */}
          <div className="flex-1 min-w-0 overflow-x-auto touch-pan-x flex items-center gap-1.5 p-1 bg-slate-900/90 rounded-xl border border-slate-800 no-scrollbar">
            {/* SYNTHESIZE TABS */}
            {(studioModeFilter === 'all' || studioModeFilter === 'synthesize') && (
              <>
                <button
                  onClick={() => setActiveTab('quantum')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'quantum'
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Quantum DiT</span>
                </button>

                <button
                  onClick={() => setActiveTab('animation')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'animation'
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Clapperboard className="w-3.5 h-3.5" />
                  <span>Text-to-Animation</span>
                </button>

                <button
                  onClick={() => setActiveTab('chronicles')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'chronicles'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Chronicles</span>
                </button>

                <button
                  onClick={() => setActiveTab('director')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'director'
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>AI Directors</span>
                </button>

                <button
                  onClick={() => setActiveTab('leo')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'leo'
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>LEO 8K</span>
                </button>

                <button
                  onClick={() => setActiveTab('meme')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'meme'
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="text-xs">🎭</span>
                  <span>Meme 2D</span>
                </button>
              </>
            )}

            {/* COMPOSITE TABS */}
            {(studioModeFilter === 'all' || studioModeFilter === 'composite') && (
              <>
                <button
                  onClick={() => setActiveTab('holo')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'holo'
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>Holo 3D</span>
                </button>

                <button
                  onClick={() => setActiveTab('cinema')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'cinema'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Boxes className="w-3.5 h-3.5" />
                  <span>Cinema VFX</span>
                </button>

                <button
                  onClick={() => handleOpenYouTubePublishFromMeme()}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'youtube'
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Youtube className="w-3.5 h-3.5 text-red-500" />
                  <span>YouTube</span>
                </button>

                <button
                  onClick={() => setActiveTab('team')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'team'
                      ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Team</span>
                </button>
              </>
            )}

            {/* COMPUTE TABS */}
            {(studioModeFilter === 'all' || studioModeFilter === 'compute') && (
              <>
                <button
                  onClick={() => setActiveTab('epoch')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'epoch'
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Epoch 2060</span>
                </button>

                <button
                  onClick={() => setActiveTab('enterprise')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'enterprise'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 text-blue-400" />
                  <span>Enterprise B2B</span>
                </button>

                <button
                  onClick={() => setActiveTab('market')}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    activeTab === 'market'
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Market</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Quick Action Dropdown Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden w-full p-3 rounded-xl bg-slate-900/95 border border-slate-800 flex flex-col gap-2 mt-1">
            <div className="text-[11px] font-mono text-cyan-400 border-b border-slate-800 pb-1.5 flex justify-between items-center">
              <span>QUICK ACTIONS</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
              <button
                onClick={() => {
                  setIsArchModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="col-span-2 p-2.5 rounded-lg bg-cyan-950/60 border border-cyan-700/60 flex items-center justify-center gap-2 text-cyan-300 font-mono font-semibold"
              >
                <Server className="w-4 h-4 text-cyan-400" />
                <span>06/11/2026 Hardware &amp; Software Specs</span>
              </button>
              <button
                onClick={() => {
                  setIsAndroidModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center gap-2 text-emerald-300"
              >
                <Smartphone className="w-4 h-4" />
                <span>Export APK / AAB</span>
              </button>
              <button
                onClick={() => {
                  setIsDirectorChatOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center gap-2 text-purple-300"
              >
                <MessageSquare className="w-4 h-4" />
                <span>AI Director Chat</span>
              </button>
              <button
                onClick={() => {
                  setLegalDocModal('terms');
                  setIsMobileMenuOpen(false);
                }}
                className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center gap-2 text-slate-300"
              >
                <span>Terms & Conditions</span>
              </button>
              <button
                onClick={() => {
                  setLegalDocModal('privacy');
                  setIsMobileMenuOpen(false);
                }}
                className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center gap-2 text-slate-300"
              >
                <span>Privacy Policy</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Studio Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 space-y-6">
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
                      title="Publish Meme to YouTube with Gemini 4 Argon"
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
      </main>

      {/* Floating Magic Caption Modal */}
      <MagicCaptionModal
        isOpen={isMagicCaptionOpen}
        onClose={() => setIsMagicCaptionOpen(false)}
        onSelectCaption={handleApplyMagicCaption}
        currentImagePreview={currentImageSrc}
        templateName={activeTemplate?.name || 'Custom Image'}
      />

      {/* Floating AI Co-Director Chat Modal */}
      <AiDirectorChatModal
        isOpen={isDirectorChatOpen}
        onClose={() => setIsDirectorChatOpen(false)}
      />

      {/* Floating Android APK & AAB Packaging Modal */}
      <AndroidPackageModal
        isOpen={isAndroidModalOpen}
        onClose={() => setIsAndroidModalOpen(false)}
      />

      {/* Floating Marketplace Crypto & UPI Checkout Modal */}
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

      {/* India Creator Pro (₹999 / mo) & Team Enterprise (₹99,999 / mo) Subscription Modal */}
      <SubscriptionModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
        subscription={subscription}
        initialPlanCategory={subscriptionModalCategory}
        onUpdateSubscription={(updated) => {
          setSubscription(updated);
          try {
            localStorage.setItem('memeforge_subscription', JSON.stringify(updated));
          } catch (e) {
            console.error(e);
          }
        }}
      />

      {/* Terms & Privacy Policy Legal Modal */}
      <LegalDocsModal
        isOpen={legalDocModal !== null}
        onClose={() => setLegalDocModal(null)}
        initialDoc={legalDocModal || 'terms'}
      />

      {/* 06/11/2026 Hardware Architect & Software Architecture Modal */}
      <HardwareArchitectureModal
        isOpen={isArchModalOpen}
        onClose={() => setIsArchModalOpen(false)}
      />

      {/* Footer info bar - 2060 Clean Unboxed Typography */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950 px-4 py-3 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
          <span>MemeForge 2060 Studio</span>
          <span aria-hidden="true">·</span>
          <span>Universal 2060.01.01 Architecture</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-400 font-semibold">64-Bit Resilient</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-500">
          <span className="hidden md:inline">
            Paste image with <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">Ctrl+V</kbd>
          </span>
          <span className="hidden md:inline text-slate-700">•</span>
          <button
            type="button"
            onClick={() => setLegalDocModal('terms')}
            className="hover:text-amber-300 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Terms &amp; Conditions
          </button>
          <span className="text-slate-700">•</span>
          <button
            type="button"
            onClick={() => setLegalDocModal('privacy')}
            className="hover:text-cyan-300 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
        </div>
      </footer>
    </div>
  );
}
