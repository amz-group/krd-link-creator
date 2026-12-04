import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  ChevronDown,
  Cloud,
  CloudUpload,
  Copy,
  CreditCard,
  Eye,
  Globe,
  Layers,
  LayoutTemplate,
  LogIn,
  LogOut,
  Menu,
  Palette,
  Plus,
  QrCode,
  Shield,
  ShieldCheck,
  Smartphone,
  Tv,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { auth } from './firebase';
import {
  checkHandleAvailability,
  createCloudBioPage,
  deleteCloudBioPage,
  fetchPublicPageByHandle,
  HANDLE_REGEX,
  subscribeUserAccountProfile,
  subscribeUserPages,
  syncUserAccount,
  updateCloudBioPage,
} from './services/bioService';
import {
  BioBlock,
  BioProfile,
  ProfileAnalytics,
  WorkspaceSection,
} from './types/bio';
import {
  ASSET_PATHS,
  createInitialProfileFromTemplate,
  ProfileTemplate,
} from './data/templates';
import {
  buildShareableUrl,
  decodeProfileFromShareParam,
  sanitizeHandle,
} from './utils/share';
import {
  AppLang,
  LANG_META,
  TRANSLATIONS,
} from './i18n/translations';
import { BioPageView } from './components/BioPageView';
import { ProfileEditor } from './components/ProfileEditor';
import { BlocksEditor } from './components/BlocksEditor';
import { MenuBuilder } from './components/MenuBuilder';
import { DesignEditor } from './components/DesignEditor';
import { PagesManager } from './components/PagesManager';
import { PricingView, PlanTierId } from './components/PricingView';
import { AdminOrdersView } from './components/AdminOrdersView';
import {
  DEFAULT_PAYMENT_CONFIG,
  isAdminUser,
  PaymentConfig,
  PaymentOrderRecord,
  PLAN_LIMITS,
  subscribeAllPaymentOrders,
  subscribePaymentConfig,
  subscribeUserPaymentOrders,
  subscribeUserSubscription,
  UserSubscriptionRecord,
} from './services/paymentService';
import { TemplatesGallery } from './components/TemplatesGallery';
import { PublicDirectoryView } from './components/PublicDirectoryView';
import { ShareQrStudio } from './components/ShareQrStudio';
import { AnalyticsView } from './components/AnalyticsView';
import { AccountSecurityPanel } from './components/AccountSecurityPanel';
import { AuthModal } from './components/AuthModal';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import {
  OfflineIndicator,
  PWAInstallButton,
} from './components/PWAInstallButton';

const STORAGE_LANG_KEY = 'kurdlink_lang_v1';
const STORAGE_DRAFTS_KEY = 'kurdlink_local_drafts_v3';
const STORAGE_ANALYTICS_KEY = 'kurdlink_analytics_v1';

const LANG_ORDER: AppLang[] = ['en', 'ku', 'ar'];

const BUILDER_SECTIONS: ReadonlySet<WorkspaceSection> = new Set([
  'media',
  'business',
  'menu',
  'profile',
  'design',
  'pages',
]);

const EMPTY_ANALYTICS: ProfileAnalytics = {
  views: 0,
  clicksByBlock: {},
  recentEvents: [],
};

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

function loadInitialLang(): AppLang {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'en' || saved === 'ku' || saved === 'ar') {
      return saved;
    }
  } catch {
    // Fallback to English primary
  }
  return 'en';
}

function loadLocalDrafts(lang: AppLang): BioProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_DRAFTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BioProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback
  }
  return [createInitialProfileFromTemplate('academic-researcher', lang)];
}

function loadAnalyticsMap(): Record<string, ProfileAnalytics> {
  try {
    const raw = localStorage.getItem(STORAGE_ANALYTICS_KEY);
    if (raw) return JSON.parse(raw) as Record<string, ProfileAnalytics>;
  } catch {
    // Ignore
  }
  return {};
}

function readRouteIntent(): {
  encodedProfile: BioProfile | null;
  publicHandle: string | null;
} {
  if (typeof window === 'undefined') {
    return { encodedProfile: null, publicHandle: null };
  }
  const hash = window.location.hash;
  if (hash && hash.startsWith('#p=')) {
    const decoded = decodeProfileFromShareParam(hash.slice(3));
    if (decoded) return { encodedProfile: decoded, publicHandle: null };
  }
  const params = new URLSearchParams(window.location.search);
  const p = params.get('p');
  if (p) {
    const decoded = decodeProfileFromShareParam(p);
    if (decoded) return { encodedProfile: decoded, publicHandle: null };
  }
  const u = params.get('u');
  if (u && u.trim()) {
    return { encodedProfile: null, publicHandle: sanitizeHandle(u) };
  }
  return { encodedProfile: null, publicHandle: null };
}

interface SidebarNavItem {
  id: WorkspaceSection;
  label: string;
  icon: React.FC<{ className?: string }>;
  count?: number;
}

export default function App() {
  const [lang, setLang] = useState<AppLang>(loadInitialLang);
  const t = TRANSLATIONS[lang];
  const dir = LANG_META[lang].dir;
  const isRtl = dir === 'rtl';

  const initialRoute = useMemo(() => readRouteIntent(), []);
  const [sharedProfile, setSharedProfile] = useState<BioProfile | null>(
    initialRoute.encodedProfile
  );
  const [publicRouteHandle, setPublicRouteHandle] = useState<string | null>(
    initialRoute.publicHandle
  );
  const [publicPageData, setPublicPageData] = useState<BioProfile | null>(null);
  const [publicPageLoading, setPublicPageLoading] = useState<boolean>(
    Boolean(initialRoute.publicHandle)
  );
  const [publicPageNotFound, setPublicPageNotFound] = useState<boolean>(false);

  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [, setUserRefreshTick] = useState<number>(0);

  const [localDrafts, setLocalDrafts] = useState<BioProfile[]>(() =>
    loadLocalDrafts(loadInitialLang())
  );
  const [cloudPages, setCloudPages] = useState<BioProfile[]>([]);
  const [activePageId, setActivePageId] = useState<string>(
    () => loadLocalDrafts(loadInitialLang())[0].id
  );
  const [dirtyCloudIds, setDirtyCloudIds] = useState<Record<string, boolean>>({});
  const [isPublishing, setIsPublishing] = useState<boolean>(false);

  const [analyticsMap, setAnalyticsMap] =
    useState<Record<string, ProfileAnalytics>>(loadAnalyticsMap);
  const [section, setSection] = useState<WorkspaceSection>('media');
  const [activePlan, setActivePlan] = useState<PlanTierId>('starter');
  const [activeSubscription, setActiveSubscription] =
    useState<UserSubscriptionRecord | null>(null);
  const [accountPhotoUrl, setAccountPhotoUrl] = useState<string>('');
  const [userOrders, setUserOrders] = useState<PaymentOrderRecord[]>([]);
  const [adminOrders, setAdminOrders] = useState<PaymentOrderRecord[]>([]);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(
    DEFAULT_PAYMENT_CONFIG
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pageSwitcherOpen, setPageSwitcherOpen] = useState(false);
  const [standalonePreview, setStandalonePreview] = useState(false);
  const [mobileShowPreview, setMobileShowPreview] = useState(false);
  const [copiedQuickLink, setCopiedQuickLink] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isAdmin = useMemo(() => isAdminUser(currentUser), [currentUser]);
  const pendingAdminOrdersCount = useMemo(
    () => adminOrders.filter((o) => o.status === 'pending').length,
    [adminOrders]
  );

  useEffect(() => {
    const meta = LANG_META[lang];
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dir = meta.dir;
    document.title = `${TRANSLATIONS[lang].brand} (${TRANSLATIONS[lang].brandShort}) — ${TRANSLATIONS[lang].studio.title}`;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  const allPages = useMemo(() => {
    const cloudHandles = new Set(cloudPages.map((c) => c.handle));
    const filteredLocal = localDrafts.filter(
      (d) => !d.isCloud && !cloudHandles.has(d.handle)
    );
    const merged = [...cloudPages, ...filteredLocal];
    return merged.length > 0 ? merged : localDrafts;
  }, [cloudPages, localDrafts]);

  const activeProfile = useMemo(
    () => allPages.find((p) => p.id === activePageId) || allPages[0],
    [allPages, activePageId]
  );

  const activeAnalytics: ProfileAnalytics =
    analyticsMap[activeProfile.id] || EMPTY_ANALYTICS;

  const isDirty = Boolean(activeProfile.isCloud && dirtyCloudIds[activeProfile.id]);
  const isBuilderSection = BUILDER_SECTIONS.has(section);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4800);
  };

  useEffect(() => {
    const onPopState = () => {
      const next = readRouteIntent();
      setSharedProfile(next.encodedProfile);
      setPublicRouteHandle(next.publicHandle);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!publicRouteHandle) {
      setPublicPageData(null);
      setPublicPageLoading(false);
      setPublicPageNotFound(false);
      return;
    }

    let cancelled = false;
    setPublicPageLoading(true);
    setPublicPageNotFound(false);

    fetchPublicPageByHandle(publicRouteHandle)
      .then((found) => {
        if (cancelled) return;
        if (found) {
          setPublicPageData(found);
          setPublicPageNotFound(false);
        } else {
          setPublicPageData(null);
          setPublicPageNotFound(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPublicPageData(null);
          setPublicPageNotFound(true);
        }
      })
      .finally(() => {
        if (!cancelled) setPublicPageLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [publicRouteHandle]);

  useEffect(() => {
    getRedirectResult(auth)
      .then((res) => {
        if (res?.user) {
          showToast(
            TRANSLATIONS[loadInitialLang()].toasts.welcome(res.user.displayName || '')
          );
        }
      })
      .catch((err) => {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/unauthorized-domain') {
          showToast(
            TRANSLATIONS[loadInitialLang()].auth.unauthorizedDomainHint(
              window.location.hostname
            )
          );
        }
      });

    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user) {
        if (user.emailVerified) {
          syncUserAccount(user).catch(() => {});
        }
      } else {
        setCloudPages([]);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsubConfig = subscribePaymentConfig((cfg) => {
      setPaymentConfig(cfg);
    });
    return () => unsubConfig();
  }, []);

  useEffect(() => {
    if (!authReady || !currentUser) {
      setActivePlan('starter');
      setActiveSubscription(null);
      setAccountPhotoUrl('');
      setUserOrders([]);
      setAdminOrders([]);
      return;
    }

    const unsubAccount = subscribeUserAccountProfile(currentUser.uid, (docData) => {
      setAccountPhotoUrl(docData?.photoURL || '');
    });

    const unsubSub = subscribeUserSubscription(currentUser.uid, (sub) => {
      setActiveSubscription(sub);
      setActivePlan(sub ? sub.planId : 'starter');
    });

    const unsubOrders = subscribeUserPaymentOrders(currentUser.uid, (orders) => {
      setUserOrders(orders);
    });

    let unsubAdmin: (() => void) | null = null;
    if (isAdminUser(currentUser)) {
      unsubAdmin = subscribeAllPaymentOrders((orders) => {
        setAdminOrders(orders);
      });
    } else {
      setAdminOrders([]);
    }

    return () => {
      unsubAccount();
      unsubSub();
      unsubOrders();
      if (unsubAdmin) unsubAdmin();
    };
  }, [authReady, currentUser]);

  useEffect(() => {
    if (!authReady || !currentUser) return;
    const unsub = subscribeUserPages(
      currentUser.uid,
      (incomingCloudPages) => {
        setCloudPages((prev) => {
          const prevMap = new Map(prev.map((p) => [p.id, p]));
          return incomingCloudPages.map((remote) =>
            dirtyCloudIds[remote.id] && prevMap.has(remote.id)
              ? prevMap.get(remote.id)!
              : remote
          );
        });
        if (incomingCloudPages.length > 0) {
          setActivePageId((curr) =>
            incomingCloudPages.some((p) => p.id === curr) ||
            localDrafts.some((d) => d.id === curr)
              ? curr
              : incomingCloudPages[0].id
          );
        }
      },
      () => {
        showToast(TRANSLATIONS[lang].toasts.cloudLoadError);
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, currentUser?.uid]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DRAFTS_KEY, JSON.stringify(localDrafts));
    } catch {
      // Ignore storage quota errors
    }
  }, [localDrafts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ANALYTICS_KEY, JSON.stringify(analyticsMap));
    } catch {
      // Ignore
    }
  }, [analyticsMap]);

  const navigateSection = (target: WorkspaceSection) => {
    setSection(target);
    setMobileMenuOpen(false);
    setMobileShowPreview(false);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setDirtyCloudIds({});
    setActivePageId(localDrafts[0].id);
    setMobileMenuOpen(false);
    showToast(t.toasts.signedOut);
  };

  const updateActiveProfile = (updated: BioProfile) => {
    if (updated.isCloud) {
      setCloudPages((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      setDirtyCloudIds((prev) => ({ ...prev, [updated.id]: true }));
    } else {
      setLocalDrafts((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
    }
  };

  const handleRequireUpgrade = (reason: string) => {
    showToast(reason);
    navigateSection('pricing');
  };

  const handlePublishOrSave = async () => {
    const user = currentUser;
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    if (!user.emailVerified) {
      navigateSection('account');
      showToast(t.toasts.verifyEmailBeforePublish);
      return;
    }

    const cleanHandle = sanitizeHandle(activeProfile.handle);
    if (!HANDLE_REGEX.test(cleanHandle)) {
      navigateSection('profile');
      showToast(t.toasts.handleInvalid);
      return;
    }

    if (!activeProfile.isCloud) {
      const maxPages = PLAN_LIMITS[activePlan].maxCloudPages;
      if (cloudPages.length >= maxPages) {
        handleRequireUpgrade(t.pricing.upgradeForMorePages(maxPages));
        return;
      }
    }

    setIsPublishing(true);
    try {
      if (activeProfile.isCloud) {
        await updateCloudBioPage({ ...activeProfile, handle: cleanHandle });
        setDirtyCloudIds((prev) => {
          const next = { ...prev };
          delete next[activeProfile.id];
          return next;
        });
        showToast(t.toasts.changesSaved);
      } else {
        const availability = await checkHandleAvailability(cleanHandle);
        if (!availability.available && availability.ownerId !== user.uid) {
          navigateSection('profile');
          showToast(t.toasts.handleTaken(cleanHandle));
          return;
        }

        const saved = await createCloudBioPage(user, {
          ...activeProfile,
          handle: cleanHandle,
        });

        setCloudPages((prev) => [
          saved,
          ...prev.filter((p) => p.id !== saved.id),
        ]);
        setLocalDrafts((prev) => {
          const remaining = prev.filter((d) => d.id !== activeProfile.id);
          return remaining.length > 0 ? remaining : prev;
        });
        setActivePageId(saved.id);
        showToast(t.toasts.publishedLive(saved.handle));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Quota exceeded')) {
        showToast(t.toasts.quotaExceeded);
      } else {
        showToast(t.toasts.saveFailed);
      }
    } finally {
      setIsPublishing(false);
    }
  };

  const recordView = (profileId: string) => {
    setAnalyticsMap((prev) => {
      const curr = prev[profileId] || EMPTY_ANALYTICS;
      return {
        ...prev,
        [profileId]: {
          ...curr,
          views: curr.views + 1,
        },
      };
    });
  };

  const recordBlockClick = (profileId: string, block: BioBlock) => {
    setAnalyticsMap((prev) => {
      const curr = prev[profileId] || EMPTY_ANALYTICS;
      return {
        ...prev,
        [profileId]: {
          ...curr,
          clicksByBlock: {
            ...curr.clicksByBlock,
            [block.id]: (curr.clicksByBlock[block.id] || 0) + 1,
          },
          recentEvents: [
            {
              blockId: block.id,
              blockTitle: block.title,
              platform: block.platform,
              timestamp: new Date().toISOString(),
            },
            ...curr.recentEvents.slice(0, 29),
          ],
        },
      };
    });
  };

  const openPublicHandleView = (handle: string) => {
    const clean = sanitizeHandle(handle);
    if (!clean) return;
    window.history.pushState(
      null,
      '',
      `${window.location.pathname}?u=${encodeURIComponent(clean)}`
    );
    setPublicRouteHandle(clean);
  };

  const exitPublicViewToStudio = (claimHandle?: string) => {
    window.history.pushState(null, '', window.location.pathname);
    setSharedProfile(null);
    setPublicRouteHandle(null);
    setPublicPageData(null);
    setPublicPageNotFound(false);

    if (claimHandle) {
      const fresh: BioProfile = {
        ...createInitialProfileFromTemplate('academic-researcher', lang),
        id: `draft-${Date.now()}`,
        handle: sanitizeHandle(claimHandle),
        displayName: t.profile.displayName,
        isCloud: false,
      };
      setLocalDrafts((prev) => [fresh, ...prev]);
      setActivePageId(fresh.id);
      navigateSection('profile');
    }
  };

  const openStandaloneMode = () => {
    recordView(activeProfile.id);
    setStandalonePreview(true);
  };

  const handleApplyTemplate = (
    template: ProfileTemplate,
    asNewPage: boolean
  ) => {
    if (asNewPage) {
      const suffix = Math.random().toString(36).slice(2, 5);
      const created: BioProfile = {
        ...structuredClone(template.profile),
        id: `draft-${Date.now()}-${suffix}`,
        handle: `${template.profile.handle}-${suffix}`,
        isCloud: false,
        updatedAt: new Date().toISOString(),
      };
      setLocalDrafts((prev) => [created, ...prev]);
      setActivePageId(created.id);
    } else {
      updateActiveProfile({
        ...structuredClone(template.profile),
        id: activeProfile.id,
        handle: activeProfile.handle,
        isCloud: activeProfile.isCloud,
        ownerId: activeProfile.ownerId,
        verified: activeProfile.verified,
        updatedAt: new Date().toISOString(),
      });
    }
    navigateSection(
      template.profile.category === 'business' || template.profile.category === 'agency'
        ? 'business'
        : 'media'
    );
    showToast(t.toasts.templateApplied(template.templateTitle));
  };

  const handleCreateBlankPage = () => {
    const suffix = Math.random().toString(36).slice(2, 6);
    const blank: BioProfile = {
      id: `draft-${Date.now()}`,
      handle: `my-link-${suffix}`,
      isCloud: false,
      isPublished: true,
      displayName: t.pages.newPage,
      roleTitle:
        lang === 'ku'
          ? 'ئەکادیمی / میدیاکار / خاوەن کار'
          : lang === 'ar'
            ? 'أكاديمي / إعلامي / صاحب عمل'
            : 'Academic / Media / Business',
      category: 'creator',
      location: lang === 'ku' ? 'هەولێر' : lang === 'ar' ? 'أربيل' : 'Erbil',
      bio:
        lang === 'ku'
          ? 'بەخێربێن بۆ پەڕەی فەرمی من. هەموو لینک و ڕێگاکانی پەیوەندیم لێرە بەردەستن.'
          : lang === 'ar'
            ? 'مرحباً بكم في صفحتي الرسمية. جميع الروابط وقنوات التواصل متاحة هنا.'
            : 'Welcome to my official link page. All my channels and contact links are listed below.',
      verified: false,
      avatarUrl: ASSET_PATHS.avatarConsultant,
      coverUrl: ASSET_PATHS.coverArtisanCafe,
      showCover: false,
      showVCard: true,
      quickContact: {},
      themeId: 'academic-ivory',
      buttonRadius: 'sharp',
      buttonVariant: 'filled',
      blocks: [
        {
          id: `blk-${Date.now()}`,
          type: 'link',
          title:
            lang === 'ku'
              ? 'پەیوەندی لە ڕێگەی واتسئاپەوە'
              : lang === 'ar'
                ? 'التواصل عبر واتساب'
                : 'Message on WhatsApp',
          subtitle:
            lang === 'ku'
              ? 'وەڵامدانەوەی ڕاستەوخۆ'
              : lang === 'ar'
                ? 'رد مباشر وسريع'
                : 'Direct inquiry',
          url: 'https://wa.me/9647500000000',
          platform: 'whatsapp',
          active: true,
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    setLocalDrafts((prev) => [blank, ...prev]);
    setActivePageId(blank.id);
    navigateSection('profile');
    showToast(t.toasts.blankPageCreated);
  };

  const handleDuplicatePage = (page: BioProfile) => {
    const suffix = Math.random().toString(36).slice(2, 5);
    const copy: BioProfile = {
      ...structuredClone(page),
      id: `draft-${Date.now()}`,
      handle: sanitizeHandle(`${page.handle}-${suffix}`),
      isCloud: false,
      ownerId: undefined,
      verified: false,
      displayName: `${page.displayName} (${t.studio.copy})`,
      updatedAt: new Date().toISOString(),
    };
    setLocalDrafts((prev) => [copy, ...prev]);
    setActivePageId(copy.id);
    showToast(t.toasts.pageDuplicated);
  };

  const handleDeletePage = async (page: BioProfile) => {
    if (page.isCloud) {
      try {
        await deleteCloudBioPage(page.handle);
        setCloudPages((prev) => prev.filter((p) => p.id !== page.id));
        const fallback = allPages.find((p) => p.id !== page.id);
        if (fallback) setActivePageId(fallback.id);
        showToast(t.toasts.cloudDeleted(page.handle));
      } catch {
        showToast(t.toasts.deleteFailed);
      }
      return;
    }

    if (localDrafts.length <= 1 && cloudPages.length === 0) return;
    const nextLocal = localDrafts.filter((d) => d.id !== page.id);
    setLocalDrafts(nextLocal.length > 0 ? nextLocal : localDrafts);
    if (activePageId === page.id) {
      const fallback = allPages.find((p) => p.id !== page.id);
      if (fallback) setActivePageId(fallback.id);
    }
    showToast(t.toasts.draftDeleted);
  };

  const handleImportProfile = (imported: BioProfile) => {
    setLocalDrafts((prev) => [imported, ...prev]);
    setActivePageId(imported.id);
    navigateSection(imported.category === 'business' ? 'business' : 'media');
  };

  const handleCopyQuickLink = () => {
    const url = buildShareableUrl(activeProfile);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedQuickLink(true);
    window.setTimeout(() => setCopiedQuickLink(false), 1800);
  };

  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const builderGroupItems: SidebarNavItem[] = [
    { id: 'media', label: t.nav.media, icon: Tv },
    { id: 'business', label: t.nav.business, icon: Briefcase },
    { id: 'menu', label: t.nav.menu, icon: UtensilsCrossed },
  ];

  const pageGroupItems: SidebarNavItem[] = [
    { id: 'profile', label: t.nav.profile, icon: User },
    { id: 'design', label: t.nav.design, icon: Palette },
    { id: 'pages', label: t.nav.pages, icon: Layers, count: allPages.length },
  ];

  const manageGroupItems: SidebarNavItem[] = [
    { id: 'pricing', label: t.nav.pricing, icon: CreditCard },
    ...(isAdmin
      ? [
          {
            id: 'adminOrders' as WorkspaceSection,
            label: t.nav.adminOrders,
            icon: ShieldCheck,
            count: pendingAdminOrdersCount,
          },
        ]
      : []),
    { id: 'templates', label: t.nav.templates, icon: LayoutTemplate },
    { id: 'share', label: t.nav.share, icon: QrCode },
    { id: 'directory', label: t.nav.directory, icon: Globe },
    { id: 'analytics', label: t.nav.analytics, icon: BarChart3 },
    { id: 'account', label: t.nav.account, icon: Shield },
  ];

  const sectionLabelMap: Record<WorkspaceSection, string> = {
    media: t.nav.media,
    business: t.nav.business,
    menu: t.nav.menu,
    profile: t.nav.profile,
    design: t.nav.design,
    pages: t.nav.pages,
    pricing: t.nav.pricing,
    adminOrders: t.nav.adminOrders,
    templates: t.nav.templates,
    share: t.nav.share,
    directory: t.nav.directory,
    analytics: t.nav.analytics,
    account: t.nav.account,
  };

  const handleSelectPlan = (planId: PlanTierId, planName: string) => {
    if (planId === 'starter') {
      setActivePlan('starter');
      showToast(t.pricing.activatedToast(planName));
    }
  };

  const renderSidebarGroup = (
    groupTitle: string,
    items: SidebarNavItem[],
    layoutPrefix: string
  ) => (
    <div>
      <p className="px-3 mb-1.5 text-[11px] font-medium text-[#7D6C60]">
        {groupTitle}
      </p>
      <div className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateSection(item.id)}
              className={`relative w-full flex items-center justify-between gap-2.5 px-3 py-2 text-[13px] rounded-xl transition-colors cursor-pointer ${
                active
                  ? 'text-[#FFFFFF] font-semibold'
                  : 'text-[#B8A89B] hover:text-[#FFFFFF] hover:bg-[#221A15]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`${layoutPrefix}-active-bg`}
                  transition={{ duration: 0.18, ease: EASE_SMOOTH }}
                  className="absolute inset-0 rounded-xl bg-[#271E18] border border-[#3E3027]"
                />
              )}
              <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    active ? 'text-[#D4A373]' : 'text-[#847266]'
                  }`}
                />
                <span className="truncate whitespace-nowrap">{item.label}</span>
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span
                  className={`relative z-10 text-[11px] font-mono-num px-1.5 py-0.5 rounded-md ${
                    active
                      ? 'bg-[#3E2E24] text-[#F4E6D6]'
                      : 'bg-[#221A15] text-[#9E8B7D]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderSidebarBody = (layoutPrefix: string, isMobileDrawer: boolean) => (
    <div dir={dir} className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-[#261D18] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => navigateSection('media')}
          className="flex items-center gap-2.5 min-w-0 text-start cursor-pointer group"
        >
          <img
            src="/assets/aistudio/clink_ecba390c.PNG"
            alt="Central Link (cLink)"
            className="w-9 h-9 rounded-xl object-cover border border-[#3F2F25] shrink-0"
          />
          <span className="min-w-0">
            <span className="block text-[15px] font-bold tracking-tight text-[#FFFFFF] group-hover:text-[#E5C198] transition-colors truncate leading-tight">
              {t.brand}
            </span>
            <span
              dir="ltr"
              className="block text-[11px] font-mono-num text-[#C99B6D] truncate"
            >
              {t.brandShort}
            </span>
          </span>
        </button>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label={t.auth.close}
            className="p-1.5 rounded-lg text-[#A89688] hover:text-white hover:bg-[#261D18] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 1-Click Active Page Switcher */}
      <div className="px-3 pt-3 pb-1 shrink-0 relative">
        <button
          type="button"
          onClick={() => setPageSwitcherOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-[#211914] hover:bg-[#2A201A] border border-[#332720] transition-colors cursor-pointer text-start"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg overflow-hidden bg-[#33251D] border border-[#47352A] shrink-0 flex items-center justify-center text-[11px] font-bold text-[#E5C198]">
              {activeProfile.avatarUrl ? (
                <img
                  src={activeProfile.avatarUrl}
                  alt={activeProfile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                (activeProfile.displayName || 'C').slice(0, 1).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#F7F1EB] truncate leading-tight">
                {activeProfile.displayName}
              </div>
              <div
                dir="ltr"
                className="text-[10px] font-mono-num text-[#A38F80] truncate"
              >
                @{activeProfile.handle}
              </div>
            </div>
          </div>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#9E8B7D] shrink-0 transition-transform ${
              pageSwitcherOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence>
          {pageSwitcherOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="mt-1.5 p-1.5 rounded-xl bg-[#221A15] border border-[#3A2C24] shadow-xl space-y-0.5 max-h-52 overflow-y-auto espresso-scroll"
            >
              {allPages.map((p) => {
                const selected = p.id === activeProfile.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setActivePageId(p.id);
                      setPageSwitcherOpen(false);
                      showToast(t.toasts.activeSwitched);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-start transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#33261E] text-white font-semibold'
                        : 'text-[#C6B6A9] hover:bg-[#2B211B] hover:text-white'
                    }`}
                  >
                    <span className="truncate">{p.displayName}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#D4A373] shrink-0" />}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setPageSwitcherOpen(false);
                  handleCreateBlankPage();
                }}
                className="w-full flex items-center gap-1.5 px-2.5 py-1.5 mt-1 border-t border-[#332720] text-xs font-semibold text-[#D4A373] hover:text-[#ECC69D] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.pages.newPage}</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Workspace sections"
        className="flex-1 overflow-y-auto espresso-scroll px-3 py-3 space-y-4"
      >
        {renderSidebarGroup(t.nav.createGroup, builderGroupItems, layoutPrefix)}
        {renderSidebarGroup(t.nav.pageGroup, pageGroupItems, layoutPrefix)}
        {renderSidebarGroup(t.nav.manageGroup, manageGroupItems, layoutPrefix)}
      </nav>

      {/* Bottom Pinned Footer: PWA Install, Trilingual Switcher & Account */}
      <div className="p-3 border-t border-[#261D18] bg-[#120E0B] space-y-2.5 shrink-0">
        <PWAInstallButton t={t} dir={dir} />

        {/* Language Switcher */}
        <div
          className="grid grid-cols-3 gap-1 p-1 bg-[#1A1410] rounded-lg border border-[#2B211B]"
          role="group"
          aria-label="Language"
        >
          {LANG_ORDER.map((code) => {
            const active = lang === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#33261E] text-white'
                    : 'text-[#968376] hover:text-[#E5D8CA]'
                }`}
              >
                {LANG_META[code].label}
              </button>
            );
          })}
        </div>

        {/* Account Strip */}
        {currentUser ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigateSection('account')}
              className={`flex-1 min-w-0 flex items-center gap-2.5 p-1.5 rounded-xl transition-colors text-start cursor-pointer ${
                section === 'account'
                  ? 'bg-[#2A201A] border border-[#3F3027]'
                  : 'hover:bg-[#221A15] border border-transparent'
              }`}
            >
              <div className="w-8 h-8 rounded-full overflow-hidden bg-[#2E221B] border border-[#49362A] shrink-0">
                {accountPhotoUrl || currentUser.photoURL ? (
                  <img
                    src={accountPhotoUrl || currentUser.photoURL || ''}
                    alt={currentUser.displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-bold text-[#E5C198]">
                    {(currentUser.displayName || currentUser.email || 'C')
                      .slice(0, 1)
                      .toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate leading-tight">
                  {currentUser.displayName || currentUser.email}
                </div>
                <div className="text-[10px] text-[#C99B6D] font-medium truncate mt-0.5">
                  {t.pricing.plans[activePlan].name}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              title={t.toolbar.signOut}
              aria-label={t.toolbar.signOut}
              className="p-2 rounded-lg text-[#968376] hover:text-white hover:bg-[#221A15] transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setAuthModalOpen(true);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-[#16110E] bg-[#D4A373] hover:bg-[#DFB285] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{t.toolbar.signIn}</span>
          </motion.button>
        )}
      </div>
    </div>
  );

  // --- VIEW MODE A: Public Cloud Handle Page (?u=handle) ---
  if (publicRouteHandle) {
    if (publicPageLoading) {
      return (
        <MotionConfig reducedMotion="user">
          <div
            dir={dir}
            className="relative min-h-screen flex items-center justify-center p-6"
          >
            <AmbientBackdrop />
            <div className="relative z-10 w-full max-w-[420px] bg-[#FFFDF9]/92 backdrop-blur-sm border border-[#E5D8CA] rounded-2xl p-6 space-y-4 animate-pulse">
              <div className="w-20 h-20 rounded-2xl bg-[#EFE6DC]" />
              <div className="h-5 bg-[#EFE6DC] rounded w-1/2" />
              <div className="h-3.5 bg-[#F4ECE3] rounded w-3/4" />
              <div className="space-y-2.5 pt-4">
                <div className="h-12 bg-[#F4ECE3] rounded-xl" />
                <div className="h-12 bg-[#F4ECE3] rounded-xl" />
                <div className="h-12 bg-[#F4ECE3] rounded-xl" />
              </div>
            </div>
          </div>
        </MotionConfig>
      );
    }

    if (publicPageNotFound || !publicPageData) {
      return (
        <MotionConfig reducedMotion="user">
          <div
            dir={dir}
            className="relative min-h-screen flex items-center justify-center p-6"
          >
            <AmbientBackdrop />
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: EASE_SMOOTH }}
              className="relative z-10 max-w-md w-full bg-[#FFFDF9]/94 backdrop-blur-sm border border-[#E5D8CA] rounded-2xl p-8 text-center space-y-4 shadow-sm"
            >
              <p
                dir="ltr"
                className="text-sm font-mono-num text-[#7C4D32] font-semibold"
              >
                @{publicRouteHandle}
              </p>
              <h1 className="font-editorial text-2xl font-bold text-[#231914]">
                {t.publicPage.handleAvailableTitle}
              </h1>
              <p className="text-sm text-[#6E5849] leading-relaxed">
                {t.publicPage.handleAvailableDesc(publicRouteHandle)}
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => exitPublicViewToStudio(publicRouteHandle)}
                  className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] transition-colors cursor-pointer"
                >
                  {t.publicPage.claimHandleBtn(publicRouteHandle)}
                </button>
                <button
                  type="button"
                  onClick={() => exitPublicViewToStudio()}
                  className="w-full sm:w-auto px-4 py-2.5 text-xs font-medium text-[#523E32] bg-[#FFFDF9] border border-[#DDD0C0] rounded-lg hover:bg-[#F7F2EC] transition-colors cursor-pointer"
                >
                  {t.publicPage.goHomeBtn}
                </button>
              </div>
            </motion.div>
          </div>
        </MotionConfig>
      );
    }

    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col" dir={dir}>
          <div className="flex-1">
            <BioPageView profile={publicPageData} mode="standalone" lang={lang} t={t} />
          </div>
          <div className="bg-[#1E1510] text-[#D8C5B3] py-3.5 px-4 text-center text-xs border-t border-[#33241C]">
            <button
              type="button"
              onClick={() => exitPublicViewToStudio()}
              className="hover:text-[#FFFDF9] underline underline-offset-4 cursor-pointer"
            >
              {t.publicPage.createOwnCta}
            </button>
          </div>
        </div>
      </MotionConfig>
    );
  }

  // --- VIEW MODE B: Encoded Draft Shared Link (#p=...) ---
  if (sharedProfile) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col" dir={dir}>
          <div className="flex-1">
            <BioPageView profile={sharedProfile} mode="standalone" lang={lang} t={t} />
          </div>
          <div className="bg-[#1E1510] text-[#D8C5B3] py-3.5 px-4 text-center text-xs border-t border-[#33241C]">
            <button
              type="button"
              onClick={() => exitPublicViewToStudio()}
              className="hover:text-[#FFFDF9] underline underline-offset-4 cursor-pointer"
            >
              {t.publicPage.createOwnCta}
            </button>
          </div>
        </div>
      </MotionConfig>
    );
  }

  // --- VIEW MODE C: Full-screen Standalone Preview from Studio ---
  if (standalonePreview) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col" dir={dir}>
          <div className="sticky top-0 z-30 bg-[#FFFDF9]/95 backdrop-blur-sm border-b border-[#E5D8CA] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStandalonePreview(false)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#231914] hover:text-[#4A2E20] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BackIcon className="w-4 h-4" />
              <span>{t.nav.backToStudio}</span>
            </button>

            <span dir="ltr" className="text-xs font-mono-num text-[#7E6757] truncate">
              ?u={activeProfile.handle}
            </span>

            <button
              type="button"
              onClick={handleCopyQuickLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedQuickLink ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{t.studio.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.share.copyLink}</span>
                </>
              )}
            </button>
          </div>

          <div className="flex-1">
            <BioPageView
              profile={activeProfile}
              mode="standalone"
              lang={lang}
              t={t}
              hideFooter={PLAN_LIMITS[activePlan].whiteLabel}
              onBlockClick={(blk) => recordBlockClick(activeProfile.id, blk)}
              onShareClick={handleCopyQuickLink}
            />
          </div>
        </div>
      </MotionConfig>
    );
  }

  // --- VIEW MODE D: Espresso Left-Sidebar Workspace ---
  return (
    <MotionConfig reducedMotion="user">
      {/* Warm Espresso & Falling Link/Web Icon Atmospheric Backdrop */}
      <AmbientBackdrop />

      {/* Outer physical LTR flex shell keeps the Espresso Sidebar firmly on the LEFT in all languages */}
      <div dir="ltr" className="relative z-10 min-h-screen flex text-[#1A1410]">
        {/* Desktop Physical Left Matte-Espresso Sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-[252px] shrink-0 sticky top-0 h-screen bg-[#16110E] text-[#F6EFE6] border-r border-[#261D18] z-20">
          {renderSidebarBody('desktop-nav', false)}
        </aside>

        {/* Mobile Left Slide-In Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-[#120D0A]/65 backdrop-blur-[2px]"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                className="relative z-10 w-[268px] max-w-[85vw] h-full bg-[#16110E] text-[#F6EFE6] border-r border-[#261D18] shadow-2xl"
              >
                {renderSidebarBody('mobile-nav', true)}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Right-Hand Content Column (follows active language direction RTL/LTR) */}
        <div dir={dir} className="flex-1 min-w-0 flex flex-col">
          {/* Clean Frosted-White Workspace Header */}
          <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-[#EAE4DC] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden p-2 -ms-1 rounded-lg text-[#5C4E44] hover:text-[#1A1410] hover:bg-[#F3EFE9] transition-colors cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="min-w-0 flex items-center gap-2.5">
                <h1 className="text-base sm:text-lg font-bold text-[#1A1410] tracking-tight truncate">
                  {sectionLabelMap[section]}
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#7D6E63] truncate">
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={handleCopyQuickLink}
                    dir="ltr"
                    className="font-mono-num text-[#5C4E44] hover:text-[#1A1410] transition-colors cursor-pointer"
                  >
                    @{activeProfile.handle}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeProfile.isCloud
                      ? t.studio.published
                      : t.studio.localDraft}
                  </span>
                </span>
              </div>
            </div>

            {/* Clean Primary & Secondary Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={openStandaloneMode}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1A1410] bg-white hover:bg-[#F6F4F0] border border-[#E2DAD0] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="w-3.5 h-3.5 text-[#6B5D54]" />
                <span className="hidden sm:inline">{t.nav.viewPage}</span>
              </motion.button>

              {currentUser ? (
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  disabled={isPublishing || (activeProfile.isCloud && !isDirty)}
                  onClick={() => void handlePublishOrSave()}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                    activeProfile.isCloud && !isDirty
                      ? 'bg-[#F3EFE9] text-[#7D6E63] cursor-default'
                      : 'bg-[#1E1612] text-white hover:bg-[#32241D] cursor-pointer shadow-xs'
                  }`}
                >
                  {activeProfile.isCloud && !isDirty ? (
                    <>
                      <Cloud className="w-3.5 h-3.5 text-[#8A6240]" />
                      <span className="hidden sm:inline">{t.toolbar.saved}</span>
                    </>
                  ) : (
                    <>
                      <CloudUpload className="w-3.5 h-3.5" />
                      <span>
                        {isPublishing
                          ? t.toolbar.saving
                          : activeProfile.isCloud
                            ? t.toolbar.saveChanges
                            : t.toolbar.publishPage}
                      </span>
                    </>
                  )}
                </motion.button>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E1612] rounded-xl hover:bg-[#32241D] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>{t.toolbar.publishPage}</span>
                </motion.button>
              )}
            </div>
          </header>

          {/* Main Animated Section Viewport */}
          <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
            <AnimatePresence mode="wait">
              {isBuilderSection ? (
                <motion.div
                  key={`builder-${section}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE_SMOOTH }}
                  className="space-y-5"
                >
                  {/* Instant 1-Click Studio Mode Tabs + Mobile Preview Switch */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1 p-1 bg-white border border-[#EAE4DC] rounded-xl shadow-[0_1px_4px_rgba(24,16,12,0.03)] overflow-x-auto max-w-full">
                      {(
                        [
                          { id: 'media', label: t.nav.media, icon: Tv },
                          { id: 'business', label: t.nav.business, icon: Briefcase },
                          { id: 'menu', label: t.nav.menu, icon: UtensilsCrossed },
                          { id: 'profile', label: t.nav.profile, icon: User },
                          { id: 'design', label: t.nav.design, icon: Palette },
                        ] as Array<{
                          id: WorkspaceSection;
                          label: string;
                          icon: React.FC<{ className?: string }>;
                        }>
                      ).map((tab) => {
                        const TabIcon = tab.icon;
                        const active = section === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => navigateSection(tab.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              active
                                ? 'bg-[#1E1612] text-white'
                                : 'text-[#6B5D54] hover:text-[#1A1410] hover:bg-[#F6F4F0]'
                            }`}
                          >
                            <TabIcon
                              className={`w-3.5 h-3.5 ${
                                active ? 'text-[#D4A373]' : 'text-[#8C7B70]'
                              }`}
                            />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Clean Mobile Edit / Preview Toggle (< xl) */}
                    <div className="inline-flex xl:hidden items-center gap-1 p-1 bg-white rounded-xl border border-[#EAE4DC] shrink-0">
                      <button
                        type="button"
                        onClick={() => setMobileShowPreview(false)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                          !mobileShowPreview
                            ? 'bg-[#1E1612] text-white'
                            : 'text-[#6B5D54]'
                        }`}
                      >
                        {t.studio.editMode}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMobileShowPreview(true)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                          mobileShowPreview
                            ? 'bg-[#1E1612] text-white'
                            : 'text-[#6B5D54]'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>{t.studio.previewMode}</span>
                      </button>
                    </div>
                  </div>

                  {/* Focused 2-Column Studio Grid: Crisp Unified White Editor + Sleek iPhone Live Preview */}
                  <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_364px] gap-7 items-start">
                    {/* Unified Porcelain-White Studio Sheet */}
                    <section
                      className={`rounded-2xl bg-white border border-[#EAE4DC] p-5 sm:p-7 shadow-[0_2px_16px_rgba(24,16,12,0.04)] ${
                        mobileShowPreview ? 'hidden xl:block' : 'block'
                      }`}
                    >
                      {(section === 'media' || section === 'business') && (
                        <BlocksEditor
                          profile={activeProfile}
                          studioMode={section}
                          lang={lang}
                          t={t}
                          onChange={updateActiveProfile}
                        />
                      )}
                      {section === 'menu' && (
                        <MenuBuilder
                          profile={activeProfile}
                          activePlan={activePlan}
                          lang={lang}
                          t={t}
                          onChange={updateActiveProfile}
                          onRequireUpgrade={handleRequireUpgrade}
                        />
                      )}
                      {section === 'profile' && (
                        <ProfileEditor
                          profile={activeProfile}
                          currentUserId={currentUser?.uid}
                          t={t}
                          onChange={updateActiveProfile}
                        />
                      )}
                      {section === 'design' && (
                        <DesignEditor
                          profile={activeProfile}
                          activePlan={activePlan}
                          t={t}
                          onChange={updateActiveProfile}
                          onRequireUpgrade={handleRequireUpgrade}
                        />
                      )}
                      {section === 'pages' && (
                        <PagesManager
                          pages={allPages}
                          activePageId={activeProfile.id}
                          isSignedIn={Boolean(currentUser)}
                          t={t}
                          onSelectPage={(id) => {
                            setActivePageId(id);
                            showToast(t.toasts.activeSwitched);
                          }}
                          onCreateBlankPage={handleCreateBlankPage}
                          onDuplicatePage={handleDuplicatePage}
                          onDeletePage={(p) => void handleDeletePage(p)}
                        />
                      )}
                    </section>

                    {/* Sticky Live Mobile Preview Column */}
                    <aside
                      className={`xl:sticky xl:top-22 flex flex-col items-center ${
                        mobileShowPreview ? 'flex' : 'hidden xl:flex'
                      }`}
                    >
                      {/* Sculpted Titanium-Espresso iPhone Frame */}
                      <div className="w-full max-w-[348px] rounded-[42px] p-2.5 bg-[#16110E] shadow-[0_22px_48px_rgba(22,17,14,0.18)] ring-1 ring-[#3A2E27]">
                        <div className="relative w-full h-[630px] rounded-[33px] overflow-hidden bg-white">
                          {/* Subtle Dynamic Island */}
                          <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-20 w-24 h-5 rounded-full bg-[#120D0A]/90 flex items-center justify-end px-2">
                            <span className="w-2 h-2 rounded-full bg-[#2B221D]" />
                          </div>
                          <div className="w-full h-full overflow-y-auto preview-scroll pt-3">
                            <BioPageView
                              profile={activeProfile}
                              mode="preview"
                              lang={lang}
                              t={t}
                              hideFooter={PLAN_LIMITS[activePlan].whiteLabel}
                              onBlockClick={(blk) => {
                                recordBlockClick(activeProfile.id, blk);
                                showToast(t.toasts.clickRecorded(blk.title));
                              }}
                              onShareClick={handleCopyQuickLink}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Clean Share & QR Bar Under Phone */}
                      <div className="mt-3.5 w-full max-w-[348px] flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white border border-[#EAE4DC] rounded-xl shadow-[0_1px_6px_rgba(24,16,12,0.03)]">
                        <span
                          dir="ltr"
                          className="text-xs font-mono-num text-[#6B5D54] truncate"
                        >
                          ?u={activeProfile.handle}
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={handleCopyQuickLink}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1A1410] bg-[#F3EFE9] hover:bg-[#E7E0D7] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {copiedQuickLink ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#8A5A32]" />
                                <span>{t.studio.copied}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>{t.studio.copy}</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => navigateSection('share')}
                            title={t.nav.share}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#1E1612] hover:bg-[#32241D] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            <span>QR</span>
                          </button>
                        </div>
                      </div>
                    </aside>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`full-${section}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: EASE_SMOOTH }}
                  className="max-w-[1120px]"
                >
                  {section === 'pricing' && (
                    <PricingView
                      activePlan={activePlan}
                      activeHandle={activeProfile.handle}
                      userId={currentUser?.uid}
                      userEmail={currentUser?.email}
                      emailVerified={Boolean(currentUser?.emailVerified)}
                      userOrders={userOrders}
                      paymentConfig={paymentConfig}
                      isAdmin={isAdmin}
                      dir={dir}
                      t={t}
                      onSelectPlan={handleSelectPlan}
                      onRequireAuth={() => setAuthModalOpen(true)}
                      onOpenAccount={() => navigateSection('account')}
                      onOpenAdminOrders={() => navigateSection('adminOrders')}
                      onToast={showToast}
                    />
                  )}

                  {section === 'adminOrders' && isAdmin && currentUser?.email && (
                    <AdminOrdersView
                      orders={adminOrders}
                      adminUserId={currentUser.uid}
                      adminEmail={currentUser.email}
                      activePlan={activePlan}
                      paymentConfig={paymentConfig}
                      dir={dir}
                      t={t}
                      onToast={showToast}
                    />
                  )}

                  {section === 'templates' && (
                    <TemplatesGallery
                      lang={lang}
                      t={t}
                      onApplyTemplate={handleApplyTemplate}
                    />
                  )}

                  {section === 'directory' && (
                    <PublicDirectoryView
                      lang={lang}
                      t={t}
                      onOpenPublicHandle={openPublicHandleView}
                      onStartCreating={() => navigateSection('media')}
                    />
                  )}

                  {section === 'share' && (
                    <ShareQrStudio
                      profile={activeProfile}
                      activePlan={activePlan}
                      isSignedIn={Boolean(currentUser)}
                      isPublishing={isPublishing}
                      lang={lang}
                      t={t}
                      onPublishOrSave={() => void handlePublishOrSave()}
                      onOpenStandalone={openStandaloneMode}
                      onImportProfile={handleImportProfile}
                      onRequireUpgrade={handleRequireUpgrade}
                    />
                  )}

                  {section === 'analytics' && (
                    <AnalyticsView
                      profile={activeProfile}
                      analytics={activeAnalytics}
                      lang={lang}
                      t={t}
                      onResetAnalytics={() => {
                        setAnalyticsMap((prev) => ({
                          ...prev,
                          [activeProfile.id]: EMPTY_ANALYTICS,
                        }));
                        showToast(t.toasts.analyticsReset);
                      }}
                    />
                  )}

                  {section === 'account' && (
                    <AccountSecurityPanel
                      user={currentUser}
                      accountPhotoUrl={accountPhotoUrl}
                      activePlan={activePlan}
                      subscription={activeSubscription}
                      userOrders={userOrders}
                      publishedPagesCount={cloudPages.length}
                      t={t}
                      onOpenAuthModal={() => setAuthModalOpen(true)}
                      onOpenPricing={() => navigateSection('pricing')}
                      onToast={showToast}
                      onUserRefreshed={() => setUserRefreshTick((n) => n + 1)}
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Quiet Warm Footer */}
          <footer className="mt-10 border-t border-[#E5D8CA]/90 bg-[#FFFDF9]/82 backdrop-blur-md">
            <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#7E6757]">
              <span>{t.footerTagline}</span>
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => navigateSection('directory')}
                  className="hover:text-[#231914] transition-colors cursor-pointer"
                >
                  {t.nav.directory}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('templates')}
                  className="hover:text-[#231914] transition-colors cursor-pointer"
                >
                  {t.nav.templates}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('share')}
                  className="hover:text-[#231914] transition-colors cursor-pointer"
                >
                  {t.nav.share}
                </button>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Unified Sign-In / Sign-Up / Reset Password Modal */}
      <AuthModal
        open={authModalOpen}
        t={t}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(user, message) => {
          setCurrentUser(user);
          setUserRefreshTick((n) => n + 1);
          showToast(message);
        }}
      />

      {/* Animated Espresso Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: EASE_SMOOTH }}
            className="fixed bottom-5 end-5 z-50 px-4 py-2.5 text-xs font-semibold text-[#F6EFE6] bg-[#1E1510] rounded-xl shadow-lg border border-[#4A3529]"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
      {/* Offline Connectivity Indicator */}
      <OfflineIndicator t={t} />
    </MotionConfig>
  );
}
