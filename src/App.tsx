import React, { useEffect, useMemo, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  ArrowRight,
  Check,
  Cloud,
  CloudUpload,
  Copy,
  Eye,
  Layers,
  Link2,
  LogIn,
  LogOut,
  Palette,
  QrCode,
  Smartphone,
  User,
} from 'lucide-react';
import { auth, googleProvider } from './firebase';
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
import { BioPageView } from './components/BioPageView';
import { ProfileEditor } from './components/ProfileEditor';
import { BlocksEditor } from './components/BlocksEditor';
import { DesignEditor } from './components/DesignEditor';
import { PagesManager } from './components/PagesManager';
import { TemplatesGallery } from './components/TemplatesGallery';
import { PublicDirectoryView } from './components/PublicDirectoryView';
import { ShareQrStudio } from './components/ShareQrStudio';
import { AnalyticsView } from './components/AnalyticsView';

const STORAGE_DRAFTS_KEY = 'kurdlink_local_drafts_v2';
const STORAGE_ANALYTICS_KEY = 'kurdlink_analytics_v1';

const EMPTY_ANALYTICS: ProfileAnalytics = {
  views: 0,
  clicksByBlock: {},
  recentEvents: [],
};

function loadLocalDrafts(): BioProfile[] {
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
  return [createInitialProfileFromTemplate('tv-journalist')];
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
  // Public Standalone Route State (?u=handle or #p=...)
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

  // Firebase Auth State
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authBusy, setAuthBusy] = useState<boolean>(false);

  // Pages State (cloud pages merged with any local drafts)
  const [localDrafts, setLocalDrafts] = useState<BioProfile[]>(loadLocalDrafts);
  const [cloudPages, setCloudPages] = useState<BioProfile[]>([]);
  const [activePageId, setActivePageId] = useState<string>(
    () => loadLocalDrafts()[0].id
  );
  const [dirtyCloudIds, setDirtyCloudIds] = useState<Record<string, boolean>>({});
  const [isPublishing, setIsPublishing] = useState<boolean>(false);

  // Analytics & UI State
  const [analyticsMap, setAnalyticsMap] =
    useState<Record<string, ProfileAnalytics>>(loadAnalyticsMap);
  const [section, setSection] = useState<WorkspaceSection>('builder');
  const [editorTab, setEditorTab] = useState<EditorTab>('links');
  const [standalonePreview, setStandalonePreview] = useState(false);
  const [mobileShowPreview, setMobileShowPreview] = useState(false);
  const [copiedQuickLink, setCopiedQuickLink] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = readRouteIntent();
      setSharedProfile(next.encodedProfile);
      setPublicRouteHandle(next.publicHandle);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Fetch public page from Firestore when ?u=handle is open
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

  // Firebase Auth listener + handle redirect sign-in result (for mobile / popup-blocked fallback)
  useEffect(() => {
    getRedirectResult(auth)
      .then((res) => {
        if (res?.user) {
          showToast(`بەخێربێیت ${res.user.displayName || ''}!`);
        }
      })
      .catch((err) => {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/unauthorized-domain') {
          showToast(
            `دۆمەینی ${window.location.hostname} لە Firebase Authorized Domains زیاد نەکراوە.`
          );
        }
      });

    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user) {
        syncUserAccount(user).catch(() => {});
      } else {
        setCloudPages([]);
      }
    });
    return () => unsub();
  }, []);

  // Subscribe to signed-in user's published cloud pages (ONLY when authReady && currentUser)
  useEffect(() => {
    if (!authReady || !currentUser) return;
    const unsub = subscribeUserPages(
      currentUser.uid,
      (incomingCloudPages) => {
        setCloudPages((prev) => {
          // Preserve locally edited unsaved cloud drafts so typing isn't overwritten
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
        showToast('نەتوانرا پەڕەکانت لە هەورەوە بخوێندرێتەوە.');
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, currentUser?.uid]);

  // Persist local drafts & analytics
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

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4800);
  };

  const handleGoogleSignIn = async (): Promise<FirebaseUser | null> => {
    if (currentUser) return currentUser;
    setAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      showToast(`بەخێربێیت ${result.user.displayName || ''}!`);
      return result.user;
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      const msg = err instanceof Error ? err.message : '';

      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return null;
      }

      if (code === 'auth/unauthorized-domain' || msg.includes('unauthorized-domain')) {
        showToast(
          `دۆمەینی (${window.location.hostname}) ڕێگەپێنەدراوە لە Firebase — لە Authentication > Settings > Authorized domains زیادی بکە.`
        );
        return null;
      }

      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return null;
        } catch {
          showToast('پەنجەرەی چوونەژوورەوە بلۆک کراوە، تکایە ڕێگە بە Pop-up بدە.');
          return null;
        }
      }

      showToast(
        code
          ? `چوونەژوورەوە سەرکەوتوو نەبوو (${code}).`
          : 'چوونەژوورەوە سەرکەوتوو نەبوو، تکایە دووبارە هەوڵبدەرەوە.'
      );
      return null;
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setDirtyCloudIds({});
    setActivePageId(localDrafts[0].id);
    showToast('لە هەژمارەکەت دەرچوویت.');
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
    let user = currentUser;
    if (!user) {
      user = await handleGoogleSignIn();
      if (!user) return;
    }

    const cleanHandle = sanitizeHandle(activeProfile.handle);
    if (!HANDLE_REGEX.test(cleanHandle)) {
      setSection('builder');
      setEditorTab('profile');
      showToast('ناونیشانی لینک دەبێت لانی کەم ٣ پیتی ئینگلیزی یان ژمارە بێت.');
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
        showToast('هەموو گۆڕانکارییەکان لەسەر پەڕە گشتییەکەت نوێ کرانەوە!');
      } else {
        const availability = await checkHandleAvailability(cleanHandle);
        if (!availability.available && availability.ownerId !== user.uid) {
          setSection('builder');
          setEditorTab('profile');
          showToast(
            `ناونیشانی @${cleanHandle} پێشتر لەلایەن کەسێکی ترەوە گیراوە — ناوێکی تر هەڵبژێرە.`
          );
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
        showToast(`پەڕەکەت بە سەرکەوتوویی بڵاوکرایەوە لە ?u=${saved.handle}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Quota exceeded')) {
        showToast('ڕێژەی ڕۆژانەی داتابەیس تەواو بووە، سبەینێ نوێ دەبێتەوە.');
      } else {
        showToast('نەتوانرا پەڕەکە پاشەکەوت بکرێت. دڵنیابە لە دروستی زانیارییەکان.');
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
    window.history.pushState(null, '', `${window.location.pathname}?u=${encodeURIComponent(clean)}`);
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
        ...createInitialProfileFromTemplate('tv-journalist'),
        id: `draft-${Date.now()}`,
        handle: sanitizeHandle(claimHandle),
        displayName: 'ناوی تەواو یان بڕاند',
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
    showToast(`قاڵبی «${template.templateTitle}» چالاک کرا.`);
  };

  const handleCreateBlankPage = () => {
    const suffix = Math.random().toString(36).slice(2, 6);
    const blank: BioProfile = {
      id: `draft-${Date.now()}`,
      handle: `my-link-${suffix}`,
      isCloud: false,
      isPublished: true,
      displayName: 'پەڕەی نوێ',
      roleTitle: 'خاوەن کار / میدیاکار',
      category: 'business',
      location: 'هەولێر، کوردستان',
      bio: 'بەخێربێن بۆ پەڕەی فەرمی من. هەموو لینک و ڕێگاکانی پەیوەندیم لێرە بەردەستن.',
      verified: false,
      avatarUrl: ASSET_PATHS.avatarConsultant,
      coverUrl: ASSET_PATHS.coverArtisanCafe,
      showCover: false,
      showVCard: true,
      quickContact: {},
      themeId: 'editorial-light',
      buttonRadius: 'soft',
      buttonVariant: 'filled',
      blocks: [
        {
          id: `blk-${Date.now()}`,
          type: 'link',
          title: 'پەیوەندی لە ڕێگەی واتسئاپەوە',
          subtitle: 'وەڵامدانەوەی ڕاستەوخۆ',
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
    showToast('پەڕەیەکی نوێ دروست کرا — ناونیشانی @handle دیاری بکە و بڵاوی بکەرەوە.');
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
      displayName: `${page.displayName} (کۆپی)`,
      updatedAt: new Date().toISOString(),
    };
    setLocalDrafts((prev) => [copy, ...prev]);
    setActivePageId(copy.id);
    showToast('لەبەرگرتنەوەی پەڕە سەرکەوتوو بوو.');
  };

  const handleDeletePage = async (page: BioProfile) => {
    if (page.isCloud) {
      try {
        await deleteCloudBioPage(page.handle);
        setCloudPages((prev) => prev.filter((p) => p.id !== page.id));
        const fallback = allPages.find((p) => p.id !== page.id);
        if (fallback) setActivePageId(fallback.id);
        showToast(`پەڕەی @${page.handle} لە داتابەیس سڕایەوە.`);
      } catch {
        showToast('نەتوانرا پەڕەکە بسڕدرێتەوە.');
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
    showToast('ڕەشنووسەکە سڕایەوە.');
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

  // --- VIEW MODE A: Public Cloud Handle Page (?u=handle) ---
  if (publicRouteHandle) {
    if (publicPageLoading) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6"
        >
          <div className="w-full max-w-[420px] bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-pulse">
            <div className="w-20 h-20 rounded-2xl bg-slate-200" />
            <div className="h-5 bg-slate-200 rounded w-1/2" />
            <div className="h-3.5 bg-slate-100 rounded w-3/4" />
            <div className="space-y-2.5 pt-4">
              <div className="h-12 bg-slate-100 rounded-xl" />
              <div className="h-12 bg-slate-100 rounded-xl" />
              <div className="h-12 bg-slate-100 rounded-xl" />
            </div>
          </div>
        </div>
      );
    }

    if (publicPageNotFound || !publicPageData) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
            <p dir="ltr" className="text-sm font-mono-num text-teal-700 font-semibold">
              @{publicRouteHandle}
            </p>
            <h1 className="text-xl font-bold text-slate-900">
              ئەم ناونیشانە هێشتا بەردەستە!
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              هیچ پەڕەیەکی بڵاوکراوە بە ناونیشانی <span dir="ltr" className="font-latin font-semibold">@{publicRouteHandle}</span> نەدۆزرایەوە. دەتوانیت هەر ئێستا پەڕەی خۆت بەم ناوە دروست بکەیت.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => exitPublicViewToStudio(publicRouteHandle)}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                تۆمارکردنی @{publicRouteHandle}
              </button>
              <button
                type="button"
                onClick={() => exitPublicViewToStudio()}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                چوون بۆ پەڕەی سەرەکی
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1">
          <BioPageView profile={publicPageData} mode="standalone" />
        </div>
        <div className="bg-slate-950 text-slate-300 py-3.5 px-4 text-center text-xs border-t border-slate-800">
          <button
            type="button"
            onClick={() => exitPublicViewToStudio()}
            className="hover:text-white underline underline-offset-4 cursor-pointer"
          >
            پەڕەی لینکی تایبەت بە خۆت بە خۆڕایی دروست بکە لە کوردلینک
          </button>
        </div>
      </div>
    );
  }

  // --- VIEW MODE B: Encoded Draft Shared Link (#p=...) ---
  if (sharedProfile) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1">
          <BioPageView profile={sharedProfile} mode="standalone" />
        </div>
        <div className="bg-slate-950 text-slate-300 py-3.5 px-4 text-center text-xs border-t border-slate-800">
          <button
            type="button"
            onClick={() => exitPublicViewToStudio()}
            className="hover:text-white underline underline-offset-4 cursor-pointer"
          >
            پەڕەی لینکی تایبەت بە خۆت دروست بکە لە کوردلینک
          </button>
        </div>
      </div>
    );
  }

  // --- VIEW MODE C: Full-screen Standalone Preview from Studio ---
  if (standalonePreview) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setStandalonePreview(false)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-teal-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4" />
            <span>گەڕانەوە بۆ دروستکەر</span>
          </button>

          <span dir="ltr" className="text-xs font-latin text-slate-500 truncate">
            ?u={activeProfile.handle}
          </span>

          <button
            type="button"
            onClick={handleCopyQuickLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedQuickLink ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>کۆپی کرا</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>کۆپیکردنی لینک</span>
              </>
            )}
          </button>
        </div>

        <div className="flex-1">
          <BioPageView
            profile={activeProfile}
            mode="standalone"
            onBlockClick={(blk) => recordBlockClick(activeProfile.id, blk)}
            onShareClick={handleCopyQuickLink}
          />
        </div>
      </div>
    );
  }

  // --- VIEW MODE D: Main Studio Workspace ---
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setSection('builder')}
            className="text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            کوردلینک
          </button>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav
            aria-label="ناڤیگەیشنی سەرەکی"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {(
              [
                { id: 'builder', label: 'دروستکەر' },
                { id: 'templates', label: 'قاڵبەکان' },
                { id: 'directory', label: 'پەڕە گشتییەکان' },
                { id: 'share', label: 'بڵاوکردنەوە و QR' },
                { id: 'analytics', label: 'ئامارەکان' },
              ] as Array<{ id: WorkspaceSection; label: string }>
            ).map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-slate-950 border-teal-700 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-950'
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
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>بینینی پەڕە</span>
            </button>
          </div>
        </div>

        {/* Mobile Section Nav Strip */}
        <div className="md:hidden border-t border-slate-100 px-3 py-1.5 flex items-center gap-1 overflow-x-auto bg-white">
          {(
            [
              { id: 'builder', label: 'دروستکەر' },
              { id: 'templates', label: 'قاڵبەکان' },
              { id: 'directory', label: 'گشتییەکان' },
              { id: 'share', label: 'QR و لینک' },
              { id: 'analytics', label: 'ئامارەکان' },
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
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1340px] w-full mx-auto px-4 sm:px-6 py-7">
        {/* Account & Live Cloud Publish Bar (Workspace Toolbar below Top Bar) */}
        <div className="mb-6 px-4 sm:px-5 py-3.5 bg-white border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {currentUser ? (
              <>
                <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-200 border border-slate-200 shrink-0">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName || 'هەژمار'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-600">
                      {(currentUser.displayName || 'ک').slice(0, 1)}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {currentUser.displayName || 'بەکارهێنەری کوردلینک'}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
                    <span dir="ltr" className="font-latin truncate">
                      {currentUser.email}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums shrink-0">
                      {cloudPages.length} پەڕەی بڵاوکراوە
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <div className="text-sm font-bold text-slate-900">
                  پەڕەی لینکی خۆت بە خۆڕایی دروست بکە و بڵاوی بکەرەوە
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  بۆ تۆمارکردنی ناونیشانی تایبەت (@handle) و بڵاوکردنەوەی هەمیشەیی بۆ هەموو خەڵک، بە هەژماری گووگڵ بچۆ ژوورەوە.
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {currentUser ? (
              <>
                <button
                  type="button"
                  disabled={isPublishing || (activeProfile.isCloud && !isDirty)}
                  onClick={() => void handlePublishOrSave()}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    activeProfile.isCloud && !isDirty
                      ? 'bg-slate-100 text-slate-500 cursor-default'
                      : 'bg-teal-700 text-white hover:bg-teal-800'
                  }`}
                >
                  {activeProfile.isCloud && !isDirty ? (
                    <>
                      <Cloud className="w-3.5 h-3.5 text-teal-700" />
                      <span>پاشەکەوتکراوە</span>
                    </>
                  ) : (
                    <>
                      <CloudUpload className="w-3.5 h-3.5" />
                      <span>
                        {isPublishing
                          ? 'لە پاشەکەوتدایە...'
                          : activeProfile.isCloud
                            ? 'پاشەکەوتکردنی گۆڕانکارییەکان'
                            : 'بڵاوکردنەوەی پەڕە بۆ گشتی'}
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>دەرچوون</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleGoogleSignIn()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>
                  {authBusy ? 'چاوەڕێ بە...' : 'چوونەژوورەوە بە گووگڵ'}
                </span>
              </button>
            )}
          </div>
        </div>

        {section === 'builder' && (
          <div className="space-y-5">
            {/* Compact Studio Context Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  ستۆدیۆی دروستکردنی پەڕەی لینک
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  پەڕەی چالاک:{' '}
                  <span className="font-semibold text-slate-700">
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
                    {activeProfile.isCloud ? 'بڵاوکراوەی گشتی' : 'ڕەشنووس'}
                  </span>
                </p>
              </div>

              {/* Mobile Preview Toggle */}
              <div className="flex lg:hidden items-center gap-1 p-1 bg-slate-200/75 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMobileShowPreview(false)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                    !mobileShowPreview
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  دەستکاری
                </button>
                <button
                  type="button"
                  onClick={() => setMobileShowPreview(true)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                    mobileShowPreview
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>پێشبینین</span>
                </button>
              </div>
            </div>

            {/* 2-Column Studio Split */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-8 items-start">
              {/* Editor Column */}
              <div
                className={`bg-white border border-slate-200 rounded-xl overflow-hidden ${
                  mobileShowPreview ? 'hidden lg:block' : 'block'
                }`}
              >
                {/* Segmented Editor Tabs */}
                <div className="px-4 sm:px-6 pt-4 pb-3 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto">
                  {(
                    [
                      { id: 'links', label: 'لینک و بلۆکەکان', icon: Link2 },
                      { id: 'profile', label: 'پرۆفایل و پەیوەندی', icon: User },
                      { id: 'design', label: 'دیزاین و ڕەنگ', icon: Palette },
                      {
                        id: 'pages',
                        label: `پەڕەکانم (${allPages.length})`,
                        icon: Layers,
                      },
                    ] as Array<{
                      id: EditorTab;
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
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Body */}
                <div className="p-5 sm:p-6">
                  {editorTab === 'profile' && (
                    <ProfileEditor
                      profile={activeProfile}
                      currentUserId={currentUser?.uid}
                      onChange={updateActiveProfile}
                    />
                  )}
                  {editorTab === 'links' && (
                    <BlocksEditor
                      profile={activeProfile}
                      onChange={updateActiveProfile}
                    />
                  )}
                  {editorTab === 'design' && (
                    <DesignEditor
                      profile={activeProfile}
                      onChange={updateActiveProfile}
                    />
                  )}
                  {editorTab === 'pages' && (
                    <PagesManager
                      pages={allPages}
                      activePageId={activeProfile.id}
                      isSignedIn={Boolean(currentUser)}
                      onSelectPage={(id) => {
                        setActivePageId(id);
                        showToast('پەڕەی چالاک گۆڕدرا.');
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
                <div className="w-full max-w-[366px] rounded-[36px] p-2.5 bg-slate-900 shadow-lg border border-slate-800">
                  <div className="w-24 h-4 bg-slate-900 rounded-b-xl mx-auto mb-1 flex items-center justify-center">
                    <span className="w-10 h-1 rounded-full bg-slate-700" />
                  </div>
                  <div className="w-full h-[640px] rounded-[26px] overflow-y-auto preview-scroll bg-white">
                    <BioPageView
                      profile={activeProfile}
                      mode="preview"
                      onBlockClick={(blk) => {
                        recordBlockClick(activeProfile.id, blk);
                        showToast(`کلیک لەسەر «${blk.title}» تۆمار کرا.`);
                      }}
                      onShareClick={handleCopyQuickLink}
                    />
                  </div>
                </div>

                {/* Quick Share Strip Under Device */}
                <div className="mt-4 w-full max-w-[366px] flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl">
                  <span
                    dir="ltr"
                    className="text-xs font-mono-num text-slate-600 truncate"
                  >
                    ?u={activeProfile.handle}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyQuickLink}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedQuickLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-teal-700" />
                          <span>کۆپی کرا</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>کۆپی</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSection('share')}
                      title="کۆدی QR و بڵاوکردنەوە"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors cursor-pointer whitespace-nowrap"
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
          <TemplatesGallery onApplyTemplate={handleApplyTemplate} />
        )}

        {section === 'directory' && (
          <PublicDirectoryView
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
            onPublishOrSave={() => void handlePublishOrSave()}
            onOpenStandalone={openStandaloneMode}
            onImportProfile={handleImportProfile}
          />
        )}

        {section === 'analytics' && (
          <AnalyticsView
            profile={activeProfile}
            analytics={activeAnalytics}
            onResetAnalytics={() => {
              setAnalyticsMap((prev) => ({
                ...prev,
                [activeProfile.id]: EMPTY_ANALYTICS,
              }));
              showToast('ئامارەکانی ئەم پەڕەیە سفر کرانەوە.');
            }}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>کوردلینک — سەکۆی گشتی بۆ دروستکردنی پەڕەی لینک و کارتی دیجیتاڵی</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setSection('directory')}
              className="hover:text-slate-900 cursor-pointer"
            >
              پەڕە گشتییەکان
            </button>
            <button
              type="button"
              onClick={() => setSection('templates')}
              className="hover:text-slate-900 cursor-pointer"
            >
              قاڵبە ئامادەکان
            </button>
            <button
              type="button"
              onClick={() => setSection('share')}
              className="hover:text-slate-900 cursor-pointer"
            >
              کۆدی QR و vCard
            </button>
          </div>
        </div>
      </footer>

      {/* Subtle Transient Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-lg shadow-md"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
