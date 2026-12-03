import React, { useEffect, useMemo, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Cloud,
  CloudUpload,
  Copy,
  Eye,
  Globe,
  Layers,
  Link2,
  LogIn,
  LogOut,
  Palette,
  QrCode,
  Shield,
  Smartphone,
  User,
} from 'lucide-react';
import { auth } from './firebase';
import {
  checkHandleAvailability,
  createCloudBioPage,
  deleteCloudBioPage,
  fetchPublicPageByHandle,
  HANDLE_REGEX,
  subscribeUserPages,
  syncUserAccount,
  updateCloudBioPage,
} from './services/bioService';
import {
  BioBlock,
  BioProfile,
  EditorTab,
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
import { DesignEditor } from './components/DesignEditor';
import { PagesManager } from './components/PagesManager';
import { TemplatesGallery } from './components/TemplatesGallery';
import { PublicDirectoryView } from './components/PublicDirectoryView';
import { ShareQrStudio } from './components/ShareQrStudio';
import { AnalyticsView } from './components/AnalyticsView';
import { AuthModal } from './components/AuthModal';

const STORAGE_LANG_KEY = 'kurdlink_lang_v1';
const STORAGE_DRAFTS_KEY = 'kurdlink_local_drafts_v3';
const STORAGE_ANALYTICS_KEY = 'kurdlink_analytics_v1';

const LANG_ORDER: AppLang[] = ['en', 'ku', 'ar'];

const EMPTY_ANALYTICS: ProfileAnalytics = {
  views: 0,
  clicksByBlock: {},
  recentEvents: [],
};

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
  const [section, setSection] = useState<WorkspaceSection>('builder');
  const [editorTab, setEditorTab] = useState<EditorTab>('links');
  const [standalonePreview, setStandalonePreview] = useState(false);
  const [mobileShowPreview, setMobileShowPreview] = useState(false);
  const [copiedQuickLink, setCopiedQuickLink] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const meta = LANG_META[lang];
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dir = meta.dir;
    document.title = `${TRANSLATIONS[lang].brand} — ${TRANSLATIONS[lang].studio.title}`;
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
          showToast(TRANSLATIONS[loadInitialLang()].toasts.welcome(res.user.displayName || ''));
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

  const handleSignOut = async () => {
    await signOut(auth);
    setDirtyCloudIds({});
    setActivePageId(localDrafts[0].id);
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

  const handlePublishOrSave = async () => {
    const user = currentUser;
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    if (!user.emailVerified) {
      setSection('builder');
      setEditorTab('profile');
      showToast(t.toasts.verifyEmailBeforePublish);
      return;
    }

    const cleanHandle = sanitizeHandle(activeProfile.handle);
    if (!HANDLE_REGEX.test(cleanHandle)) {
      setSection('builder');
      setEditorTab('profile');
      showToast(t.toasts.handleInvalid);
      return;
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
          setSection('builder');
          setEditorTab('profile');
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
      setSection('builder');
      setEditorTab('profile');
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
    setSection('builder');
    setEditorTab('profile');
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
    setEditorTab('profile');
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
    setSection('builder');
  };

  const handleCopyQuickLink = () => {
    const url = buildShareableUrl(activeProfile);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedQuickLink(true);
    window.setTimeout(() => setCopiedQuickLink(false), 1800);
  };

  const openAccountSettings = () => {
    setSection('builder');
    setEditorTab('profile');
  };

  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  // --- VIEW MODE A: Public Cloud Handle Page (?u=handle) ---
  if (publicRouteHandle) {
    if (publicPageLoading) {
      return (
        <div
          dir={dir}
          className="min-h-screen bg-[#F7F4EE] flex items-center justify-center p-6"
        >
          <div className="w-full max-w-[420px] bg-[#FDFCFA] border border-[#E2DCD0] rounded-2xl p-6 space-y-4 animate-pulse">
            <div className="w-20 h-20 rounded-2xl bg-[#ECE7DC]" />
            <div className="h-5 bg-[#ECE7DC] rounded w-1/2" />
            <div className="h-3.5 bg-[#F2EEE6] rounded w-3/4" />
            <div className="space-y-2.5 pt-4">
              <div className="h-12 bg-[#F2EEE6] rounded-xl" />
              <div className="h-12 bg-[#F2EEE6] rounded-xl" />
              <div className="h-12 bg-[#F2EEE6] rounded-xl" />
            </div>
          </div>
        </div>
      );
    }

    if (publicPageNotFound || !publicPageData) {
      return (
        <div
          dir={dir}
          className="min-h-screen bg-[#F7F4EE] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-[#FDFCFA] border border-[#E2DCD0] rounded-2xl p-8 text-center space-y-4">
            <p dir="ltr" className="text-sm font-mono-num text-[#1B365D] font-semibold">
              @{publicRouteHandle}
            </p>
            <h1 className="font-editorial text-2xl font-bold text-[#1C1917]">
              {t.publicPage.handleAvailableTitle}
            </h1>
            <p className="text-sm text-[#57534E] leading-relaxed">
              {t.publicPage.handleAvailableDesc(publicRouteHandle)}
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => exitPublicViewToStudio(publicRouteHandle)}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-[#FDFCFA] bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors cursor-pointer"
              >
                {t.publicPage.claimHandleBtn(publicRouteHandle)}
              </button>
              <button
                type="button"
                onClick={() => exitPublicViewToStudio()}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-medium text-[#44403C] bg-white border border-[#D8D1C3] rounded-lg hover:bg-[#F7F4EE] transition-colors cursor-pointer"
              >
                {t.publicPage.goHomeBtn}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col" dir={dir}>
        <div className="flex-1">
          <BioPageView profile={publicPageData} mode="standalone" lang={lang} t={t} />
        </div>
        <div className="bg-[#1C1917] text-[#D6CEBE] py-3.5 px-4 text-center text-xs border-t border-[#292524]">
          <button
            type="button"
            onClick={() => exitPublicViewToStudio()}
            className="hover:text-white underline underline-offset-4 cursor-pointer"
          >
            {t.publicPage.createOwnCta}
          </button>
        </div>
      </div>
    );
  }

  // --- VIEW MODE B: Encoded Draft Shared Link (#p=...) ---
  if (sharedProfile) {
    return (
      <div className="min-h-screen flex flex-col" dir={dir}>
        <div className="flex-1">
          <BioPageView profile={sharedProfile} mode="standalone" lang={lang} t={t} />
        </div>
        <div className="bg-[#1C1917] text-[#D6CEBE] py-3.5 px-4 text-center text-xs border-t border-[#292524]">
          <button
            type="button"
            onClick={() => exitPublicViewToStudio()}
            className="hover:text-white underline underline-offset-4 cursor-pointer"
          >
            {t.publicPage.createOwnCta}
          </button>
        </div>
      </div>
    );
  }

  // --- VIEW MODE C: Full-screen Standalone Preview from Studio ---
  if (standalonePreview) {
    return (
      <div className="min-h-screen flex flex-col" dir={dir}>
        <div className="sticky top-0 z-30 bg-[#FDFCFA]/95 backdrop-blur-sm border-b border-[#E2DCD0] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setStandalonePreview(false)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] hover:text-[#1B365D] transition-colors cursor-pointer whitespace-nowrap"
          >
            <BackIcon className="w-4 h-4" />
            <span>{t.nav.backToStudio}</span>
          </button>

          <span dir="ltr" className="text-xs font-mono-num text-[#78716C] truncate">
            ?u={activeProfile.handle}
          </span>

          <button
            type="button"
            onClick={handleCopyQuickLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#FDFCFA] bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
            onBlockClick={(blk) => recordBlockClick(activeProfile.id, blk)}
            onShareClick={handleCopyQuickLink}
          />
        </div>
      </div>
    );
  }

  const chapterNumbers = isRtl ? ['٠١', '٠٢', '٠٣', '٠٤'] : ['01', '02', '03', '04'];

  // --- VIEW MODE D: Main Editorial Studio Workspace ---
  return (
    <div dir={dir} className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#1C1917]">
      {/* Strict 3-Zone Editorial Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FDFCFA]/95 backdrop-blur-sm border-b border-[#E2DCD0]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark in editorial serif */}
          <button
            type="button"
            onClick={() => setSection('builder')}
            className="font-editorial text-2xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {(
              [
                { id: 'builder', label: t.nav.builder },
                { id: 'templates', label: t.nav.templates },
                { id: 'directory', label: t.nav.directory },
                { id: 'share', label: t.nav.share },
                { id: 'analytics', label: t.nav.analytics },
              ] as Array<{ id: WorkspaceSection; label: string }>
            ).map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#1C1917] border-[#1B365D] font-semibold'
                      : 'text-[#57534E] border-transparent hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={openStandaloneMode}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FDFCFA] bg-[#1C1917] rounded-lg hover:bg-[#292524] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{t.nav.viewPage}</span>
            </button>
          </div>
        </div>

        {/* Mobile Section Nav Strip */}
        <div className="md:hidden border-t border-[#EFEAE0] px-3 py-1.5 flex items-center gap-1 overflow-x-auto bg-[#FDFCFA]">
          {(
            [
              { id: 'builder', label: t.nav.builder },
              { id: 'templates', label: t.nav.templates },
              { id: 'directory', label: t.nav.directory },
              { id: 'share', label: t.nav.share },
              { id: 'analytics', label: t.nav.analytics },
            ] as Array<{ id: WorkspaceSection; label: string }>
          ).map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1B365D] text-[#FDFCFA]'
                    : 'text-[#57534E] hover:bg-[#F2EEE6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-8">
        {/* Quiet Operational Utility Ribbon (Account, Language Switcher & Cloud Save) */}
        <div className="mb-8 pb-4 border-b border-[#E2DCD0] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {currentUser ? (
              <button
                type="button"
                onClick={openAccountSettings}
                className="flex items-center gap-3 min-w-0 text-start group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden bg-[#ECE7DC] border border-[#DDD6C7] shrink-0">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName || 'Account'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-[#57534E]">
                      {(currentUser.displayName || currentUser.email || 'K')
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#1C1917] group-hover:text-[#1B365D] transition-colors truncate">
                    {currentUser.displayName || currentUser.email}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#78716C] truncate">
                    <span dir="ltr" className="font-latin truncate">
                      {currentUser.email}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums shrink-0">
                      {t.toolbar.publishedPagesCount(cloudPages.length)}
                    </span>
                  </div>
                </div>
              </button>
            ) : (
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1C1917]">
                  {t.toolbar.guestTitle}
                </p>
                <p className="text-xs text-[#78716C] mt-0.5">
                  {t.toolbar.guestSubtitle}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Trilingual Switcher: English (1st) · Kurdish (2nd) · Arabic (3rd) */}
            <div
              className="inline-flex items-center gap-0.5 p-0.5 bg-[#ECE7DC] rounded-lg border border-[#E2DCD0]"
              role="group"
              aria-label="Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#78716C] mx-1.5 shrink-0" />
              {LANG_ORDER.map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#FDFCFA] text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {LANG_META[code].label}
                  </button>
                );
              })}
            </div>

            {currentUser ? (
              <>
                <button
                  type="button"
                  disabled={isPublishing || (activeProfile.isCloud && !isDirty)}
                  onClick={() => void handlePublishOrSave()}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    activeProfile.isCloud && !isDirty
                      ? 'bg-[#ECE7DC] text-[#57534E] cursor-default'
                      : 'bg-[#1B365D] text-[#FDFCFA] hover:bg-[#142947]'
                  }`}
                >
                  {activeProfile.isCloud && !isDirty ? (
                    <>
                      <Cloud className="w-3.5 h-3.5 text-[#1B365D]" />
                      <span>{t.toolbar.saved}</span>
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
                </button>

                <button
                  type="button"
                  onClick={openAccountSettings}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#44403C] bg-[#FDFCFA] border border-[#D8D1C3] rounded-lg hover:bg-[#F2EEE6] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Shield className="w-3.5 h-3.5 text-[#1B365D]" />
                  <span>{t.toolbar.accountSettings}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#44403C] bg-[#FDFCFA] border border-[#D8D1C3] rounded-lg hover:bg-[#F2EEE6] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.toolbar.signOut}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FDFCFA] bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.toolbar.signIn}</span>
              </button>
            )}
          </div>
        </div>

        {section === 'builder' && (
          <div className="space-y-6">
            {/* Editorial Studio Title Row */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] tracking-tight">
                  {t.studio.title}
                </h1>
                <p className="text-xs text-[#57534E] mt-1.5">
                  {t.studio.activePage}:{' '}
                  <span className="font-semibold text-[#1C1917]">
                    {activeProfile.displayName}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span dir="ltr" className="font-latin">
                    @{activeProfile.handle}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>
                    {activeProfile.isCloud ? t.studio.published : t.studio.localDraft}
                  </span>
                </p>
              </div>

              {/* Mobile Preview Toggle */}
              <div className="flex lg:hidden items-center gap-1 p-1 bg-[#ECE7DC] rounded-lg">
                <button
                  type="button"
                  onClick={() => setMobileShowPreview(false)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                    !mobileShowPreview
                      ? 'bg-[#FDFCFA] text-[#1C1917] shadow-xs'
                      : 'text-[#57534E]'
                  }`}
                >
                  {t.studio.editMode}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileShowPreview(true)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                    mobileShowPreview
                      ? 'bg-[#FDFCFA] text-[#1C1917] shadow-xs'
                      : 'text-[#57534E]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{t.studio.previewMode}</span>
                </button>
              </div>
            </div>

            {/* 2-Column Editorial Studio Split */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_396px] gap-8 items-start">
              {/* Main Editor Sheet */}
              <div
                className={`bg-[#FDFCFA] border border-[#E2DCD0] rounded-xl overflow-hidden ${
                  mobileShowPreview ? 'hidden lg:block' : 'block'
                }`}
              >
                {/* Clean Numbered Chapter Tabs */}
                <div className="px-4 sm:px-6 pt-4 pb-3 border-b border-[#E2DCD0] bg-[#FAF8F4] flex items-center gap-1.5 overflow-x-auto">
                  {(
                    [
                      { id: 'links', num: chapterNumbers[0], label: t.studio.tabs.links, icon: Link2 },
                      { id: 'profile', num: chapterNumbers[1], label: t.studio.tabs.profile, icon: User },
                      { id: 'design', num: chapterNumbers[2], label: t.studio.tabs.design, icon: Palette },
                      {
                        id: 'pages',
                        num: chapterNumbers[3],
                        label: `${t.studio.tabs.pages} (${allPages.length})`,
                        icon: Layers,
                      },
                    ] as Array<{
                      id: EditorTab;
                      num: string;
                      label: string;
                      icon: React.FC<{ className?: string }>;
                    }>
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = editorTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setEditorTab(tab.id)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#1B365D] text-[#FDFCFA]'
                            : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#EFEAE0]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="opacity-70 font-mono-num">{tab.num}.</span>
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Body */}
                <div className="p-6 sm:p-7">
                  {editorTab === 'profile' && (
                    <ProfileEditor
                      profile={activeProfile}
                      user={currentUser}
                      t={t}
                      onChange={updateActiveProfile}
                      onOpenAuthModal={() => setAuthModalOpen(true)}
                      onToast={showToast}
                      onUserRefreshed={() => setUserRefreshTick((n) => n + 1)}
                    />
                  )}
                  {editorTab === 'links' && (
                    <BlocksEditor
                      profile={activeProfile}
                      lang={lang}
                      t={t}
                      onChange={updateActiveProfile}
                    />
                  )}
                  {editorTab === 'design' && (
                    <DesignEditor
                      profile={activeProfile}
                      t={t}
                      onChange={updateActiveProfile}
                    />
                  )}
                  {editorTab === 'pages' && (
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
                </div>
              </div>

              {/* Sticky Live Mobile Preview Column */}
              <aside
                className={`lg:sticky lg:top-22 flex flex-col items-center ${
                  mobileShowPreview ? 'flex' : 'hidden lg:flex'
                }`}
              >
                {/* Device Frame */}
                <div className="w-full max-w-[366px] rounded-[36px] p-2.5 bg-[#1C1917] shadow-md border border-[#292524]">
                  <div className="w-24 h-4 bg-[#1C1917] rounded-b-xl mx-auto mb-1 flex items-center justify-center">
                    <span className="w-10 h-1 rounded-full bg-[#44403C]" />
                  </div>
                  <div className="w-full h-[640px] rounded-[26px] overflow-y-auto preview-scroll bg-white">
                    <BioPageView
                      profile={activeProfile}
                      mode="preview"
                      lang={lang}
                      t={t}
                      onBlockClick={(blk) => {
                        recordBlockClick(activeProfile.id, blk);
                        showToast(t.toasts.clickRecorded(blk.title));
                      }}
                      onShareClick={handleCopyQuickLink}
                    />
                  </div>
                </div>

                {/* Archival Figure Caption & Share Strip */}
                <p className="mt-3 text-[11px] text-[#78716C]">
                  {t.studio.mobileCaption}
                </p>

                <div className="mt-2.5 w-full max-w-[366px] flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#FDFCFA] border border-[#E2DCD0] rounded-xl">
                  <span
                    dir="ltr"
                    className="text-xs font-mono-num text-[#57534E] truncate"
                  >
                    ?u={activeProfile.handle}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyQuickLink}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1C1917] bg-[#EFEAE0] hover:bg-[#E2DCD0] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedQuickLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#1B365D]" />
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
                      onClick={() => setSection('share')}
                      title={t.nav.share}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1B365D] bg-[#EEF2F7] hover:bg-[#E2E8F0] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>QR</span>
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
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
            onStartCreating={() => {
              setSection('builder');
              setEditorTab('profile');
            }}
          />
        )}

        {section === 'share' && (
          <ShareQrStudio
            profile={activeProfile}
            isSignedIn={Boolean(currentUser)}
            isPublishing={isPublishing}
            lang={lang}
            t={t}
            onPublishOrSave={() => void handlePublishOrSave()}
            onOpenStandalone={openStandaloneMode}
            onImportProfile={handleImportProfile}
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
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-14 border-t border-[#E2DCD0] bg-[#FDFCFA]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#78716C]">
          <span>{t.footerTagline}</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setSection('directory')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              {t.nav.directory}
            </button>
            <button
              type="button"
              onClick={() => setSection('templates')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              {t.nav.templates}
            </button>
            <button
              type="button"
              onClick={() => setSection('share')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              {t.nav.share}
            </button>
          </div>
        </div>
      </footer>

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

      {/* Subtle Transient Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 end-5 z-50 px-4 py-2.5 text-xs font-semibold text-[#FDFCFA] bg-[#1C1917] rounded-lg shadow-md border border-[#292524]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
