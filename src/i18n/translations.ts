import {
  BlockType,
  ButtonRadius,
  ButtonVariant,
  PlatformId,
  ProfileCategory,
  ThemeId,
} from '../types/bio';

export type AppLang = 'en' | 'ku' | 'ar';

export const LANG_META: Record<
  AppLang,
  { code: AppLang; label: string; nativeLabel: string; dir: 'ltr' | 'rtl'; htmlLang: string }
> = {
  en: { code: 'en', label: 'EN', nativeLabel: 'English', dir: 'ltr', htmlLang: 'en' },
  ku: { code: 'ku', label: 'کوردی', nativeLabel: 'کوردی', dir: 'rtl', htmlLang: 'ckb' },
  ar: { code: 'ar', label: 'العربية', nativeLabel: 'العربية', dir: 'rtl', htmlLang: 'ar' },
};

export interface Translations {
  brand: string;
  brandShort: string;
  footerTagline: string;
  nav: {
    builder: string;
    createGroup: string;
    pageGroup: string;
    manageGroup: string;
    media: string;
    business: string;
    menu: string;
    links: string;
    profile: string;
    design: string;
    pages: string;
    pricing: string;
    adminOrders: string;
    account: string;
    about: string;
    directory: string;
    share: string;
    analytics: string;
    viewPage: string;
    backToStudio: string;
  };
  toolbar: {
    guestTitle: string;
    guestSubtitle: string;
    signIn: string;
    signOut: string;
    publishPage: string;
    saveChanges: string;
    saving: string;
    saved: string;
    publishedPagesCount: (n: number) => string;
    accountSettings: string;
  };
  studio: {
    title: string;
    activePage: string;
    published: string;
    localDraft: string;
    editMode: string;
    previewMode: string;
    mobileCaption: string;
    copy: string;
    copied: string;
    tabs: {
      links: string;
      profile: string;
      design: string;
      pages: string;
    };
  };
  auth: {
    signInTitle: string;
    signUpTitle: string;
    resetTitle: string;
    signInSubtitle: string;
    signUpSubtitle: string;
    resetSubtitle: string;
    tabSignIn: string;
    tabSignUp: string;
    tabReset: string;
    continueWithGoogle: string;
    orWithEmail: string;
    fullName: string;
    fullNamePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    password: string;
    passwordPlaceholder: string;
    confirmPassword: string;
    submitSignIn: string;
    submitSignUp: string;
    submitReset: string;
    forgotPassword: string;
    processing: string;
    resetSent: string;
    verifySentNotice: string;
    passwordMismatch: string;
    passwordTooShort: string;
    providerDisabledHint: string;
    unauthorizedDomainHint: (host: string) => string;
    invalidCredential: string;
    emailInUse: string;
    genericError: string;
    close: string;
  };
  account: {
    sectionTitle: string;
    sectionSubtitle: string;
    notSignedInTitle: string;
    notSignedInDesc: string;
    openSignIn: string;
    connectedMethods: string;
    googleProvider: string;
    passwordProvider: string;
    emailVerified: string;
    emailUnverified: string;
    resendVerification: string;
    refreshStatus: string;
    verificationResent: string;
    accountNameLabel: string;
    updateAccountName: string;
    accountNameUpdated: string;
    passwordSectionTitle: string;
    setPasswordTitle: string;
    passwordSectionDesc: string;
    setPasswordDesc: string;
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
    changePasswordBtn: string;
    setPasswordBtn: string;
    sendResetEmailBtn: string;
    passwordUpdated: string;
    passwordLinked: string;
    reauthFailed: string;
    requiresRecentLogin: string;
    uploadPhotoBtn: string;
    changePhotoBtn: string;
    removePhotoBtn: string;
    photoUpdatedToast: string;
    photoRemovedToast: string;
    photoHint: string;
    verifyEmailForPhoto: string;
    planCardKicker: string;
    upgradePlanBtn: string;
    managePlanBtn: string;
    pagesUsedLabel: string;
    billingCycleLabel: string;
    orderRefLabel: string;
    includedPerksLabel: string;
    pendingOrderNotice: (planName: string, code: string) => string;
  };
  profile: {
    sectionTitle: string;
    sectionSubtitle: string;
    avatarLabel: string;
    uploadImage: string;
    displayName: string;
    displayNamePlaceholder: string;
    handleLabel: string;
    handleRegistered: string;
    handleChecking: string;
    handleAvailable: string;
    handleTaken: string;
    handleInvalid: string;
    roleLabel: string;
    rolePlaceholder: string;
    locationLabel: string;
    locationPlaceholder: string;
    categoryLabel: string;
    bioLabel: string;
    bioPlaceholder: string;
    visibilityPublic: string;
    visibilityDraft: string;
    showVCard: string;
    coverTitle: string;
    coverSubtitle: string;
    uploadCover: string;
    quickContactTitle: string;
    quickContactSubtitle: string;
    phone: string;
    whatsapp: string;
    email: string;
    mapsUrl: string;
  };
  blocks: {
    title: string;
    subtitle: string;
    addLink: string;
    addFeatured: string;
    addHours: string;
    addHeading: string;
    emptyTitle: string;
    emptySubtitle: string;
    addFirstLink: string;
    hiddenLabel: string;
    sectionTitleField: string;
    mainTitleField: string;
    platformField: string;
    urlField: string;
    subtitleField: string;
    subtitlePlaceholder: string;
    kickerField: string;
    cardImageField: string;
    changeImage: string;
    presetImage: string;
    hoursField: string;
    branchField: string;
    highlightToggle: string;
    duplicate: string;
    delete: string;
    untitled: string;
    defaultNewLink: string;
    defaultNewHeading: string;
  };
  design: {
    title: string;
    subtitle: string;
    buttonStyleTitle: string;
    cornersLabel: string;
    fillLabel: string;
  };
  pages: {
    title: (n: number) => string;
    signedInDesc: string;
    guestDesc: string;
    newPage: string;
    active: string;
    cloudPublic: string;
    cloudDraft: string;
    localOnly: string;
    blocksCount: (n: number) => string;
  };
  about: {
    kicker: string;
    title: string;
    subtitle: string;
    visitCreatorBtn: string;
    startBuildingBtn: string;
    creatorKicker: string;
    creatorTitle: string;
    creatorBody: string;
    creatorLabel: string;
    websiteLabel: string;
    platformLabel: string;
    languagesLabel: string;
    languagesValue: string;
    pillarsTitle: string;
    pillar1Title: string;
    pillar1Desc: string;
    pillar2Title: string;
    pillar2Desc: string;
    pillar3Title: string;
    pillar3Desc: string;
  };
  directory: {
    kicker: string;
    title: string;
    subtitle: string;
    publishYours: string;
    searchPlaceholder: string;
    all: string;
    errorLoad: string;
    emptyFirstTitle: string;
    emptySearchTitle: string;
    emptyFirstDesc: string;
    emptySearchDesc: string;
    createFirstBtn: string;
    linksCount: (n: number) => string;
  };
  share: {
    kicker: string;
    title: string;
    subtitle: string;
    draftNoticeTitle: string;
    draftNoticeSignedIn: (handle: string) => string;
    draftNoticeGuest: string;
    publishBtn: string;
    signInAndPublishBtn: string;
    permanentLinkTitle: string;
    previewLinkTitle: string;
    permanentLinkDesc: string;
    previewLinkDesc: (handle: string) => string;
    copyLink: string;
    openStandalone: string;
    handlePrefix: string;
    vcardSectionTitle: string;
    vcardSectionDesc: string;
    downloadVcard: string;
    vcardHint: string;
    exportJson: string;
    exportJsonHint: string;
    haveBackup: string;
    importJson: string;
    importErrorInvalid: string;
    importErrorRead: string;
    importSuccess: string;
    qrTitle: string;
    qrSubtitle: string;
    qrColorLabel: string;
    downloadQrPng: string;
    qrScanHint: string;
  };
  analytics: {
    kicker: string;
    title: string;
    subtitle: string;
    resetBtn: string;
    viewsLabel: string;
    viewsSub: string;
    clicksLabel: string;
    clicksSub: (n: number) => string;
    ctrLabel: string;
    ctrSub: string;
    tableTitle: string;
    linksCount: (n: number) => string;
    emptyTable: string;
    colLink: string;
    colPlatform: string;
    colShare: string;
    colClicks: string;
    recentTitle: string;
    emptyRecent: string;
  };
  publicPage: {
    share: string;
    copied: string;
    call: string;
    whatsapp: string;
    email: string;
    location: string;
    saveContact: string;
    noLinksYet: string;
    poweredBy: string;
    createOwnCta: string;
    handleAvailableTitle: string;
    handleAvailableDesc: (handle: string) => string;
    claimHandleBtn: (handle: string) => string;
    goHomeBtn: string;
  };
  categories: Record<ProfileCategory, string>;
  platforms: Record<PlatformId, string>;
  blockTypes: Record<BlockType, string>;
  radii: Record<ButtonRadius, string>;
  variants: Record<ButtonVariant, string>;
  themes: Record<ThemeId, { name: string; subtitle: string }>;
  toasts: {
    welcome: (name: string) => string;
    signedOut: string;
    handleInvalid: string;
    handleTaken: (handle: string) => string;
    publishedLive: (handle: string) => string;
    changesSaved: string;
    verifyEmailBeforePublish: string;
    quotaExceeded: string;
    saveFailed: string;
    templateApplied: (title: string) => string;
    blankPageCreated: string;
    pageDuplicated: string;
    cloudDeleted: (handle: string) => string;
    deleteFailed: string;
    draftDeleted: string;
    activeSwitched: string;
    clickRecorded: (title: string) => string;
    analyticsReset: string;
    cloudLoadError: string;
  };
  pwa: {
    installApp: string;
    installOnIOS: string;
    iosGuideTitle: string;
    iosStep1: string;
    iosStep2: string;
    manualHint: string;
    close: string;
    offlineMode: string;
  };
  quickBuilder: {
    mediaTitle: string;
    mediaSubtitle: string;
    businessTitle: string;
    businessSubtitle: string;
    quickAddHeading: string;
    titlePlaceholder: string;
    urlPlaceholder: string;
    addNow: string;
    oneClickPlatforms: string;
    loadStarterPack: string;
    quickContactTitle: string;
    whatsappPlaceholder: string;
    phonePlaceholder: string;
    mapPlaceholder: string;
    extraBlocksLabel: string;
  };
  menuBuilder: {
    title: string;
    subtitle: string;
    addFormTitle: string;
    itemName: string;
    itemNamePlaceholder: string;
    price: string;
    pricePlaceholder: string;
    category: string;
    categoryPlaceholder: string;
    description: string;
    descriptionPlaceholder: string;
    orderUrl: string;
    orderUrlPlaceholder: string;
    photo: string;
    uploadPhoto: string;
    removePhoto: string;
    addItem: string;
    loadSampleMenu: string;
    allCategories: string;
    popularLabel: string;
    emptyTitle: string;
    emptySubtitle: string;
    itemsCount: (n: number) => string;
    defaultCategories: string[];
  };
  pricing: {
    kicker: string;
    title: string;
    subtitle: string;
    monthly: string;
    yearly: string;
    saveBadge: string;
    perMonth: string;
    billedYearly: string;
    freeForever: string;
    recommended: string;
    activePlanLabel: string;
    choosePlan: string;
    currentPlanBtn: string;
    modalTitle: string;
    modalSubtitle: string;
    paymentMethodLabel: string;
    contactPhoneLabel: string;
    contactPhonePlaceholder: string;
    noteLabel: string;
    notePlaceholder: string;
    confirmPlanBtn: string;
    cancelBtn: string;
    activatedToast: (planName: string) => string;
    step1Title: string;
    step2Title: string;
    continueToPayBtn: string;
    backBtn: string;
    orderCodeLabel: string;
    transferToLabel: string;
    transferAmountLabel: string;
    transferInstructions: string;
    transactionRefLabel: string;
    transactionRefPlaceholder: string;
    uploadReceiptLabel: string;
    receiptAttached: string;
    submitReceiptBtn: string;
    cardHolderLabel: string;
    cardNumberLabel: string;
    cardExpiryLabel: string;
    cardCvcLabel: string;
    cardGatewayNotice: string;
    pendingStatusTitle: string;
    pendingStatusDesc: (planName: string, orderCode: string) => string;
    pendingBtnLabel: string;
    cancelOrderBtn: string;
    missingRefError: string;
    paymentSubmittedToast: (orderCode: string) => string;
    orderCancelledToast: string;
    signInRequiredToPay: string;
    rejectedStatusTitle: string;
    rejectedStatusDesc: (planName: string, note: string) => string;
    submitFailedError: string;
    includedPlanBtn: string;
    verifyEmailToPayTitle: string;
    verifyEmailToPayDesc: string;
    goToVerifyBtn: string;
    copyAccountBtn: string;
    copiedAccountToast: string;
    orderHistoryTitle: string;
    proBadge: string;
    upgradeNowBtn: string;
    upgradeForTheme: string;
    upgradeForMorePages: (max: number) => string;
    upgradeForMenuLimit: (max: number) => string;
    upgradeForJsonExport: string;
    menuQuotaLabel: (used: number, max: number) => string;
    plans: {
      starter: {
        name: string;
        tagline: string;
        features: string[];
      };
      pro: {
        name: string;
        tagline: string;
        features: string[];
      };
      agency: {
        name: string;
        tagline: string;
        features: string[];
      };
    };
  };
  adminOrders: {
    kicker: string;
    title: string;
    subtitle: string;
    adminAccountLabel: string;
    kpiPending: string;
    kpiApproved: string;
    kpiTotal: string;
    receivingAccountsTitle: string;
    receivingAccountsDesc: string;
    editAccountsBtn: string;
    saveAccountsBtn: string;
    accountsSavedToast: string;
    fibNumberLabel: string;
    fibNameLabel: string;
    fastpayNumberLabel: string;
    fastpayNameLabel: string;
    zaincashNumberLabel: string;
    zaincashNameLabel: string;
    supportWhatsappLabel: string;
    revokeBtn: string;
    revokedToast: (code: string) => string;
    adminPlanSwitcherTitle: string;
    adminPlanSwitcherDesc: string;
    adminSwitchedPlanToast: (planName: string) => string;
    filterPending: string;
    filterApproved: string;
    filterRejected: string;
    filterAll: string;
    emptyTitle: string;
    emptyDesc: string;
    customerCol: string;
    proofCol: string;
    receiptCol: string;
    viewReceiptBtn: string;
    noReceiptUploaded: string;
    adminNotePlaceholder: string;
    approveBtn: string;
    rejectBtn: string;
    statusPending: string;
    statusApproved: string;
    statusRejected: string;
    statusCancelled: string;
    approvedToast: (code: string, planName: string) => string;
    rejectedToast: (code: string) => string;
    actionError: string;
  };
}

export const TRANSLATIONS: Record<AppLang, Translations> = {
  en: {
    brand: 'Central Link',
    brandShort: 'cLink',
    footerTagline: 'Central Link (cLink) — Public Link, Digital Card & QR Studio',
    nav: {
      builder: 'Studio',
      createGroup: 'Link & Menu Builders',
      pageGroup: 'Page Studio',
      manageGroup: 'Publish & Plans',
      media: 'Media Creators',
      business: 'Business Owners',
      menu: 'Digital Menu',
      links: 'Links',
      profile: 'Profile',
      design: 'Design',
      pages: 'My Pages',
      pricing: 'Plans & Pricing',
      adminOrders: 'Admin Orders',
      account: 'Account & Password',
      about: 'About',
      directory: 'Directory',
      share: 'Share & QR',
      analytics: 'Analytics',
      viewPage: 'View Page',
      backToStudio: 'Back to Studio',
    },
    toolbar: {
      guestTitle: 'Publish your personal, academic, or business link page',
      guestSubtitle: 'Sign in with Google or Email to claim your permanent @handle and share it worldwide.',
      signIn: 'Sign In / Join',
      signOut: 'Sign Out',
      publishPage: 'Publish Public Page',
      saveChanges: 'Save Changes',
      saving: 'Saving...',
      saved: 'Saved',
      publishedPagesCount: (n) => `${n} published`,
      accountSettings: 'Account',
    },
    studio: {
      title: 'Link Page Studio',
      activePage: 'Active page',
      published: 'Publicly live',
      localDraft: 'Local draft',
      editMode: 'Editor',
      previewMode: 'Preview',
      mobileCaption: 'Live mobile page preview',
      copy: 'Copy',
      copied: 'Copied',
      tabs: {
        links: 'Links',
        profile: 'Profile & Account',
        design: 'Design',
        pages: 'My Pages',
      },
    },
    auth: {
      signInTitle: 'Sign in to Central Link',
      signUpTitle: 'Create your account',
      resetTitle: 'Reset your password',
      signInSubtitle: 'Access your published pages, custom @handles, and account security settings.',
      signUpSubtitle: 'Claim your unique public handle and manage your links from any device.',
      resetSubtitle: 'Enter your account email and we will send you a password reset link.',
      tabSignIn: 'Sign In',
      tabSignUp: 'Create Account',
      tabReset: 'Reset Password',
      continueWithGoogle: 'Continue with Google',
      orWithEmail: 'or continue with email',
      fullName: 'Full Name',
      fullNamePlaceholder: 'Dr. Sherko Abdullah',
      email: 'Email Address',
      emailPlaceholder: 'you@institution.edu',
      password: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      confirmPassword: 'Confirm Password',
      submitSignIn: 'Sign In',
      submitSignUp: 'Create Account',
      submitReset: 'Send Reset Email',
      forgotPassword: 'Forgot password?',
      processing: 'Please wait...',
      resetSent: 'Password reset email sent. Check your inbox.',
      verifySentNotice: 'Account created! We sent a verification link to your email.',
      passwordMismatch: 'Passwords do not match.',
      passwordTooShort: 'Password must be at least 6 characters.',
      providerDisabledHint: 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method).',
      unauthorizedDomainHint: (host) => `Domain (${host}) is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`,
      invalidCredential: 'Invalid email or password. Please check and try again.',
      emailInUse: 'An account with this email already exists. Try signing in instead.',
      genericError: 'Authentication failed. Please try again.',
      close: 'Close',
    },
    account: {
      sectionTitle: 'Account & Security',
      sectionSubtitle: 'Manage your sign-in methods, display name, email verification, and password.',
      notSignedInTitle: 'Sign in to unlock permanent links & password controls',
      notSignedInDesc: 'Sign in with Google or Email & Password to claim your @handle, sync pages across devices, and manage your account password.',
      openSignIn: 'Sign In or Create Account',
      connectedMethods: 'Sign-in methods',
      googleProvider: 'Google',
      passwordProvider: 'Email & Password',
      emailVerified: 'Verified email',
      emailUnverified: 'Email not verified yet',
      resendVerification: 'Resend verification email',
      refreshStatus: 'Refresh status',
      verificationResent: 'Verification link sent. Open your inbox and click the link.',
      accountNameLabel: 'Account Display Name',
      updateAccountName: 'Update Name',
      accountNameUpdated: 'Account display name updated.',
      passwordSectionTitle: 'Change Password',
      setPasswordTitle: 'Add Password Login',
      passwordSectionDesc: 'Enter your current password to verify your identity, then choose a new password.',
      setPasswordDesc: 'You signed in with Google. Add a password so you can also sign in directly with your email.',
      currentPassword: 'Current Password',
      newPassword: 'New Password',
      confirmNewPassword: 'Confirm New Password',
      changePasswordBtn: 'Update Password',
      setPasswordBtn: 'Set Password',
      sendResetEmailBtn: 'Send Password Reset Email',
      passwordUpdated: 'Your password has been updated successfully.',
      passwordLinked: 'Password login has been added to your account.',
      reauthFailed: 'Current password is incorrect.',
      requiresRecentLogin: 'For security, please sign out and sign in again before changing your password.',
      uploadPhotoBtn: 'Upload Photo',
      changePhotoBtn: 'Change Photo',
      removePhotoBtn: 'Remove',
      photoUpdatedToast: 'Account profile photo updated.',
      photoRemovedToast: 'Account profile photo removed.',
      photoHint: 'JPG or PNG · Saved securely to your account',
      verifyEmailForPhoto: 'Please verify your email first to save a custom account photo.',
      planCardKicker: 'Current Membership Plan',
      upgradePlanBtn: 'Upgrade Plan',
      managePlanBtn: 'View Packages',
      pagesUsedLabel: 'Published Pages',
      billingCycleLabel: 'Billing',
      orderRefLabel: 'Order Ref',
      includedPerksLabel: 'Included in your plan',
      pendingOrderNotice: (planName, code) => `Upgrade to ${planName} (${code}) is awaiting payment verification.`,
    },
    profile: {
      sectionTitle: 'Public Page Profile',
      sectionSubtitle: 'Set the name, role, handle, and bio shown to visitors on your public link page.',
      avatarLabel: 'Profile Portrait or Logo',
      uploadImage: 'Upload Image',
      displayName: 'Full Name or Brand',
      displayNamePlaceholder: 'e.g. Dr. Sherko Abdullah',
      handleLabel: 'Public Handle (@handle)',
      handleRegistered: 'Claimed',
      handleChecking: 'Checking...',
      handleAvailable: 'Available',
      handleTaken: 'Already taken',
      handleInvalid: 'Min 3 chars (a-z, 0-9, -)',
      roleLabel: 'Role / Academic Title',
      rolePlaceholder: 'Professor, Journalist, Founder...',
      locationLabel: 'City or Institution',
      locationPlaceholder: 'Erbil, Sulaymaniyah, London...',
      categoryLabel: 'Field / Category',
      bioLabel: 'Short Bio',
      bioPlaceholder: 'Briefly introduce your work, research, or services...',
      visibilityPublic: 'Public page (visible to everyone)',
      visibilityDraft: 'Private draft (only visible to you)',
      showVCard: 'Show Save Contact button (vCard)',
      coverTitle: 'Cover Banner',
      coverSubtitle: 'Display an editorial photograph across the top of your page.',
      uploadCover: 'Upload Cover',
      quickContactTitle: 'Direct Contact Bar',
      quickContactSubtitle: 'Only fields you fill in will appear as quick-action buttons on your page.',
      phone: 'Phone Number',
      whatsapp: 'WhatsApp Number',
      email: 'Public Work Email',
      mapsUrl: 'Google Maps Link',
    },
    blocks: {
      title: 'Links & Content Blocks',
      subtitle: 'Add social links, featured publications or videos, office hours, and section headings.',
      addLink: 'New Link',
      addFeatured: 'Featured Card',
      addHours: 'Hours & Location',
      addHeading: 'Section Heading',
      emptyTitle: 'No links on this page yet',
      emptySubtitle: 'Use the buttons above to add your first link or featured card.',
      addFirstLink: 'Add First Link',
      hiddenLabel: 'Hidden',
      sectionTitleField: 'Section Heading',
      mainTitleField: 'Title',
      platformField: 'Platform / Icon',
      urlField: 'Destination URL',
      subtitleField: 'Short Description (optional)',
      subtitlePlaceholder: 'Concise detail shown beneath the title...',
      kickerField: 'Top Kicker (e.g. Research Paper · 2026)',
      cardImageField: 'Card Image',
      changeImage: 'Upload Image',
      presetImage: 'Use Preset',
      hoursField: 'Hours / Schedule',
      branchField: 'City / Office',
      highlightToggle: 'Primary highlighted button',
      duplicate: 'Duplicate',
      delete: 'Delete',
      untitled: 'Untitled',
      defaultNewLink: 'New Link',
      defaultNewHeading: 'New Section',
    },
    design: {
      title: 'Appearance & Themes',
      subtitle: 'Choose a refined palette that reflects your academic, media, or business identity.',
      buttonStyleTitle: 'Button Geometry & Finish',
      cornersLabel: 'Corner Radius',
      fillLabel: 'Button Style',
    },
    pages: {
      title: (n) => `My Pages (${n})`,
      signedInDesc: 'Published pages are synced to your account and accessible from any device.',
      guestDesc: 'Prepare multiple pages locally and sign in when ready to publish them publicly.',
      newPage: 'New Page',
      active: 'Active',
      cloudPublic: 'Published',
      cloudDraft: 'Cloud Draft',
      localOnly: 'Local Draft',
      blocksCount: (n) => `${n} blocks`,
    },
    about: {
      kicker: 'Central Link · cLink',
      title: 'One Refined Hub for Your Digital Identity',
      subtitle:
        'Central Link brings your public link page, digital business card, interactive menu, and print-ready QR studio together in one fast trilingual workspace.',
      visitCreatorBtn: 'Visit krdgroup.dev',
      startBuildingBtn: 'Open Page Studio',
      creatorKicker: 'Created & Engineered By',
      creatorTitle: 'KRD Group',
      creatorBody:
        'Central Link is crafted and maintained by KRD Group — a software and digital product engineering collective dedicated to building fast, dependable web platforms and modern identity tools for creators, academics, and businesses.',
      creatorLabel: 'Creator Group',
      websiteLabel: 'Official Website',
      platformLabel: 'Platform',
      languagesLabel: 'Languages',
      languagesValue: 'English · کوردی · العربية',
      pillarsTitle: 'What Central Link Delivers',
      pillar1Title: '01. Unified Public Profile & vCard',
      pillar1Desc:
        'Share all social channels, contact actions, and a downloadable vCard contact file under one memorable @handle.',
      pillar2Title: '02. Digital Menus & QR Studio',
      pillar2Desc:
        'Publish structured menus for cafés, restaurants, and studios with instant high-resolution QR codes ready for print.',
      pillar3Title: '03. Trilingual Cloud Workspace',
      pillar3Desc:
        'Switch seamlessly between English, Kurdish, and Arabic with instant cloud publishing, live preview, and visit analytics.',
    },
    directory: {
      kicker: 'Public Registry',
      title: 'Published Pages on Central Link',
      subtitle: 'Browse public profiles created by academics, journalists, media studios, and business owners.',
      publishYours: 'Publish Your Page',
      searchPlaceholder: 'Search by name, role, city, or @handle...',
      all: 'All',
      errorLoad: 'Unable to load the public directory right now.',
      emptyFirstTitle: 'Be the first to publish your public page',
      emptySearchTitle: 'No published pages match your search',
      emptyFirstDesc: 'Sign in, choose your unique @handle, and publish your page so anyone can visit it.',
      emptySearchDesc: 'Try another search term or switch the filter back to All.',
      createFirstBtn: 'Create First Page',
      linksCount: (n) => `${n} links`,
    },
    share: {
      kicker: 'Distribution & Print',
      title: 'Public Link, QR Code & Digital Card',
      subtitle: 'Share your short permanent URL in social bios, or download a high-resolution QR card for print and broadcast.',
      draftNoticeTitle: 'This page is not published yet',
      draftNoticeSignedIn: (handle) => `Publish now to claim @${handle} permanently and activate your short public URL.`,
      draftNoticeGuest: 'Sign in with Google or Email to claim your handle and publish your page worldwide.',
      publishBtn: 'Claim & Publish Page',
      signInAndPublishBtn: 'Sign In & Publish',
      permanentLinkTitle: 'Permanent Public URL',
      previewLinkTitle: 'Temporary Preview Link',
      permanentLinkDesc: 'Whenever you save updates, this same URL refreshes automatically for all visitors.',
      previewLinkDesc: (handle) => `Once published to your account, this shortens to ?u=${handle}`,
      copyLink: 'Copy Link',
      openStandalone: 'Open Standalone Page',
      handlePrefix: 'Handle',
      vcardSectionTitle: 'Digital Contact Card (vCard) & Backup',
      vcardSectionDesc: 'Let colleagues, students, or clients save your phone, email, and link directly to their contacts.',
      downloadVcard: 'Download vCard (.vcf)',
      vcardHint: 'Works on iPhone & Android',
      exportJson: 'Export Backup (JSON)',
      exportJsonHint: 'Save a portable copy of this page',
      haveBackup: 'Have an existing backup file?',
      importJson: 'Import JSON',
      importErrorInvalid: 'Invalid file format. Please select a valid Central Link JSON backup.',
      importErrorRead: 'Could not read the selected file.',
      importSuccess: 'Page imported and opened in Studio.',
      qrTitle: 'Print-Ready QR Code',
      qrSubtitle: 'Pick a palette and export a crisp PNG card for business cards, slides, or broadcasts.',
      qrColorLabel: 'QR Palette',
      downloadQrPng: 'Download High-Res QR Card (PNG)',
      qrScanHint: 'Scan with your phone camera',
    },
    analytics: {
      kicker: 'Engagement Ledger',
      title: 'Page Views & Link Clicks',
      subtitle: 'Clicks made inside the live preview and standalone view are logged here in real time.',
      resetBtn: 'Reset Stats',
      viewsLabel: 'Total Page Views',
      viewsSub: 'Standalone page opens',
      clicksLabel: 'Recorded Link Clicks',
      clicksSub: (n) => `Across ${n} active links`,
      ctrLabel: 'Click Rate (CTR)',
      ctrSub: 'Clicks relative to views',
      tableTitle: 'Link Performance Breakdown',
      linksCount: (n) => `${n} links`,
      emptyTable: 'No links available to measure yet.',
      colLink: 'Link Title',
      colPlatform: 'Platform',
      colShare: 'Share',
      colClicks: 'Clicks',
      recentTitle: 'Recent Activity',
      emptyRecent: 'No clicks recorded yet. Click any link in the live preview to test tracking.',
    },
    publicPage: {
      share: 'Share',
      copied: 'Copied',
      call: 'Call',
      whatsapp: 'WhatsApp',
      email: 'Email',
      location: 'Location',
      saveContact: 'Save Contact',
      noLinksYet: 'No links published yet',
      poweredBy: 'Created with Central Link (cLink)',
      createOwnCta: 'Create your own public link page free on Central Link',
      handleAvailableTitle: 'This handle is still available',
      handleAvailableDesc: (handle) => `No published page exists for @${handle} yet. Claim it now and build your page in minutes.`,
      claimHandleBtn: (handle) => `Claim @${handle}`,
      goHomeBtn: 'Go to Studio',
    },
    categories: {
      media: 'Media & Journalism',
      business: 'Business & Brand',
      agency: 'Agency & Studio',
      creator: 'Academic & Creator',
    },
    platforms: {
      website: 'Website',
      instagram: 'Instagram',
      facebook: 'Facebook',
      youtube: 'YouTube',
      tiktok: 'TikTok',
      x: 'X (Twitter)',
      telegram: 'Telegram',
      whatsapp: 'WhatsApp',
      snapchat: 'Snapchat',
      linkedin: 'LinkedIn',
      podcast: 'Podcast',
      maps: 'Google Maps',
      menu: 'Menu / PDF',
      press: 'Press & Papers',
      phone: 'Phone',
      email: 'Email',
    },
    blockTypes: {
      link: 'Link',
      featured: 'Featured Card',
      business_info: 'Hours & Location',
      heading: 'Section Heading',
    },
    radii: {
      sharp: 'Classic Sharp',
      soft: 'Soft Modern',
      pill: 'Rounded Pill',
    },
    variants: {
      filled: 'Solid Filled',
      outline: 'Hairline Outline',
      subtle: 'Subtle Tinted',
    },
    themes: {
      'academic-ivory': { name: 'Espresso & Crema', subtitle: 'Warm oat paper & dark espresso' },
      'editorial-light': { name: 'Classic White', subtitle: 'Clean editorial clarity' },
      'broadcast-dark': { name: 'Broadcast Dark', subtitle: 'For anchors, studios & video' },
      'executive-emerald': { name: 'Executive Emerald', subtitle: 'Prestige for firms & advisors' },
      'studio-sand': { name: 'Roasted Latte', subtitle: 'Refined cafes & architecture' },
      'newsroom-navy': { name: 'Newsroom Navy', subtitle: 'Journalism & public affairs' },
      'minimal-ink': { name: 'Minimal Ink', subtitle: 'Monochrome studio restraint' },
    },
    toasts: {
      welcome: (name) => `Welcome${name ? `, ${name}` : ''}!`,
      signedOut: 'Signed out successfully.',
      handleInvalid: 'Handle must be 3–32 lowercase letters, numbers, hyphens, or underscores.',
      handleTaken: (handle) => `@${handle} is already taken. Please choose another handle.`,
      publishedLive: (handle) => `Published live at ?u=${handle}`,
      changesSaved: 'All changes saved to your live page.',
      verifyEmailBeforePublish: 'Please verify your email first (open Profile & Account → Resend verification link).',
      quotaExceeded: 'Daily database quota reached. It resets tomorrow.',
      saveFailed: 'Could not save your page. Please check your inputs and try again.',
      templateApplied: (title) => `Template "${title}" applied.`,
      blankPageCreated: 'New draft created. Choose your @handle and publish when ready.',
      pageDuplicated: 'Page duplicated.',
      cloudDeleted: (handle) => `Deleted @${handle} from cloud.`,
      deleteFailed: 'Could not delete page.',
      draftDeleted: 'Draft removed.',
      activeSwitched: 'Switched active page.',
      clickRecorded: (title) => `Recorded click on "${title}".`,
      analyticsReset: 'Analytics reset for this page.',
      cloudLoadError: 'Could not sync your cloud pages.',
    },
    pwa: {
      installApp: 'Install cLink App',
      installOnIOS: 'Install on iPhone',
      iosGuideTitle: 'Install Central Link (cLink)',
      iosStep1: '1. Tap the Share button in your Safari toolbar.',
      iosStep2: '2. Scroll down and tap "Add to Home Screen".',
      manualHint: 'Open your browser menu and choose "Install app" or "Add to Home Screen".',
      close: 'Close',
      offlineMode: 'Offline mode — showing cached cLink data.',
    },
    quickBuilder: {
      mediaTitle: 'Media Creators Link Studio',
      mediaSubtitle: 'Pick a social or broadcast platform, paste your link, and add it in one click.',
      businessTitle: 'Business Owners Link Studio',
      businessSubtitle: 'Connect WhatsApp orders, calls, Google Maps, website, and working hours in seconds.',
      quickAddHeading: 'Fast Link Add',
      titlePlaceholder: 'Button title (e.g. Official YouTube Channel)',
      urlPlaceholder: 'Paste URL (e.g. https://youtube.com/@name)',
      addNow: 'Add Link',
      oneClickPlatforms: 'Choose platform',
      loadStarterPack: 'Load Starter Links',
      quickContactTitle: 'Direct Contact Strip (Top of Page)',
      whatsappPlaceholder: '+964 750 ...',
      phonePlaceholder: '+964 750 ...',
      mapPlaceholder: 'Google Maps link',
      extraBlocksLabel: 'Special Cards',
    },
    menuBuilder: {
      title: 'Digital Menu Builder',
      subtitle: 'Build a clean restaurant or café menu with categories, prices, photos, and optional order links.',
      addFormTitle: 'Add New Menu Item',
      itemName: 'Item Name',
      itemNamePlaceholder: 'e.g. Iced Caramel Espresso',
      price: 'Price',
      pricePlaceholder: 'e.g. 5,500',
      category: 'Category',
      categoryPlaceholder: 'e.g. Hot Coffee',
      description: 'Ingredients / Note (optional)',
      descriptionPlaceholder: 'Double shot espresso, oat milk, toasted caramel',
      orderUrl: 'WhatsApp / Order Link (optional)',
      orderUrlPlaceholder: 'https://wa.me/964750...',
      photo: 'Dish Photo (optional)',
      uploadPhoto: 'Upload Photo',
      removePhoto: 'Remove',
      addItem: 'Add to Menu',
      loadSampleMenu: 'Load Sample Café Menu',
      allCategories: 'All Items',
      popularLabel: 'Popular',
      emptyTitle: 'Your digital menu is empty',
      emptySubtitle: 'Add your first drink or dish above, or load a ready-made café sample in one click.',
      itemsCount: (n) => `${n} menu ${n === 1 ? 'item' : 'items'}`,
      defaultCategories: ['Hot Coffee', 'Cold Drinks', 'Main Dishes', 'Desserts', 'Specials'],
    },
    pricing: {
      kicker: 'Central Link Packages',
      title: 'Simple, Transparent Pricing',
      subtitle: 'Start free and upgrade whenever you need multiple pages, digital menus, or team management.',
      monthly: 'Monthly',
      yearly: 'Yearly',
      saveBadge: 'Save 20%',
      perMonth: '/ month',
      billedYearly: 'billed annually',
      freeForever: 'Free forever',
      recommended: 'Most Popular',
      activePlanLabel: 'Active Plan',
      choosePlan: 'Select Package',
      currentPlanBtn: 'Current Plan',
      modalTitle: 'Activate Package',
      modalSubtitle: 'Choose your preferred payment method to activate your Central Link (cLink) package.',
      paymentMethodLabel: 'Payment Method',
      contactPhoneLabel: 'WhatsApp or Phone Number',
      contactPhonePlaceholder: '+964 750 000 0000',
      noteLabel: 'Business / Account Note (optional)',
      notePlaceholder: 'Your @handle or company name',
      confirmPlanBtn: 'Continue to Payment',
      cancelBtn: 'Cancel',
      activatedToast: (name) => `Switched to ${name}.`,
      step1Title: '1. Choose Payment Method',
      step2Title: '2. Complete & Verify Payment',
      continueToPayBtn: 'Proceed to Payment',
      backBtn: 'Back',
      orderCodeLabel: 'Order Reference',
      transferToLabel: 'Transfer Destination',
      transferAmountLabel: 'Total Due',
      transferInstructions: 'Transfer the exact amount using your wallet app, include the Order Reference in the memo, then enter your Transaction ID or attach the receipt screenshot below.',
      transactionRefLabel: 'Transaction / Transfer Reference ID',
      transactionRefPlaceholder: 'e.g. TXN-94820144',
      uploadReceiptLabel: 'Attach Payment Receipt (optional)',
      receiptAttached: 'Receipt image attached',
      submitReceiptBtn: 'Submit Payment for Verification',
      cardHolderLabel: 'Cardholder Name',
      cardNumberLabel: 'Card Number',
      cardExpiryLabel: 'Expiry (MM/YY)',
      cardCvcLabel: 'CVC',
      cardGatewayNotice: 'Direct online card processing requires connecting a live merchant gateway (Stripe / PayTabs) on the server. To pay immediately right now, please choose FIB, FastPay, or ZainCash and submit your transfer receipt.',
      pendingStatusTitle: 'Payment Pending Verification',
      pendingStatusDesc: (planName, code) => `Your payment for ${planName} (Ref: ${code}) is awaiting verification. The plan will unlock once payment is confirmed.`,
      pendingBtnLabel: 'Pending Verification',
      cancelOrderBtn: 'Cancel Request',
      missingRefError: 'Please enter the transaction reference ID or attach your payment receipt before submitting.',
      paymentSubmittedToast: (code) => `Payment submitted (${code}). Your package will unlock after verification.`,
      orderCancelledToast: 'Pending payment request cancelled.',
      signInRequiredToPay: 'Please sign in first so your payment order is linked to your account.',
      rejectedStatusTitle: 'Previous payment order was not approved',
      rejectedStatusDesc: (planName, note) =>
        note
          ? `Your ${planName} order was declined: ${note}. You can submit a new transfer proof anytime.`
          : `Your ${planName} order was declined. Please check your transfer details and submit again.`,
      submitFailedError: 'Could not submit payment order. Please ensure your email is verified and try again.',
      includedPlanBtn: 'Included in Your Plan',
      verifyEmailToPayTitle: 'Verify your email before paying',
      verifyEmailToPayDesc: 'To protect your subscription, please verify your email address in Account Settings before submitting a payment order.',
      goToVerifyBtn: 'Verify Email in Account',
      copyAccountBtn: 'Copy Number',
      copiedAccountToast: 'Account number copied.',
      orderHistoryTitle: 'Your Payment Orders History',
      proBadge: 'PRO',
      upgradeNowBtn: 'Upgrade Plan',
      upgradeForTheme: 'This premium theme is included in Pro Studio & Agency plans.',
      upgradeForMorePages: (max) => `Your current plan allows up to ${max} published page(s). Upgrade to publish more @handles.`,
      upgradeForMenuLimit: (max) => `Free Starter includes up to ${max} menu dishes. Upgrade to Pro Studio for an unlimited digital menu.`,
      upgradeForJsonExport: 'JSON Backup Export is available on Pro Studio & Agency plans.',
      menuQuotaLabel: (used, max) => `${used} / ${max} Free Dishes`,
      plans: {
        starter: {
          name: 'Starter',
          tagline: 'Everything you need to launch your first personal link page.',
          features: [
            '1 public @handle link page',
            'Media & Business fast link studio',
            'Instant QR code & mobile preview',
            'vCard contact download button',
            'Up to 3 digital menu items & 3 classic themes',
          ],
        },
        pro: {
          name: 'Pro Studio',
          tagline: 'Built for active media creators, cafés, clinics, and business owners.',
          features: [
            'Up to 10 public pages & @handles',
            'Unlimited Digital Menu Builder with photos & prices',
            'All Espresso, Dark & Editorial themes unlocked',
            'Print-ready branded QR cards & JSON backups',
            'Detailed click-by-link analytics & CTR',
            'Verified badge eligibility & priority support',
          ],
        },
        agency: {
          name: 'Business & Agency',
          tagline: 'For media networks, agencies, and multi-branch restaurants.',
          features: [
            'Unlimited public pages & digital menus',
            'Multi-branch restaurant & café menu control',
            'White-label footer (hide Central Link branding)',
            'Team onboarding & KRD Group support',
            'Invoice & corporate payment options',
          ],
        },
      },
    },
    adminOrders: {
      kicker: 'Central Link Admin Desk',
      title: 'Payment Orders & Plan Approvals',
      subtitle: 'Review incoming FIB, FastPay, and ZainCash transfers, inspect receipts, and activate customer plans instantly.',
      adminAccountLabel: 'Verified Admin',
      kpiPending: 'Pending Verification',
      kpiApproved: 'Approved & Active',
      kpiTotal: 'Total Orders',
      receivingAccountsTitle: 'Your Receiving Transfer Accounts',
      receivingAccountsDesc: 'Customers see these live numbers in checkout. Edit them anytime and click Save to update instantly.',
      editAccountsBtn: 'Edit Receiving Numbers',
      saveAccountsBtn: 'Save Payment Numbers',
      accountsSavedToast: 'Receiving payment accounts updated live for all customers.',
      fibNumberLabel: 'FIB Account / Phone',
      fibNameLabel: 'FIB Account Name',
      fastpayNumberLabel: 'FastPay Number',
      fastpayNameLabel: 'FastPay Merchant Name',
      zaincashNumberLabel: 'ZainCash Number',
      zaincashNameLabel: 'ZainCash Wallet Name',
      supportWhatsappLabel: 'Support WhatsApp Number',
      revokeBtn: 'Revoke & Reset Starter',
      revokedToast: (code) => `Order ${code} revoked — user returned to Starter plan.`,
      adminPlanSwitcherTitle: 'Admin Live Plan Tester',
      adminPlanSwitcherDesc: 'Switch your own admin account plan anytime to test Starter, Pro Studio, and Agency features.',
      adminSwitchedPlanToast: (planName) => `Admin plan switched to ${planName}.`,
      filterPending: 'Pending',
      filterApproved: 'Approved',
      filterRejected: 'Declined / Cancelled',
      filterAll: 'All Orders',
      emptyTitle: 'No payment orders in this view',
      emptyDesc: 'When users submit a plan upgrade payment with their receipt or transfer ID, it will appear here in real time.',
      customerCol: 'Customer & Contact',
      proofCol: 'Transfer Proof',
      receiptCol: 'Payment Receipt',
      viewReceiptBtn: 'Zoom Receipt',
      noReceiptUploaded: 'No image attached',
      adminNotePlaceholder: 'Optional note for customer (e.g. Verified via FIB)...',
      approveBtn: 'Approve & Activate Plan',
      rejectBtn: 'Decline',
      statusPending: 'Pending Review',
      statusApproved: 'Approved',
      statusRejected: 'Declined',
      statusCancelled: 'Cancelled',
      approvedToast: (code, planName) => `Order ${code} approved — ${planName} is now active for the customer.`,
      rejectedToast: (code) => `Order ${code} marked as declined.`,
      actionError: 'Action failed. Verify you are signed in with the admin account.',
    },
  },

  ku: {
    brand: 'Central Link',
    brandShort: 'cLink',
    footerTagline: 'Central Link (cLink) — سەکۆی گشتی بۆ دروستکردنی پەڕەی لینک، کارتی دیجیتاڵی و QR',
    nav: {
      builder: 'دروستکەر',
      createGroup: 'دروستکردنی لینک و مینیو',
      pageGroup: 'ڕێکخستنی پەڕە',
      manageGroup: 'بڵاوکردنەوە و پاکێجەکان',
      media: 'میدیاکاران',
      business: 'خاوەن کارەکان',
      menu: 'دروستکردنی مینیو',
      links: 'لینکەکان',
      profile: 'پرۆفایل',
      design: 'ڕووکار و ڕەنگ',
      pages: 'پەڕەکانم',
      pricing: 'پاکێج و نرخەکان',
      adminOrders: 'داواکاری پارەدانەکان (ئەدمین)',
      account: 'هەژمار و پاسۆرد',
      about: 'دەربارە',
      directory: 'پەڕە گشتییەکان',
      share: 'بڵاوکردنەوە و QR',
      analytics: 'ئامارەکان',
      viewPage: 'بینینی پەڕە',
      backToStudio: 'گەڕانەوە بۆ دروستکەر',
    },
    toolbar: {
      guestTitle: 'پەڕەی لینکی ئەکادیمی، میدیایی یان بازرگانی خۆت دروست بکە',
      guestSubtitle: 'بە گووگڵ یان ئیمەیڵ بچۆ ژوورەوە بۆ تۆمارکردنی ناونیشانی @handle و بڵاوکردنەوەی هەمیشەیی.',
      signIn: 'چوونەژوورەوە / تۆمارکردن',
      signOut: 'دەرچوون',
      publishPage: 'بڵاوکردنەوەی پەڕە بۆ گشتی',
      saveChanges: 'پاشەکەوتکردنی گۆڕانکارییەکان',
      saving: 'لە پاشەکەوتدایە...',
      saved: 'پاشەکەوتکراوە',
      publishedPagesCount: (n) => `${n} پەڕەی بڵاوکراوە`,
      accountSettings: 'هەژمار',
    },
    studio: {
      title: 'ستۆدیۆی دروستکردنی پەڕەی لینک',
      activePage: 'پەڕەی چالاک',
      published: 'بڵاوکراوەی گشتی',
      localDraft: 'ڕەشنووسی ناوخۆیی',
      editMode: 'دەستکاری',
      previewMode: 'پێشبینین',
      mobileCaption: 'پێشبینینی ڕاستەوخۆی پەڕە لەسەر مۆبایل',
      copy: 'کۆپی',
      copied: 'کۆپی کرا',
      tabs: {
        links: 'لینکەکان',
        profile: 'پرۆفایل و هەژمار',
        design: 'ڕووکار و ڕەنگ',
        pages: 'پەڕەکانم',
      },
    },
    auth: {
      signInTitle: 'چوونەژوورەوە بۆ Central Link',
      signUpTitle: 'دروستکردنی هەژماری نوێ',
      resetTitle: 'گەڕاندنەوەی وشەی نهێنی',
      signInSubtitle: 'بچۆ ناو هەژمارەکەت بۆ بەڕێوەبردنی پەڕەکان، لینکەکان و ئاسایشی هەژمار.',
      signUpSubtitle: 'هەژمارێک بکەرەوە تا ناونیشانی تایبەتی خۆت تۆمار بکەیت و لە هەموو ئامێرێکەوە کاری لەسەر بکەیت.',
      resetSubtitle: 'ئیمەیڵەکەت بنووسە بۆ ناردنی لینکی گۆڕینی وشەی نهێنی.',
      tabSignIn: 'چوونەژوورەوە',
      tabSignUp: 'تۆمارکردن',
      tabReset: 'بیرچوونەوەی پاسۆرد',
      continueWithGoogle: 'چوونەژوورەوە بە گووگڵ',
      orWithEmail: 'یان لە ڕێگەی ئیمەیڵ و وشەی نهێنییەوە',
      fullName: 'ناوی تەواو',
      fullNamePlaceholder: 'پ. ی. د. شێرکۆ عەبدوڵڵا',
      email: 'ئیمەیڵ',
      emailPlaceholder: 'you@institution.edu',
      password: 'وشەی نهێنی (پاسۆرد)',
      passwordPlaceholder: 'لانی کەم ٦ پیت یان ژمارە',
      confirmPassword: 'دووبارەکردنەوەی وشەی نهێنی',
      submitSignIn: 'چوونەژوورەوە',
      submitSignUp: 'دروستکردنی هەژمار',
      submitReset: 'ناردنی لینکی گۆڕینی پاسۆرد',
      forgotPassword: 'وشەی نهێنیت لەبیرچووە؟',
      processing: 'چاوەڕێ بە...',
      resetSent: 'لینکی گۆڕینی وشەی نهێنی نێردرا بۆ ئیمەیڵەکەت.',
      verifySentNotice: 'هەژمارەکەت دروست کرا! لینکی پشتڕاستکردنەوە نێردرا بۆ ئیمەیڵەکەت.',
      passwordMismatch: 'وشە نهێنییەکان وەک یەک نین.',
      passwordTooShort: 'وشەی نهێنی دەبێت لانی کەم ٦ پیت بێت.',
      providerDisabledHint: 'چوونەژوورەوە بە ئیمەیڵ و پاسۆرد هێشتا لە Firebase Console چالاک نەکراوە (Authentication → Sign-in method).',
      unauthorizedDomainHint: (host) => `دۆمەینی (${host}) لە Firebase Console → Authentication → Settings → Authorized domains زیاد نەکراوە.`,
      invalidCredential: 'ئیمەیڵ یان وشەی نهێنی هەڵەیە، تکایە دڵنیابەرەوە.',
      emailInUse: 'پێشتر هەژمارێک بەم ئیمەیڵە تۆمار کراوە. تکایە بچۆ ژوورەوە.',
      genericError: 'چوونەژوورەوە سەرکەوتوو نەبوو، دووبارە هەوڵبدەرەوە.',
      close: 'داخستن',
    },
    account: {
      sectionTitle: 'هەژمار و ئاسایشی پاسۆرد',
      sectionSubtitle: 'شێوازەکانی چوونەژوورەوە، ناوی هەژمار، پشتڕاستکردنەوەی ئیمەیڵ و گۆڕینی وشەی نهێنی.',
      notSignedInTitle: 'بچۆ ژوورەوە بۆ کۆنترۆڵی تەواوی هەژمار و پاسۆرد',
      notSignedInDesc: 'بە گووگڵ یان ئیمەیڵ و پاسۆرد بچۆ ژوورەوە بۆ تۆمارکردنی @handle و گۆڕینی وشەی نهێنی هەژمارەکەت.',
      openSignIn: 'چوونەژوورەوە یان تۆمارکردن',
      connectedMethods: 'شێوازە پەیوەستکراوەکان',
      googleProvider: 'گووگڵ',
      passwordProvider: 'ئیمەیڵ و پاسۆرد',
      emailVerified: 'ئیمەیڵ پشتڕاستکراوەتەوە',
      emailUnverified: 'ئیمەیڵ هێشتا پشتڕاست نەکراوەتەوە',
      resendVerification: 'دووبارە ناردنی لینکی پشتڕاستکردنەوە',
      refreshStatus: 'نوێکردنەوەی دۆخ',
      verificationResent: 'لینکی پشتڕاستکردنەوە نێردرا. ئیمەیڵەکەت بکەرەوە و کلیکی لەسەر بکە.',
      accountNameLabel: 'ناوی هەژمار',
      updateAccountName: 'نوێکردنەوەی ناو',
      accountNameUpdated: 'ناوی هەژمارەکەت نوێ کرایەوە.',
      passwordSectionTitle: 'گۆڕینی وشەی نهێنی (پاسۆرد)',
      setPasswordTitle: 'دانانی وشەی نهێنی بۆ هەژمار',
      passwordSectionDesc: 'سەرەتا وشەی نهێنی ئێستات بنووسە و پاشان وشەی نهێنی نوێ هەڵبژێرە.',
      setPasswordDesc: 'تۆ بە گووگڵ چوویتەتە ژوورەوە. دەتوانیت پاسۆردێک دابنێیت تا بە ئیمەیڵ و پاسۆردیش بچیتە ژوورەوە.',
      currentPassword: 'وشەی نهێنی ئێستا',
      newPassword: 'وشەی نهێنی نوێ',
      confirmNewPassword: 'دووبارەکردنەوەی وشەی نهێنی نوێ',
      changePasswordBtn: 'گۆڕینی پاسۆرد',
      setPasswordBtn: 'دانانی پاسۆرد',
      sendResetEmailBtn: 'ناردنی ئیمەیڵی گۆڕینی پاسۆرد',
      passwordUpdated: 'وشەی نهێنی هەژمارەکەت بە سەرکەوتوویی گۆڕدرا.',
      passwordLinked: 'وشەی نهێنی بە سەرکەوتوویی بۆ هەژمارەکەت زیاد کرا.',
      reauthFailed: 'وشەی نهێنی ئێستا هەڵەیە.',
      requiresRecentLogin: 'بۆ سەلامەتی هەژمارەکەت، تکایە جارێکی تر دەربچۆ و بچۆوە ژوورەوە پێش گۆڕینی پاسۆرد.',
      uploadPhotoBtn: 'دانانی وێنە',
      changePhotoBtn: 'گۆڕینی وێنە',
      removePhotoBtn: 'لابردن',
      photoUpdatedToast: 'وێنەی هەژمارەکەت بە سەرکەوتوویی دانرا.',
      photoRemovedToast: 'وێنەی هەژمارەکەت لابرا.',
      photoHint: 'JPG یان PNG · بە پارێزراوی لەسەر هەژمارەکەت پاشەکەوت دەبێت',
      verifyEmailForPhoto: 'تکایە سەرەتا ئیمەیڵەکەت پشتڕاست بکەرەوە بۆ دانانی وێنە لەسەر هەژمار.',
      planCardKicker: 'پاکێج و پلانی ئێستای هەژمار',
      upgradePlanBtn: 'بەرزکردنەوەی پلان',
      managePlanBtn: 'بینینی پاکێجەکان',
      pagesUsedLabel: 'پەڕە بڵاوکراوەکان',
      billingCycleLabel: 'ماوەی پلان',
      orderRefLabel: 'کۆدی داواکاری',
      includedPerksLabel: 'تایبەتمەندییەکانی پلانەکەت',
      pendingOrderNotice: (planName, code) => `داواکاری پاکێجی ${planName} (${code}) لە چاوەڕوانی پشتڕاستکردنەوەدایە.`,
    },
    profile: {
      sectionTitle: 'زانیاری پەڕەی گشتی (پرۆفایل)',
      sectionSubtitle: 'ناو، پیشە، ناونیشانی لینک و کورتەیەک دەربارەی خۆت یان دامەزراوەکەت ڕێکبخە.',
      avatarLabel: 'وێنەی پرۆفایل یان لۆگۆ',
      uploadImage: 'بارکردنی وێنە',
      displayName: 'ناوی تەواو یان ناوی کار',
      displayNamePlaceholder: 'بۆ نموونە: پ. ی. د. شێرکۆ عەبدوڵڵا',
      handleLabel: 'ناونیشانی لینک (@handle)',
      handleRegistered: 'تۆمارکراوە',
      handleChecking: 'پشکنین...',
      handleAvailable: 'بەردەستە',
      handleTaken: 'پێشتر گیراوە',
      handleInvalid: 'لانی کەم ٣ پیت (a-z, 0-9, -)',
      roleLabel: 'پیشە یان ناونیشانی ئەکادیمی و کار',
      rolePlaceholder: 'مامۆستای زانکۆ، ڕۆژنامەنووس، خاوەن کار...',
      locationLabel: 'شار یان دامەزراوە',
      locationPlaceholder: 'هەولێر، سلێمانی، دهۆک...',
      categoryLabel: 'بواری کارکردن',
      bioLabel: 'کورتەیەک دەربارەت (Bio)',
      bioPlaceholder: 'بە کورتی باسی کارەکانت یان توێژینەوەکانت بکە...',
      visibilityPublic: 'بڵاوکراوەی گشتی (بۆ هەمووان کراوەیە)',
      visibilityDraft: 'ڕەشنووس (تەنها خۆت دەیبینیت)',
      showVCard: 'دوگمەی پاشەکەوتی ژمارە (vCard)',
      coverTitle: 'وێنەی کەڤەر (بانەری سەرەوە)',
      coverSubtitle: 'دیمەنێکی فۆتۆگرافی لە سەرەوەی پەڕەکە پیشان بدە.',
      uploadCover: 'بارکردنی کەڤەر',
      quickContactTitle: 'پەیوەندیی ڕاستەوخۆ',
      quickContactSubtitle: 'تەنها ئەو خانانە پڕ بکەرەوە کە دەتەوێت لە ژێر ناوەکەتدا دەربکەون.',
      phone: 'ژمارەی تەلەفۆن',
      whatsapp: 'ژمارەی واتسئاپ',
      email: 'ئیمەیڵی فەرمی',
      mapsUrl: 'لینکی نەخشەی گووگڵ',
    },
    blocks: {
      title: 'لینک و ناوەڕۆکی پەڕە',
      subtitle: 'بە سادەیی لینک، کارتی ڕاپۆرت یان کاتی کارکردن زیاد بکە و ڕیزبەندییان بگۆڕە.',
      addLink: 'لینکی نوێ',
      addFeatured: 'کارتی تایبەت',
      addHours: 'کاتی کارکردن',
      addHeading: 'سەردێڕی بەش',
      emptyTitle: 'هیچ لینکێک لەم پەڕەیەدا نییە',
      emptySubtitle: 'بە دوگمەی سەرەوە یەکەم لینکی خۆت زیاد بکە.',
      addFirstLink: 'زیادکردنی یەکەم لینک',
      hiddenLabel: 'شاردراوەتەوە',
      sectionTitleField: 'ناونیشانی بەش',
      mainTitleField: 'ناونیشانی سەرەکی',
      platformField: 'سەکۆ / ئایکۆن',
      urlField: 'بەستەر (URL)',
      subtitleField: 'وەسفی کورت (ئارەزوومەندانە)',
      subtitlePlaceholder: 'کورتەیەکی ڕوون لە ژێر ناونیشانەکە...',
      kickerField: 'تێبینی سەرەوە (بۆ نموونە: توێژینەوە · ٢٠٢٦)',
      cardImageField: 'وێنەی کارت',
      changeImage: 'گۆڕینی وێنە',
      presetImage: 'وێنەی ئامادە',
      hoursField: 'کاتی کارکردن',
      branchField: 'ناوچە یان لق',
      highlightToggle: 'لینکی سەرەکی و جیاواز',
      duplicate: 'لەبەرگرتنەوە',
      delete: 'سڕینەوە',
      untitled: 'بێ ناونیشان',
      defaultNewLink: 'لینکێکی نوێ',
      defaultNewHeading: 'بەشی نوێ',
    },
    design: {
      title: 'ڕووکار و ڕەنگەکانی پەڕە',
      subtitle: 'ڕووکارێکی ئارام و پڕۆفیشناڵ هەڵبژێرە کە لەگەڵ کەسایەتی ئەکادیمی یان کارەکەت بگونجێت.',
      buttonStyleTitle: 'شێوازی دوگمەی لینکەکان',
      cornersLabel: 'شێوەی گۆشەکان',
      fillLabel: 'پڕی و چوارچێوە',
    },
    pages: {
      title: (n) => `پەڕەکانم (${n})`,
      signedInDesc: 'پەڕە بڵاوکراوەکانت لە هەژمارەکەتدا پارێزراون و لە هەموو ئامێرێکەوە دەستت پێیان دەگات.',
      guestDesc: 'دەتوانیت چەندین پەڕە ئامادە بکەیت و بە چوونەژوورەوە بڵاویان بکەیتەوە.',
      newPage: 'پەڕەیەکی نوێ',
      active: 'چالاک',
      cloudPublic: 'بڵاوکراوەی گشتی',
      cloudDraft: 'ڕەشنووس',
      localOnly: 'ڕەشنووسی ناوخۆیی',
      blocksCount: (n) => `${n} بلۆک`,
    },
    about: {
      kicker: 'Central Link · cLink',
      title: 'یەک ناوەندی سادە و پرۆفیشناڵ بۆ ناسنامەی دیجیتاڵیت',
      subtitle:
        'سێنتڕاڵ لینک پەڕەی لینکە گشتییەکان، کارتی بازرگانی دیجیتاڵی (vCard)، مینیوی ئەلیکترۆنی و ستۆدیۆی QR لە یەک پلاتفۆرمی خێرا و سێ زمانەدا کۆدەکاتەوە.',
      visitCreatorBtn: 'سەردانی krdgroup.dev بکە',
      startBuildingBtn: 'کردنەوەی دروستکەر',
      creatorKicker: 'گروپی دروستکەر و گەشەپێدەر',
      creatorTitle: 'KRD Group',
      creatorBody:
        'پلاتفۆرمی Central Link لەلایەن گروپی KRD Group ـەوە دیزاین و گەشەپێدراوە — تیمێکی ئەندازیاریی نەرمەکاڵا و بەرهەمی دیجیتاڵی کە گرنگی بە دروستکردنی پلاتفۆرمی وێبی خێرا، متمانەپێکراو و مۆدێرن دەدات بۆ میدیاکاران، ئەکادیمیستەکان و خاوەن کارەکان.',
      creatorLabel: 'گروپی دروستکەر',
      websiteLabel: 'وێبسایتی فەرمی',
      platformLabel: 'پلاتفۆرم',
      languagesLabel: 'زمانەکان',
      languagesValue: 'English · کوردی · العربية',
      pillarsTitle: 'تایبەتمەندییە سەرەکییەکانی Central Link',
      pillar1Title: '٠١. پەڕەی گشتی و کارتی پەیوەندی vCard',
      pillar1Desc:
        'هەموو تۆڕە کۆمەڵایەتییەکان، پەیوەندی ڕاستەوخۆ و کارتی vCard لەژێر یەک ناونیشانی @handle ـی تایبەتدا بڵاوبکەرەوە.',
      pillar2Title: '٠٢. مینیوی دیجیتاڵی و ستۆدیۆی QR',
      pillar2Desc:
        'مینیوی ڕێکخراو بۆ کافێ، چێشتخانە و کارەکان دروست بکە لەگەڵ کۆدی QR ـی کوالێتی بەرز بۆ چاپکردن.',
      pillar3Title: '٠٣. سیستەمی هەوری سێ زمانە',
      pillar3Desc:
        'پشتگیری تەواوی کوردی، ئینگلیزی و عەرەبی لەگەڵ پێشبینینی ڕاستەوخۆ، بڵاوکردنەوەی هەوری و ئاماری سەردانەکان.',
    },
    directory: {
      kicker: 'تۆماری گشتیی پەڕەکان',
      title: 'پەڕە بڵاوکراوەکانی Central Link',
      subtitle: 'تۆماری فەرمی ئەو مامۆستا، توێژەر، میدیاکار و خاوەن کارانەی پەڕەکانیان بە گشتی بڵاوکردووەتەوە.',
      publishYours: 'پەڕەی خۆت بڵاوبکەرەوە',
      searchPlaceholder: 'گەڕان بەدوای ناو، پیشە، شار یان @handle...',
      all: 'هەمووی',
      errorLoad: 'نەتوانرا لیستی پەڕە گشتییەکان بهێنرێت.',
      emptyFirstTitle: 'یەکەم کەس بە کە پەڕەکەت بڵاودەکەیتەوە',
      emptySearchTitle: 'هیچ پەڕەیەک بەم گەڕانە نەدۆزرایەوە',
      emptyFirstDesc: 'بچۆ ژوورەوە، ناونیشانی @handle ی خۆت دیاری بکە و بڵاوی بکەرەوە.',
      emptySearchDesc: 'وشەیەکی تر تاقی بکەرەوە یان فلتەرەکە بگۆڕە بۆ هەمووی.',
      createFirstBtn: 'دروستکردنی یەکەم پەڕە',
      linksCount: (n) => `${n} لینک`,
    },
    share: {
      kicker: 'بڵاوکردنەوە و ناسنامەی دیجیتاڵی',
      title: 'لینکی گشتی، کۆدی QR و کارتی پەیوەندی',
      subtitle: 'پەڕەکەت بە فەرمی بڵاوبکەرەوە تا لە ڕێگەی لینکە کورتەکە و کۆدی QRی ئامادە بۆ چاپەوە بەردەست بێت.',
      draftNoticeTitle: 'ئەم پەڕەیە هێشتا بە شێوەی گشتی تۆمار نەکراوە',
      draftNoticeSignedIn: (handle) => `کلیک لە بڵاوکردنەوە بکە تا @${handle} بە ناوی تۆوە تۆمار بکرێت و ببێتە لینکی هەمیشەیی.`,
      draftNoticeGuest: 'بە گووگڵ یان ئیمەیڵ بچۆ ژوورەوە بۆ تۆمارکردنی ناونیشانی خۆت و چالاککردنی لینکەکەت.',
      publishBtn: 'تۆمارکردن و بڵاوکردنەوەی لینک',
      signInAndPublishBtn: 'چوونەژوورەوە و بڵاوکردنەوە',
      permanentLinkTitle: 'لینکی هەمیشەیی و کورت',
      previewLinkTitle: 'لینکی پێشبینینی کاتی',
      permanentLinkDesc: 'هەر کاتێک گۆڕانکاری پاشەکەوت بکەیت، هەمان ئەم لینکە ڕاستەوخۆ نوێ دەبێتەوە.',
      previewLinkDesc: (handle) => `پاش بڵاوکردنەوە، ئەم لینکە کورت دەبێتەوە بۆ ?u=${handle}`,
      copyLink: 'کۆپیکردنی لینک',
      openStandalone: 'کردنەوەی پەڕەکە بە شێوەی سەربەخۆ',
      handlePrefix: 'ناونیشان',
      vcardSectionTitle: 'کارتی ژمارەی مۆبایل (vCard) و پاشەکەوت',
      vcardSectionDesc: 'فایلی vCard بدە بە خوێندکاران، کڕیاران و هاوکارانت بۆ پاشەکەوتکردنی ژمارە و ئیمەیڵت.',
      downloadVcard: 'داگرتنی فایلی vCard (.vcf)',
      vcardHint: 'گونجاو بۆ iPhone و Android',
      exportJson: 'پاشەکەوتی نوسخەی یەدەگ (JSON)',
      exportJsonHint: 'بۆ هەڵگرتن یان گواستنەوەی پەڕەکەت',
      haveBackup: 'فایلی پاشەکەوتکراوی پێشووت هەیە؟',
      importJson: 'گەڕاندنەوەی فایل (Import)',
      importErrorInvalid: 'فایلەکە دروست نییە یان فۆرماتی Central Link نییە.',
      importErrorRead: 'نەتوانرا فایلەکە بخوێندرێتەوە.',
      importSuccess: 'پەڕەکە بە سەرکەوتوویی گەڕێندرایەوە.',
      qrTitle: 'کۆدی QRی ئامادە بۆ چاپ و شاشە',
      qrSubtitle: 'ڕەنگەکە هەڵبژێرە و کارتی QR بە کوالێتی بەرز دابگرە بۆ کارتی بزنس یان پەخش.',
      qrColorLabel: 'ڕەنگی کۆدی QR',
      downloadQrPng: 'داگرتنی کارتی QR بە کوالێتی بەرز (PNG)',
      qrScanHint: 'کامیرای مۆبایلەکەت بگرە سەر کۆدەکە',
    },
    analytics: {
      kicker: 'تۆماری پێوانە و چالاکی',
      title: 'ئامارەکانی کلیک و بینینی پەڕە',
      subtitle: 'هەر کلیکێک کە لە پێشبینین یان لە پەڕەی گشتیدا لەسەر لینکەکانت دەکرێت، لێرە تۆمار دەکرێت.',
      resetBtn: 'سفرکردنەوەی ئامارەکان',
      viewsLabel: 'کۆی بینینەکانی پەڕە',
      viewsSub: 'کردنەوەی پەڕەی سەربەخۆ',
      clicksLabel: 'کۆی کلیکە تۆمارکراوەکان',
      clicksSub: (n) => `لەسەر ${n} لینکی چالاک`,
      ctrLabel: 'ڕێژەی کلیک (CTR)',
      ctrSub: 'بەراورد بە کۆی بینینەکان',
      tableTitle: 'کارایی لینکەکان بە جیا',
      linksCount: (n) => `${n} لینک`,
      emptyTable: 'هیچ لینکێک بۆ پێوانەکردن بوونی نییە.',
      colLink: 'ناونیشانی لینک',
      colPlatform: 'سەکۆ',
      colShare: 'ڕێژە',
      colClicks: 'ژمارەی کلیک',
      recentTitle: 'دوایین چالاکییەکان',
      emptyRecent: 'هێشتا هیچ کلیکێک تۆمار نەکراوە.',
    },
    publicPage: {
      share: 'هاوبەشکردن',
      copied: 'کۆپی کرا',
      call: 'پەیوەندی',
      whatsapp: 'واتسئاپ',
      email: 'ئیمەیڵ',
      location: 'ناونیشان',
      saveContact: 'پاشەکەوتی ژمارە',
      noLinksYet: 'هێشتا هیچ لینکێک زیاد نەکراوە',
      poweredBy: 'دروستکراوە بە Central Link (cLink)',
      createOwnCta: 'پەڕەی لینکی تایبەت بە خۆت بە خۆڕایی دروست بکە لە Central Link',
      handleAvailableTitle: 'ئەم ناونیشانە هێشتا بەردەستە',
      handleAvailableDesc: (handle) => `هیچ پەڕەیەک بە ناونیشانی @${handle} تۆمار نەکراوە. هەر ئێستا پەڕەکەت بەم ناوە دروست بکە.`,
      claimHandleBtn: (handle) => `تۆمارکردنی @${handle}`,
      goHomeBtn: 'چوون بۆ پەڕەی سەرەکی',
    },
    categories: {
      media: 'میدیاکار و ڕۆژنامەنووس',
      business: 'خاوەن کار و بڕاند',
      agency: 'ئەجێنسی و ستۆدیۆ',
      creator: 'ئەکادیمی و ناوەڕۆک',
    },
    platforms: {
      website: 'وێبسایت',
      instagram: 'ئینستاگرام',
      facebook: 'فەیسبووک',
      youtube: 'یوتیوب',
      tiktok: 'تیکتۆک',
      x: 'ئێکس (X)',
      telegram: 'تێلێگرام',
      whatsapp: 'واتسئاپ',
      snapchat: 'سناپچات',
      linkedin: 'لینکدئین',
      podcast: 'پۆدکاست',
      maps: 'نەخشەی گووگڵ',
      menu: 'مینۆ / PDF',
      press: 'توێژینەوە و میدیا',
      phone: 'تەلەفۆن',
      email: 'ئیمەیڵ',
    },
    blockTypes: {
      link: 'لینک',
      featured: 'کارتی تایبەت',
      business_info: 'کاتی کار و ناونیشان',
      heading: 'سەردێڕی بەش',
    },
    radii: {
      sharp: 'گۆشەی کلاسیک',
      soft: 'نەرم و مۆدێرن',
      pill: 'خڕ (بازنەیی)',
    },
    variants: {
      filled: 'پڕکراوە (بەهێز)',
      outline: 'چوارچێوەدار',
      subtle: 'سادە و نەرم',
    },
    themes: {
      'academic-ivory': { name: 'کاغەزی ئەکادیمی', subtitle: 'شێوازی ئەکادیمی و زانکۆیی' },
      'editorial-light': { name: 'سپیی کلاسیک', subtitle: 'پاک و ڕەسمی بۆ کار و میدیا' },
      'broadcast-dark': { name: 'ستۆدیۆی تاریک', subtitle: 'بۆ پێشکەشکاران و ڤیدیۆ' },
      'executive-emerald': { name: 'زەمەردی بازرگانی', subtitle: 'شکۆ و متمانە بۆ کۆمپانیاکان' },
      'studio-sand': { name: 'بەردی گەرم', subtitle: 'گونجاو بۆ کافێ و بڕاندەکان' },
      'newsroom-navy': { name: 'شینی هەواڵ', subtitle: 'دیزاینی ژووری هەواڵ و ڕۆژنامەگەری' },
      'minimal-ink': { name: 'ڕەشی مینیمال', subtitle: 'سادە و پڕۆفیشناڵ بۆ ئەجێنسی' },
    },
    toasts: {
      welcome: (name) => `بەخێربێیت ${name}!`,
      signedOut: 'لە هەژمارەکەت دەرچوویت.',
      handleInvalid: 'ناونیشانی لینک دەبێت لانی کەم ٣ پیتی ئینگلیزی یان ژمارە بێت.',
      handleTaken: (handle) => `ناونیشانی @${handle} پێشتر گیراوە — ناوێکی تر هەڵبژێرە.`,
      publishedLive: (handle) => `پەڕەکەت بە سەرکەوتوویی بڵاوکرایەوە لە ?u=${handle}`,
      changesSaved: 'هەموو گۆڕانکارییەکان لەسەر پەڕە گشتییەکەت نوێ کرانەوە!',
      verifyEmailBeforePublish: 'تکایە سەرەتا ئیمەیڵەکەت پشتڕاست بکەرەوە (بچۆ بەشی پرۆفایل و هەژمار).',
      quotaExceeded: 'ڕێژەی ڕۆژانەی داتابەیس تەواو بووە، سبەینێ نوێ دەبێتەوە.',
      saveFailed: 'نەتوانرا پەڕەکە پاشەکەوت بکرێت.',
      templateApplied: (title) => `قاڵبی «${title}» چالاک کرا.`,
      blankPageCreated: 'پەڕەیەکی نوێ دروست کرا.',
      pageDuplicated: 'لەبەرگرتنەوەی پەڕە سەرکەوتوو بوو.',
      cloudDeleted: (handle) => `پەڕەی @${handle} لە داتابەیس سڕایەوە.`,
      deleteFailed: 'نەتوانرا پەڕەکە بسڕدرێتەوە.',
      draftDeleted: 'ڕەشنووسەکە سڕایەوە.',
      activeSwitched: 'پەڕەی چالاک گۆڕدرا.',
      clickRecorded: (title) => `کلیک لەسەر «${title}» تۆمار کرا.`,
      analyticsReset: 'ئامارەکانی ئەم پەڕەیە سفر کرانەوە.',
      cloudLoadError: 'نەتوانرا پەڕەکانت لە هەورەوە بخوێندرێتەوە.',
    },
    pwa: {
      installApp: 'دابەزاندنی ئەپی cLink',
      installOnIOS: 'دابەزاندن لە ئایفۆن',
      iosGuideTitle: 'دابەزاندنی Central Link (cLink)',
      iosStep1: '١. کرتە لە دوگمەی Share بکە لە خوارەوەی Safari.',
      iosStep2: '٢. بڕۆ خوارەوە و کرتە لە "Add to Home Screen" بکە.',
      manualHint: 'لە مینیوی وێبگەڕەکەت هەڵبژێرە "Install app" یان "Add to Home Screen".',
      close: 'داخستن',
      offlineMode: 'بێ ئینتەرنێت — داتای پاشەکەوتکراوی cLink پیشان دەدرێت.',
    },
    quickBuilder: {
      mediaTitle: 'دروستکەری لینکی میدیاکاران',
      mediaSubtitle: 'تۆڕی کۆمەڵایەتی یان کەناڵەکەت هەڵبژێرە، لینکەکە دابنێ و بە یەک کرتە زیادی بکە.',
      businessTitle: 'دروستکەری لینکی خاوەن کارەکان',
      businessSubtitle: 'واتسئاپ، پەیوەندی، ناونیشانی سەر نەخشە، وێبسایت و کاتەکانی کارکردن بە چەند چرکەیەک زیاد بکە.',
      quickAddHeading: 'زیادکردنی خێرای لینک',
      titlePlaceholder: 'ناوی دوگمە (بۆ نموونە: کەناڵی یوتیوبی فەرمی)',
      urlPlaceholder: 'لینکەکە لێرە دابنێ (https://...)',
      addNow: 'زیادکردن',
      oneClickPlatforms: 'هەڵبژاردنی پلاتفۆرم',
      loadStarterPack: 'زیادکردنی لینکی ئامادە',
      quickContactTitle: 'پەیوەندی ڕاستەوخۆ (سەرەوەی پەڕە)',
      whatsappPlaceholder: 'ژمارەی واتسئاپ (+964...)',
      phonePlaceholder: 'ژمارەی مۆبایل (+964...)',
      mapPlaceholder: 'لینکی Google Maps',
      extraBlocksLabel: 'کارتی تایبەت',
    },
    menuBuilder: {
      title: 'بەشی دروستکردنی مینیوی دیجیتاڵی',
      subtitle: 'مینیوی خواردنگە، کافێ و شیرینی بە هاوپۆل، نرخ، وێنە و لینکی داواکردن دروست بکە.',
      addFormTitle: 'زیادکردنی بەرهەمی نوێ بۆ مینیو',
      itemName: 'ناوی خواردن یان خواردنەوە',
      itemNamePlaceholder: 'بۆ نموونە: ئیسپریسۆ لاتێی کارامێڵ',
      price: 'نرخ',
      pricePlaceholder: 'بۆ نموونە: 5,500',
      category: 'بەش / هاوپۆل',
      categoryPlaceholder: 'بۆ نموونە: قاوەی گەرم',
      description: 'پێکهاتە یان تێبینی (دڵخواز)',
      descriptionPlaceholder: 'ئیسپریسۆی دوو شۆت، شیری گەرم و کارامێڵ',
      orderUrl: 'لینکی داواکردن یان واتسئاپ (دڵخواز)',
      orderUrlPlaceholder: 'https://wa.me/964750...',
      photo: 'وێنەی بەرهەم (دڵخواز)',
      uploadPhoto: 'هەڵبژاردنی وێنە',
      removePhoto: 'لابردن',
      addItem: 'زیادکردن بۆ مینیو',
      loadSampleMenu: 'مینیوی ئامادەی کافێ زیاد بکە',
      allCategories: 'هەموو بەشەکان',
      popularLabel: 'پەسەندکراو',
      emptyTitle: 'مینیوەکەت هێشتا بەتاڵە',
      emptySubtitle: 'یەکەم خواردن یان خواردنەوەکەت لە سەرەوە زیاد بکە، یان بە یەک کرتە نموونەی کافێ بهێنە.',
      itemsCount: (n) => `${n} بەرهەم لە مینیودا`,
      defaultCategories: ['قاوەی گەرم', 'خواردنەوەی سارد', 'خواردنی سەرەکی', 'شیرینی', 'ئۆفەرەکان'],
    },
    pricing: {
      kicker: 'پاکێجەکانی Central Link',
      title: 'پاکێج و نرخەکان',
      subtitle: 'بە خۆڕایی دەست پێبکە و هەرکات بتەوێت هەژمارەکەت بەرز بکەرەوە بۆ پەڕەی زیاتر و مینیوی تەواو.',
      monthly: 'مانگانە',
      yearly: 'ساڵانە',
      saveBadge: '٢٠٪ داشکاندن',
      perMonth: '/ مانگێک',
      billedYearly: 'بە شێوەی ساڵانە',
      freeForever: 'بە خۆڕایی بۆ هەمیشە',
      recommended: 'باشترین هەڵبژاردە',
      activePlanLabel: 'پاکێجی چالاک',
      choosePlan: 'هەڵبژاردنی پاکێج',
      currentPlanBtn: 'پاکێجی ئێستات',
      modalTitle: 'چالاککردنی پاکێج',
      modalSubtitle: 'شێوازی پارەدانی گونجاو هەڵبژێرە بۆ چالاککردنی پاکێجی Central Link (cLink).',
      paymentMethodLabel: 'شێوازی پارەدان',
      contactPhoneLabel: 'ژمارەی واتسئاپ یان پەیوەندی',
      contactPhonePlaceholder: '+964 750 000 0000',
      noteLabel: 'تێبینی یان ناوی @handle (دڵخواز)',
      notePlaceholder: 'ناوی براند یان ناونیشانەکەت',
      confirmPlanBtn: 'بەردەوامبوون بۆ پارەدان',
      cancelBtn: 'پاشگەزبوونەوە',
      activatedToast: (name) => `گۆڕدرا بۆ پاکێجی ${name}.`,
      step1Title: '١. هەڵبژاردنی شێوازی پارەدان',
      step2Title: '٢. ئەنجامدانی پارەدان و پشتڕاستکردنەوە',
      continueToPayBtn: 'چوونە قۆناغی پارەدان',
      backBtn: 'گەڕانەوە',
      orderCodeLabel: 'کۆدی داواکاری',
      transferToLabel: 'ژمارەی هەژمار بۆ ناردن',
      transferAmountLabel: 'بڕی پێویست',
      transferInstructions: 'تکایە بڕی پارەکە لە ڕێگەی ئەپەکەت بنێرە و کۆدی داواکاری لە تێبینی بنووسە، پاشان ژمارەی وەسڵ (Transaction ID) بنووسە یان وێنەی وەسڵەکە باربکە.',
      transactionRefLabel: 'ژمارەی وەسڵی حەواڵە (Transaction ID)',
      transactionRefPlaceholder: 'بۆ نموونە: TXN-94820144',
      uploadReceiptLabel: 'بارکردنی وێنەی وەسڵ (دڵخواز)',
      receiptAttached: 'وێنەی وەسڵ بارکرا',
      submitReceiptBtn: 'ناردنی وەسڵ بۆ پشتڕاستکردنەوە',
      cardHolderLabel: 'ناوی خاوەن کارت',
      cardNumberLabel: 'ژمارەی کارت',
      cardExpiryLabel: 'بەسەرچوون (MM/YY)',
      cardCvcLabel: 'CVC',
      cardGatewayNotice: 'پارەدانی ڕاستەوخۆ بە کارتی بانکی پێویستی بە بەستنەوەی دەروازەی بانکی (Stripe / PayTabs) هەیە لە سێرڤەر. بۆ پارەدانی خێرا ئێستا دەتوانیت FIB یان FastPay یان ZainCash بەکاربهێنیت.',
      pendingStatusTitle: 'پارەدانەکەت لە چاوەڕوانی پشتڕاستکردنەوەدایە',
      pendingStatusDesc: (planName, code) => `داواکاری پاکێجی ${planName} (کۆد: ${code}) وەرگیرا. دوای پشتڕاستکردنەوەی حەواڵەکەت پاکێجەکە چالاک دەکرێت.`,
      pendingBtnLabel: 'لە چاوەڕوانی پشتڕاستکردنەوەدایە',
      cancelOrderBtn: 'هەڵوەشاندنەوەی داواکاری',
      missingRefError: 'تکایە ژمارەی وەسڵی حەواڵەکە بنووسە یان وێنەی وەسڵەکە باربکە پێش ناردن.',
      paymentSubmittedToast: (code) => `وەسڵی پارەدان نێردرا (${code}). دوای پشکنین پاکێجەکەت چالاک دەکرێت.`,
      orderCancelledToast: 'داواکاری پارەدانەکە هەڵوەشێندرایەوە.',
      signInRequiredToPay: 'تکایە سەرەتا بچۆ ژوورەوە تا داواکاری پارەدانەکەت بە هەژمارەکەتەوە ببەسترێتەوە.',
      rejectedStatusTitle: 'داواکاری پێشووی پارەدان پەسەند نەکرا',
      rejectedStatusDesc: (planName, note) =>
        note
          ? `داواکاری پاکێجی ${planName} ڕەتکرایەوە: ${note}. دەتوانیت دووبارە بەڵگەی دروست بنێریت.`
          : `داواکاری پاکێجی ${planName} ڕەتکرایەوە. تکایە زانیاری حەواڵەکە بپشکنە و دووبارە بینێرە.`,
      submitFailedError: 'نەتوانرا داواکاری پارەدان بنێردرێت. دڵنیابە کە ئیمەیڵەکەت پشتڕاستکراوەتەوە.',
      includedPlanBtn: 'لەناو پاکێجەکەتدایە',
      verifyEmailToPayTitle: 'سەرەتا ئیمەیڵەکەت پشتڕاست بکەرەوە',
      verifyEmailToPayDesc: 'بۆ پاراستنی پاکێجەکەت، تکایە پێش ناردنی داواکاری پارەدان، ئیمەیڵەکەت لە بەشی هەژمار پشتڕاست بکەرەوە.',
      goToVerifyBtn: 'پشتڕاستکردنەوەی ئیمەیڵ لە هەژمار',
      copyAccountBtn: 'کۆپیکردنی ژمارە',
      copiedAccountToast: 'ژمارەی هەژمار کۆپی کرا.',
      orderHistoryTitle: 'تۆماری داواکاری پارەدانەکانت',
      proBadge: 'PRO',
      upgradeNowBtn: 'بەرزکردنەوەی پاکێج',
      upgradeForTheme: 'ئەم ڕووکارە تایبەتە بە پاکێجی پرۆ (Pro Studio) و کۆمپانیاکان.',
      upgradeForMorePages: (max) => `پاکێجی ئێستات ڕێگە بە بڵاوکردنەوەی تا ${max} پەڕە دەدات. بۆ پەڕەی زیاتر پاکێجەکەت بەرز بکەرەوە.`,
      upgradeForMenuLimit: (max) => `لە پاکێجی خۆڕاییدا دەتوانیت تا ${max} خواردن زیاد بکەیت. بۆ مینیوی بێسنوور پاکێجی پرۆ هەڵبژێرە.`,
      upgradeForJsonExport: 'باکئەپی JSON تایبەتە بە پاکێجی پرۆ (Pro Studio) و کۆمپانیاکان.',
      menuQuotaLabel: (used, max) => `${used} / ${max} خواردنی خۆڕایی`,
      plans: {
        starter: {
          name: 'سەرەتایی (خۆڕایی)',
          tagline: 'گونجاوە بۆ تاکە کەس و دروستکردنی یەکەم پەڕەی لینک.',
          features: [
            '١ پەڕەی فەرمی بە ناونیشانی @handle',
            'دروستکەری خێرای لینکی میدیا و کار',
            'کۆدی QR و پێشبینینی مۆبایل',
            'دوگمەی پاشەکەوتکردنی ژمارە (vCard)',
            'تا ٣ بڕگەی مینیوی دیجیتاڵی و ٣ ڕووکاری سەرەکی',
          ],
        },
        pro: {
          name: 'پرۆ (Pro Studio)',
          tagline: 'تایبەت بە میدیاکاران، کافێکان، کلینیک و خاوەن کارەکان.',
          features: [
            'تا ١٠ پەڕەی جیاواز و ناونیشانی @handle',
            'مینیوی دیجیتاڵی بێسنوور بە وێنە و نرخ',
            'کردنەوەی هەموو ڕووکارە تایبەتەکانی ئیسپریسۆ و تاریک',
            'کۆدی QRی ئامادە بۆ چاپ و باکئەپی JSON',
            'ئاماری وردی کلیک لەسەر هەر لینکێک',
            'داواکردنی نیشانەی پشتڕاستکراو و پشتگیری خێرا',
          ],
        },
        agency: {
          name: 'کۆمپانیا و ئەجێنسی',
          tagline: 'بۆ تۆڕە میدیاییەکان، کۆمپانیاکان و زنجیرە خواردنگەکان.',
          features: [
            'ژمارەی بێسنوور لە پەڕە و مینیوی دیجیتاڵی',
            'بەڕێوەبردنی چەند لقێکی کافێ و خواردنگە',
            'لابردنی ناوی خوارەوەی پەڕە (White-Label)',
            'پشتگیری تایبەتی تیمی KRD Group',
            'وەسڵی فەرمی و پارەدانی کۆمپانیاکان',
          ],
        },
      },
    },
    adminOrders: {
      kicker: 'پانێڵی ئەدمینی Central Link',
      title: 'وەرگرتنی پارەدان و پەسەندکردنی پاکێجەکان',
      subtitle: 'هەموو داواکارییەکانی FIB و FastPay و ZainCash لێرە دەبینیت؛ وەسڵەکان بپشکنە و بە یەک کلیک پاکێجەکە بۆ کڕیار کارا بکە.',
      adminAccountLabel: 'هەژماری ئەدمین',
      kpiPending: 'چاوەڕوانی پەسەندکردن',
      kpiApproved: 'پەسەندکراو و کارا',
      kpiTotal: 'کۆی داواکارییەکان',
      receivingAccountsTitle: 'ژمارە هەژمارەکانی وەرگرتنی پارە',
      receivingAccountsDesc: 'کڕیاران لە کاتی پارەداندا ڕاستەوخۆ ئەم ژمارانە دەبینن. هەرکات بتەوێت دەتوانیت دەستکاریان بکەیت و پاشەکەوتیان بکەیت.',
      editAccountsBtn: 'دەستکاریکردنی ژمارەکان',
      saveAccountsBtn: 'پاشەکەوتکردنی ژمارەکان',
      accountsSavedToast: 'ژمارە هەژمارەکانی وەرگرتنی پارە بە سەرکەوتوویی نوێکرانەوە.',
      fibNumberLabel: 'ژمارەی هەژماری FIB',
      fibNameLabel: 'ناوی هەژماری FIB',
      fastpayNumberLabel: 'ژمارەی FastPay',
      fastpayNameLabel: 'ناوی هەژماری FastPay',
      zaincashNumberLabel: 'ژمارەی ZainCash',
      zaincashNameLabel: 'ناوی هەژماری ZainCash',
      supportWhatsappLabel: 'ژمارەی واتسئاپی پشتگیری',
      revokeBtn: 'هەڵوەشاندنەوەی پاکێج',
      revokedToast: (code) => `داواکاری ${code} هەڵوەشێندرایەوە و بەکارهێنەر گەڕێندرایەوە سەر پاکێجی خۆڕایی.`,
      adminPlanSwitcherTitle: 'تاقیکردنەوەی پاکێجەکان (تایبەت بە ئەدمین)',
      adminPlanSwitcherDesc: 'وەکوو ئەدمین دەتوانیت پاکێجی هەژمارەکەی خۆت بگۆڕیت بۆ تاقیکردنەوەی هەموو تایبەتمەندییەکان.',
      adminSwitchedPlanToast: (planName) => `پاکێجی ئەدمین گۆڕدرا بۆ ${planName}.`,
      filterPending: 'چاوەڕوانکراو',
      filterApproved: 'پەسەندکراو',
      filterRejected: 'ڕەتکراوە / هەڵوەشاوە',
      filterAll: 'هەمووی',
      emptyTitle: 'هیچ داواکارییەکی پارەدان لەم بەشەدا نییە',
      emptyDesc: 'هەرکاتێک بەکارهێنەرێک داوای کڕینی پاکێج بکات و وەسڵ بنێرێت، ڕاستەوخۆ لێرە دەردەکەوێت.',
      customerCol: 'زانیاری کڕیار',
      proofCol: 'بەڵگەی حەواڵە',
      receiptCol: 'وێنەی وەسڵ',
      viewReceiptBtn: 'گەورەکردنی وەسڵ',
      noReceiptUploaded: 'وێنەی وەسڵ دانەنراوە',
      adminNotePlaceholder: 'تێبینی ئەدمین بۆ کڕیار (ئارەزوومەندانە)...',
      approveBtn: 'پەسەندکردن و کاراکردنی پلان',
      rejectBtn: 'ڕەتکردنەوە',
      statusPending: 'چاوەڕوانی پشکنین',
      statusApproved: 'پەسەندکراوە',
      statusRejected: 'ڕەتکراوەتەوە',
      statusCancelled: 'هەڵوەشاوەتەوە',
      approvedToast: (code, planName) => `داواکاری ${code} پەسەند کرا و پاکێجی ${planName} بۆ کڕیار کارا کرا.`,
      rejectedToast: (code) => `داواکاری ${code} ڕەتکرایەوە.`,
      actionError: 'کردارەکە سەرکەوتوو نەبوو. دڵنیابە بە هەژماری ئەدمین چوویتەتە ژوورەوە.',
    },
  },

  ar: {
    brand: 'Central Link',
    brandShort: 'cLink',
    footerTagline: 'Central Link (cLink) — منصة عامة لإنشاء صفحات الروابط والبطاقات الرقمية ورموز QR',
    nav: {
      builder: 'الاستوديو',
      createGroup: 'صنّاع الروابط والمنيو',
      pageGroup: 'إعداد الصفحة',
      manageGroup: 'النشر والباقات',
      media: 'الإعلاميون والمحتوى',
      business: 'أصحاب الأعمال',
      menu: 'صانع المنيو الرقمي',
      links: 'الروابط',
      profile: 'الملف الشخصي',
      design: 'المظهر والألوان',
      pages: 'صفحاتي',
      pricing: 'الباقات والأسعار',
      adminOrders: 'طلبات الدفع (الأدمن)',
      account: 'الحساب وكلمة المرور',
      about: 'حول المنصة',
      directory: 'الدليل العام',
      share: 'النشر و QR',
      analytics: 'الإحصاءات',
      viewPage: 'معاينة الصفحة',
      backToStudio: 'العودة للاستوديو',
    },
    toolbar: {
      guestTitle: 'أنشئ صفحتك الأكاديمية أو الإعلامية أو التجارية مجاناً',
      guestSubtitle: 'سجّل الدخول عبر جوجل أو البريد الإلكتروني لحجز معرفك الدائم @handle ونشر صفحتك للجميع.',
      signIn: 'تسجيل الدخول / إنشاء حساب',
      signOut: 'تسجيل الخروج',
      publishPage: 'نشر الصفحة للعامة',
      saveChanges: 'حفظ التغييرات',
      saving: 'جارٍ الحفظ...',
      saved: 'تم الحفظ',
      publishedPagesCount: (n) => `${n} صفحة منشورة`,
      accountSettings: 'الحساب',
    },
    studio: {
      title: 'استوديو إنشاء صفحة الروابط',
      activePage: 'الصفحة النشطة',
      published: 'منشورة للعامة',
      localDraft: 'مسودة محلية',
      editMode: 'التحرير',
      previewMode: 'المعاينة',
      mobileCaption: 'معاينة مباشرة لصفحتك على الهاتف',
      copy: 'نسخ',
      copied: 'تم النسخ',
      tabs: {
        links: 'الروابط',
        profile: 'الملف والحساب',
        design: 'التصميم',
        pages: 'صفحاتي',
      },
    },
    auth: {
      signInTitle: 'تسجيل الدخول إلى Central Link',
      signUpTitle: 'إنشاء حساب جديد',
      resetTitle: 'استعادة كلمة المرور',
      signInSubtitle: 'ادخل إلى حسابك لإدارة صفحاتك المنشورة وإعدادات الأمان.',
      signUpSubtitle: 'احجز معرفك الفريد وأدر روابطك بسهولة من أي جهاز.',
      resetSubtitle: 'أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.',
      tabSignIn: 'تسجيل الدخول',
      tabSignUp: 'إنشاء حساب',
      tabReset: 'نسيت كلمة المرور',
      continueWithGoogle: 'المتابعة باستخدام جوجل',
      orWithEmail: 'أو عبر البريد الإلكتروني وكلمة المرور',
      fullName: 'الاسم الكامل',
      fullNamePlaceholder: 'د. شيركو عبدالله',
      email: 'البريد الإلكتروني',
      emailPlaceholder: 'you@institution.edu',
      password: 'كلمة المرور',
      passwordPlaceholder: '6 أحرف على الأقل',
      confirmPassword: 'تأكيد كلمة المرور',
      submitSignIn: 'تسجيل الدخول',
      submitSignUp: 'إنشاء الحساب',
      submitReset: 'إرسال رابط إعادة التعيين',
      forgotPassword: 'هل نسيت كلمة المرور؟',
      processing: 'يرجى الانتظار...',
      resetSent: 'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.',
      verifySentNotice: 'تم إنشاء الحساب! أرسلنا رابط تفعيل إلى بريدك الإلكتروني.',
      passwordMismatch: 'كلمتا المرور غير متطابقتين.',
      passwordTooShort: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
      providerDisabledHint: 'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل بعد في Firebase Console (Authentication → Sign-in method).',
      unauthorizedDomainHint: (host) => `النطاق (${host}) غير مصرح به في Firebase Console → Authentication → Settings → Authorized domains.`,
      invalidCredential: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
      emailInUse: 'يوجد حساب مسجّل بهذا البريد الإلكتروني مسبقاً.',
      genericError: 'فشل تسجيل الدخول، يرجى المحاولة مرة أخرى.',
      close: 'إغلاق',
    },
    account: {
      sectionTitle: 'الحساب والأمان وكلمة المرور',
      sectionSubtitle: 'إدارة طرق تسجيل الدخول، اسم الحساب، تفعيل البريد الإلكتروني وتغيير كلمة المرور.',
      notSignedInTitle: 'سجّل الدخول لإدارة حسابك وكلمة المرور',
      notSignedInDesc: 'سجّل الدخول عبر جوجل أو البريد الإلكتروني لحجز معرفك الدائم وتغيير كلمة المرور.',
      openSignIn: 'تسجيل الدخول أو إنشاء حساب',
      connectedMethods: 'طرق الدخول المرتبطة',
      googleProvider: 'جوجل',
      passwordProvider: 'البريد وكلمة المرور',
      emailVerified: 'بريد إلكتروني موثّق',
      emailUnverified: 'البريد الإلكتروني غير مفعّل بعد',
      resendVerification: 'إعادة إرسال رابط التفعيل',
      refreshStatus: 'تحديث الحالة',
      verificationResent: 'تم إرسال رابط التفعيل. يرجى فتح بريدك والنقر على الرابط.',
      accountNameLabel: 'اسم الحساب',
      updateAccountName: 'تحديث الاسم',
      accountNameUpdated: 'تم تحديث اسم الحساب بنجاح.',
      passwordSectionTitle: 'تغيير كلمة المرور',
      setPasswordTitle: 'إضافة كلمة مرور للحساب',
      passwordSectionDesc: 'أدخل كلمة المرور الحالية لتأكيد هويتك، ثم اختر كلمة مرور جديدة.',
      setPasswordDesc: 'سجّلت الدخول عبر جوجل. يمكنك تعيين كلمة مرور لتتمكن أيضاً من الدخول مباشرة عبر البريد.',
      currentPassword: 'كلمة المرور الحالية',
      newPassword: 'كلمة المرور الجديدة',
      confirmNewPassword: 'تأكيد كلمة المرور الجديدة',
      changePasswordBtn: 'تحديث كلمة المرور',
      setPasswordBtn: 'تعيين كلمة المرور',
      sendResetEmailBtn: 'إرسال رابط تغيير كلمة المرور بالبريد',
      passwordUpdated: 'تم تغيير كلمة المرور بنجاح.',
      passwordLinked: 'تمت إضافة كلمة المرور إلى حسابك بنجاح.',
      reauthFailed: 'كلمة المرور الحالية غير صحيحة.',
      requiresRecentLogin: 'لأمان حسابك، يرجى تسجيل الخروج والدخول مجدداً قبل تغيير كلمة المرور.',
      uploadPhotoBtn: 'إضافة صورة',
      changePhotoBtn: 'تغيير الصورة',
      removePhotoBtn: 'إزالة',
      photoUpdatedToast: 'تم تحديث صورة حسابك بنجاح.',
      photoRemovedToast: 'تمت إزالة صورة الحساب.',
      photoHint: 'JPG أو PNG · تُحفظ بأمان على حسابك',
      verifyEmailForPhoto: 'يرجى تفعيل بريدك الإلكتروني أولاً لحفظ صورة الحساب.',
      planCardKicker: 'الباقة النشطة لحسابك',
      upgradePlanBtn: 'ترقية الباقة',
      managePlanBtn: 'عرض الباقات',
      pagesUsedLabel: 'الصفحات المنشورة',
      billingCycleLabel: 'دورة الاشتراك',
      orderRefLabel: 'رقم الطلب',
      includedPerksLabel: 'مزايا باقتك الحالية',
      pendingOrderNotice: (planName, code) => `طلب الترقية إلى ${planName} (${code}) قيد المراجعة والتحقق.`,
    },
    profile: {
      sectionTitle: 'بيانات الصفحة العامة',
      sectionSubtitle: 'حدد الاسم، الصفة المهنية، المعرف والنبذة التي ستظهر لزوار صفحتك.',
      avatarLabel: 'الصورة الشخصية أو الشعار',
      uploadImage: 'رفع صورة',
      displayName: 'الاسم الكامل أو اسم النشاط',
      displayNamePlaceholder: 'مثال: د. شيركو عبدالله',
      handleLabel: 'معرّف الرابط (@handle)',
      handleRegistered: 'مسجّل',
      handleChecking: 'جارٍ الفحص...',
      handleAvailable: 'متاح',
      handleTaken: 'محجوز مسبقاً',
      handleInvalid: '3 أحرف على الأقل (a-z, 0-9, -)',
      roleLabel: 'المسمى الوظيفي أو الأكاديمي',
      rolePlaceholder: 'أستاذ جامعي، إعلامي، رائد أعمال...',
      locationLabel: 'المدينة أو المؤسسة',
      locationPlaceholder: 'أربيل، السليمانية، بغداد...',
      categoryLabel: 'مجال العمل',
      bioLabel: 'نبذة مختصرة (Bio)',
      bioPlaceholder: 'قدّم لمحة موجزة عن عملك أو أبحاثك أو خدماتك...',
      visibilityPublic: 'صفحة عامة (متاحة للجميع)',
      visibilityDraft: 'مسودة خاصة (مرئية لك فقط)',
      showVCard: 'إظهار زر حفظ جهة الاتصال (vCard)',
      coverTitle: 'صورة الغلاف العلوية',
      coverSubtitle: 'عرض صورة فوتوغرافية مميزة في أعلى صفحتك.',
      uploadCover: 'رفع غلاف',
      quickContactTitle: 'أزرار التواصل المباشر',
      quickContactSubtitle: 'تظهر فقط الحقول التي تقوم بتعبئتها في أعلى صفحتك.',
      phone: 'رقم الهاتف',
      whatsapp: 'رقم واتساب',
      email: 'البريد الرسمي',
      mapsUrl: 'رابط خرائط جوجل',
    },
    blocks: {
      title: 'الروابط وعناصر الصفحة',
      subtitle: 'أضف روابط التواصل، الأبحاث والتقارير المميزة، أوقات العمل وعناوين الأقسام بسهولة.',
      addLink: 'رابط جديد',
      addFeatured: 'بطاقة مميزة',
      addHours: 'أوقات العمل',
      addHeading: 'عنوان قسم',
      emptyTitle: 'لا توجد روابط في هذه الصفحة بعد',
      emptySubtitle: 'استخدم الأزرار أعلاه لإضافة أول رابط أو بطاقة مميزة.',
      addFirstLink: 'إضافة أول رابط',
      hiddenLabel: 'مخفي',
      sectionTitleField: 'عنوان القسم',
      mainTitleField: 'العنوان الرئيسي',
      platformField: 'المنصة / الأيقونة',
      urlField: 'الرابط (URL)',
      subtitleField: 'وصف مختصر (اختياري)',
      subtitlePlaceholder: 'تفصيل موجز يظهر أسفل العنوان...',
      kickerField: 'تصنيف علوي (مثال: بحث منشور · 2026)',
      cardImageField: 'صورة البطاقة',
      changeImage: 'تغيير الصورة',
      presetImage: 'صورة جاهزة',
      hoursField: 'ساعات العمل',
      branchField: 'المدينة أو الفرع',
      highlightToggle: 'إبراز كزر رئيسي',
      duplicate: 'نسخ',
      delete: 'حذف',
      untitled: 'بدون عنوان',
      defaultNewLink: 'رابط جديد',
      defaultNewHeading: 'قسم جديد',
    },
    design: {
      title: 'المظهر والألوان',
      subtitle: 'اختر تصميماً هادئاً واحترافياً يعكس هويتك الأكاديمية أو المهنية.',
      buttonStyleTitle: 'شكل الأزرار والحواف',
      cornersLabel: 'انحناء الزوايا',
      fillLabel: 'نمط الزر',
    },
    pages: {
      title: (n) => `صفحاتي (${n})`,
      signedInDesc: 'صفحاتك المنشورة محفوظة في حسابك ويمكن الوصول إليها من أي جهاز.',
      guestDesc: 'يمكنك تجهيز عدة صفحات محلياً وتسجيل الدخول عند رغبتك في نشرها.',
      newPage: 'صفحة جديدة',
      active: 'نشطة',
      cloudPublic: 'منشورة للعامة',
      cloudDraft: 'مسودة سحابية',
      localOnly: 'مسودة محلية',
      blocksCount: (n) => `${n} عنصر`,
    },
    about: {
      kicker: 'Central Link · cLink',
      title: 'مركز واحد وأنيق لهويتك الرقمية',
      subtitle:
        'تجمع منصة Central Link صفحتك العامة للروابط، وبطاقة الأعمال الرقمية (vCard)، والمنيو الإلكتروني، واستوديو رموز QR في مساحة عمل واحدة سريعة بثلاث لغات.',
      visitCreatorBtn: 'زيارة krdgroup.dev',
      startBuildingBtn: 'فتح الاستوديو',
      creatorKicker: 'تم التطوير والتصميم بواسطة',
      creatorTitle: 'KRD Group',
      creatorBody:
        'تم تصميم وتطوير Central Link بواسطة مجموعة KRD Group — فريق هندسة برمجيات ومنتجات رقمية متخصص في بناء منصات ويب سريعة وموثوقة وأدوات هوية رقمية حديثة لصنّاع المحتوى والأكاديميين وأصحاب الأعمال.',
      creatorLabel: 'مجموعة التطوير',
      websiteLabel: 'الموقع الرسمي',
      platformLabel: 'المنصة',
      languagesLabel: 'اللغات المدعومة',
      languagesValue: 'English · کوردی · العربية',
      pillarsTitle: 'ماذا تقدم منصة Central Link',
      pillar1Title: '01. صفحة روابط موحدة وبطاقة vCard',
      pillar1Desc:
        'اجمع جميع قنواتك الاجتماعية وطرق التواصل وملف جهة الاتصال vCard تحت معرف @handle فريد وسهل المشاركة.',
      pillar2Title: '02. المنيو الرقمي واستوديو QR',
      pillar2Desc:
        'أنشئ قوائم رقمية منظمة للمقاهي والمطاعم والمتاجر مع رموز QR عالية الدقة جاهزة للطباعة فوراً.',
      pillar3Title: '03. مساحة عمل سحابية ثلاثية اللغات',
      pillar3Desc:
        'دعم كامل للإنجليزية والكردية والعربية مع معاينة فورية، ونشر سحابي مباشر، وإحصاءات واضحة للزيارات.',
    },
    directory: {
      kicker: 'السجل العام',
      title: 'الصفحات المنشورة على Central Link',
      subtitle: 'تصفح الصفحات الرسمية للأكاديميين والصحفيين وأصحاب المشاريع المنشورة للعامة.',
      publishYours: 'انشر صفحتك الآن',
      searchPlaceholder: 'ابحث بالاسم أو المهنة أو المدينة أو @handle...',
      all: 'الكل',
      errorLoad: 'تعذر تحميل الدليل العام حالياً.',
      emptyFirstTitle: 'كن أول من ينشر صفحته للعامة',
      emptySearchTitle: 'لا توجد نتائج مطابقة لبحثك',
      emptyFirstDesc: 'سجّل الدخول، اختر معرفك الفريد @handle وانشر صفحتك ليراها الجميع.',
      emptySearchDesc: 'جرّب كلمة بحث أخرى أو اعرض جميع الفئات.',
      createFirstBtn: 'إنشاء أول صفحة',
      linksCount: (n) => `${n} روابط`,
    },
    share: {
      kicker: 'النشر والهوية الرقمية',
      title: 'الرابط العام ورمز QR وبطاقة الاتصال',
      subtitle: 'شارك رابطك الدائم في حسابات التواصل أو نزّل بطاقة QR عالية الدقة للطباعة والبث.',
      draftNoticeTitle: 'هذه الصفحة غير منشورة للعامة بعد',
      draftNoticeSignedIn: (handle) => `انقر على النشر لحجز @${handle} باسمك وتفعيل رابطك المختصر الدائم.`,
      draftNoticeGuest: 'سجّل الدخول عبر جوجل أو البريد لحجز معرفك ونشر صفحتك للجميع.',
      publishBtn: 'حجز ونشر الصفحة',
      signInAndPublishBtn: 'تسجيل الدخول والنشر',
      permanentLinkTitle: 'الرابط العام الدائم',
      previewLinkTitle: 'رابط معاينة مؤقت',
      permanentLinkDesc: 'عند حفظ أي تعديل، يتحدث هذا الرابط تلقائياً لجميع الزوار.',
      previewLinkDesc: (handle) => `بعد النشر في حسابك سيختصر الرابط إلى ?u=${handle}`,
      copyLink: 'نسخ الرابط',
      openStandalone: 'فتح الصفحة بشكل مستقل',
      handlePrefix: 'المعرّف',
      vcardSectionTitle: 'بطاقة حفظ الرقم (vCard) والنسخ الاحتياطي',
      vcardSectionDesc: 'مكّن طلابك وعملاءك من حفظ رقمك وبريدك مباشرة في جهات الاتصال.',
      downloadVcard: 'تنزيل ملف vCard (.vcf)',
      vcardHint: 'متوافق مع iPhone و Android',
      exportJson: 'تصدير نسخة احتياطية (JSON)',
      exportJsonHint: 'احفظ نسخة محمولة من صفحتك',
      haveBackup: 'هل لديك ملف نسخة احتياطية سابق؟',
      importJson: 'استيراد ملف (Import)',
      importErrorInvalid: 'الملف غير صالح أو لا يطابق صيغة Central Link.',
      importErrorRead: 'تعذر قراءة الملف المختار.',
      importSuccess: 'تم استيراد الصفحة بنجاح.',
      qrTitle: 'رمز QR جاهز للطباعة والشاشة',
      qrSubtitle: 'اختر اللون ونزّل بطاقة QR عالية الدقة للبطاقات الشخصية والمؤتمرات.',
      qrColorLabel: 'لون رمز QR',
      downloadQrPng: 'تنزيل بطاقة QR عالية الدقة (PNG)',
      qrScanHint: 'وجّه كاميرا هاتفك نحو الرمز',
    },
    analytics: {
      kicker: 'سجل الأداء والتفاعل',
      title: 'إحصاءات المشاهدات والنقرات',
      subtitle: 'تُسجّل هنا النقرات المباشرة على روابطك أثناء المعاينة والعرض المستقل.',
      resetBtn: 'تصفير الإحصاءات',
      viewsLabel: 'إجمالي مشاهدات الصفحة',
      viewsSub: 'مرات فتح الصفحة المستقلة',
      clicksLabel: 'إجمالي النقرات المسجلة',
      clicksSub: (n) => `على ${n} رابطاً نشطاً`,
      ctrLabel: 'معدل النقر (CTR)',
      ctrSub: 'نسبة النقرات إلى المشاهدات',
      tableTitle: 'أداء كل رابط على حدة',
      linksCount: (n) => `${n} روابط`,
      emptyTable: 'لا توجد روابط للقياس بعد.',
      colLink: 'عنوان الرابط',
      colPlatform: 'المنصة',
      colShare: 'النسبة',
      colClicks: 'النقرات',
      recentTitle: 'أحدث النشاطات',
      emptyRecent: 'لم تُسجّل أي نقرات بعد.',
    },
    publicPage: {
      share: 'مشاركة',
      copied: 'تم النسخ',
      call: 'اتصال',
      whatsapp: 'واتساب',
      email: 'بريد',
      location: 'الموقع',
      saveContact: 'حفظ الرقم',
      noLinksYet: 'لم تُضف روابط بعد',
      poweredBy: 'أُنشئت عبر Central Link (cLink)',
      createOwnCta: 'أنشئ صفحة روابطك الخاصة مجاناً عبر Central Link',
      handleAvailableTitle: 'هذا المعرّف متاح للحجز',
      handleAvailableDesc: (handle) => `لا توجد صفحة منشورة للمعرّف @${handle} بعد. يمكنك حجزه الآن وبناء صفحتك خلال دقائق.`,
      claimHandleBtn: (handle) => `حجز @${handle}`,
      goHomeBtn: 'العودة للرئيسية',
    },
    categories: {
      media: 'إعلام وصحافة',
      business: 'أعمال وعلامات تجارية',
      agency: 'وكالات واستوديوهات',
      creator: 'أكاديمي وصنّاع محتوى',
    },
    platforms: {
      website: 'موقع إلكتروني',
      instagram: 'إنستغرام',
      facebook: 'فيسبوك',
      youtube: 'يوتيوب',
      tiktok: 'تيك توك',
      x: 'إكس (X)',
      telegram: 'تيليغرام',
      whatsapp: 'واتساب',
      snapchat: 'سناب شات',
      linkedin: 'لينكدإن',
      podcast: 'بودكاست',
      maps: 'خرائط جوجل',
      menu: 'قائمة / PDF',
      press: 'أبحاث وإعلام',
      phone: 'هاتف',
      email: 'بريد إلكتروني',
    },
    blockTypes: {
      link: 'رابط',
      featured: 'بطاقة مميزة',
      business_info: 'أوقات العمل والموقع',
      heading: 'عنوان قسم',
    },
    radii: {
      sharp: 'حواف كلاسيكية',
      soft: 'ناعمة وعصرية',
      pill: 'دائرية بالكامل',
    },
    variants: {
      filled: 'ممتلئ',
      outline: 'إطار رفيع',
      subtle: 'خلفية هادئة',
    },
    themes: {
      'academic-ivory': { name: 'الورق الأكاديمي', subtitle: 'طابع أكاديمي وجامعي راقٍ' },
      'editorial-light': { name: 'الأبيض الكلاسيكي', subtitle: 'وضوح تحريري رسمي' },
      'broadcast-dark': { name: 'استوديو داكن', subtitle: 'للمذيعين وصنّاع الفيديو' },
      'executive-emerald': { name: 'الزمرد التنفيذي', subtitle: 'فخامة للشركات والمستشارين' },
      'studio-sand': { name: 'الحجر الدافئ', subtitle: 'مثالي للمقاهي والعمارة' },
      'newsroom-navy': { name: 'أزرق غرفة الأخبار', subtitle: 'للصحافة والشأن العام' },
      'minimal-ink': { name: 'الحبر البسيط', subtitle: 'بساطة أحادية للاستوديوهات' },
    },
    toasts: {
      welcome: (name) => `مرحباً${name ? ` ${name}` : ''}!`,
      signedOut: 'تم تسجيل الخروج بنجاح.',
      handleInvalid: 'يجب أن يتكون المعرّف من 3 إلى 32 حرفاً إنجليزياً صغيراً أو أرقاماً.',
      handleTaken: (handle) => `المعرّف @${handle} محجوز مسبقاً — اختر اسماً آخر.`,
      publishedLive: (handle) => `تم نشر صفحتك بنجاح على ?u=${handle}`,
      changesSaved: 'تم حفظ جميع التعديلات على صفحتك العامة.',
      verifyEmailBeforePublish: 'يرجى تفعيل بريدك الإلكتروني أولاً من قسم الملف والحساب.',
      quotaExceeded: 'تم بلوغ الحد اليومي لقاعدة البيانات، سيتجدد غداً.',
      saveFailed: 'تعذر حفظ الصفحة، يرجى مراجعة البيانات والمحاولة مجدداً.',
      templateApplied: (title) => `تم تطبيق قالب «${title}».`,
      blankPageCreated: 'تم إنشاء مسودة جديدة.',
      pageDuplicated: 'تم نسخ الصفحة بنجاح.',
      cloudDeleted: (handle) => `تم حذف @${handle} من السحابة.`,
      deleteFailed: 'تعذر حذف الصفحة.',
      draftDeleted: 'تم حذف المسودة.',
      activeSwitched: 'تم التبديل إلى الصفحة المختارة.',
      clickRecorded: (title) => `تم تسجيل نقرة على «${title}».`,
      analyticsReset: 'تم تصفير إحصاءات هذه الصفحة.',
      cloudLoadError: 'تعذر مزامنة صفحاتك السحابية.',
    },
    pwa: {
      installApp: 'تثبيت تطبيق cLink',
      installOnIOS: 'التثبيت على iPhone',
      iosGuideTitle: 'تثبيت Central Link (cLink)',
      iosStep1: '١. اضغط على زر المشاركة (Share) في شريط Safari.',
      iosStep2: '٢. مرّر للأسفل واختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).',
      manualHint: 'افتح قائمة المتصفح واختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".',
      close: 'إغلاق',
      offlineMode: 'وضع عدم الاتصال — يتم عرض بيانات cLink المحفوظة.',
    },
    quickBuilder: {
      mediaTitle: 'استوديو روابط الإعلاميين وصناع المحتوى',
      mediaSubtitle: 'اختر المنصة الاجتماعية أو الإعلامية، ألصق رابطك وأضفه بنقرة واحدة.',
      businessTitle: 'استوديو روابط أصحاب الأعمال',
      businessSubtitle: 'اربط واتساب والاتصال وخرائط Google والموقع وساعات العمل خلال ثوانٍ.',
      quickAddHeading: 'إضافة رابط سريعة',
      titlePlaceholder: 'عنوان الزر (مثال: قناة يوتيوب الرسمية)',
      urlPlaceholder: 'ألصق الرابط هنا (https://...)',
      addNow: 'إضافة الرابط',
      oneClickPlatforms: 'اختر المنصة',
      loadStarterPack: 'إضافة روابط جاهزة',
      quickContactTitle: 'شريط التواصل السريع (أعلى الصفحة)',
      whatsappPlaceholder: 'رقم واتساب (+964...)',
      phonePlaceholder: 'رقم الهاتف (+964...)',
      mapPlaceholder: 'رابط خرائط Google',
      extraBlocksLabel: 'بطاقات خاصة',
    },
    menuBuilder: {
      title: 'صانع المنيو الرقمي',
      subtitle: 'أنشئ قائمة مطعم أو مقهى احترافية بالتصنيفات والأسعار والصور ورابط الطلب المباشر.',
      addFormTitle: 'إضافة صنف جديد للمنيو',
      itemName: 'اسم الصنف أو المشروب',
      itemNamePlaceholder: 'مثال: إسبريسو لاتيه بالكراميل',
      price: 'السعر',
      pricePlaceholder: 'مثال: 5,500',
      category: 'التصنيف',
      categoryPlaceholder: 'مثال: قهوة ساخنة',
      description: 'المكونات أو الوصف (اختياري)',
      descriptionPlaceholder: 'دبل شوت إسبريسو مع حليب مبخر وكراميل',
      orderUrl: 'رابط الطلب أو واتساب (اختياري)',
      orderUrlPlaceholder: 'https://wa.me/964750...',
      photo: 'صورة الصنف (اختياري)',
      uploadPhoto: 'رفع صورة',
      removePhoto: 'إزالة',
      addItem: 'إضافة إلى المنيو',
      loadSampleMenu: 'تحميل منيو مقهى جاهز',
      allCategories: 'كل الأصناف',
      popularLabel: 'مميز',
      emptyTitle: 'قائمة المنيو فارغة حالياً',
      emptySubtitle: 'أضف أول صنف أو مشروب من الأعلى، أو حمّل نموذج مقهى جاهز بنقرة واحدة.',
      itemsCount: (n) => `${n} صنف في المنيو`,
      defaultCategories: ['قهوة ساخنة', 'مشروبات باردة', 'أطباق رئيسية', 'حلويات', 'عروض خاصة'],
    },
    pricing: {
      kicker: 'باقات Central Link',
      title: 'باقات واضحة وأسعار مرنة',
      subtitle: 'ابدأ مجاناً وقم بالترقية متى احتجت لصفحات متعددة أو منيو رقمي متكامل أو إدارة فرق.',
      monthly: 'شهري',
      yearly: 'سنوي',
      saveBadge: 'وفّر 20%',
      perMonth: '/ شهرياً',
      billedYearly: 'يُدفع سنوياً',
      freeForever: 'مجاني للأبد',
      recommended: 'الأكثر اختياراً',
      activePlanLabel: 'الباقة النشطة',
      choosePlan: 'اختيار الباقة',
      currentPlanBtn: 'باقتك الحالية',
      modalTitle: 'تفعيل الباقة',
      modalSubtitle: 'اختر وسيلة الدفع المفضلة لتفعيل باقة Central Link (cLink) الخاصة بك.',
      paymentMethodLabel: 'وسيلة الدفع',
      contactPhoneLabel: 'رقم واتساب أو الهاتف',
      contactPhonePlaceholder: '+964 750 000 0000',
      noteLabel: 'ملاحظة أو اسم @handle (اختياري)',
      notePlaceholder: 'اسم المشروع أو المعرّف الخاص بك',
      confirmPlanBtn: 'المتابعة للدفع',
      cancelBtn: 'إلغاء',
      activatedToast: (name) => `تم التبديل إلى باقة ${name}.`,
      step1Title: '١. اختيار وسيلة الدفع',
      step2Title: '٢. إتمام الدفع والتحقق',
      continueToPayBtn: 'الانتقال للدفع',
      backBtn: 'رجوع',
      orderCodeLabel: 'رقم الطلب',
      transferToLabel: 'حساب التحويل',
      transferAmountLabel: 'المبلغ المطلوب',
      transferInstructions: 'يرجى تحويل المبلغ المطلوب عبر تطبيق المحفظة مع كتابة رقم الطلب في الملاحظات، ثم إدخال رقم العملية أو إرفاق صورة إيصال الدفع أدناه.',
      transactionRefLabel: 'رقم مرجع العملية / الإيصال (Transaction ID)',
      transactionRefPlaceholder: 'مثال: TXN-94820144',
      uploadReceiptLabel: 'إرفاق صورة إيصال الدفع (اختياري)',
      receiptAttached: 'تم إرفاق صورة الإيصال',
      submitReceiptBtn: 'إرسال إثبات الدفع للتحقق',
      cardHolderLabel: 'اسم حامل البطاقة',
      cardNumberLabel: 'رقم البطاقة',
      cardExpiryLabel: 'تاريخ الانتهاء (MM/YY)',
      cardCvcLabel: 'CVC',
      cardGatewayNotice: 'يتطلب الدفع المباشر بالبطاقة البنكية ربط بوابة دفع حية (Stripe / PayTabs) على الخادم. لإتمام الدفع فوراً يرجى اختيار FIB أو FastPay أو ZainCash وإرسال إيصال التحويل.',
      pendingStatusTitle: 'الدفع قيد المراجعة والتحقق',
      pendingStatusDesc: (planName, code) => `طلب ترقية باقة ${planName} (مرجع: ${code}) قيد التحقق حالياً. سيتم تفعيل الباقة فور تأكيد التحويل.`,
      pendingBtnLabel: 'قيد التحقق',
      cancelOrderBtn: 'إلغاء الطلب',
      missingRefError: 'يرجى إدخال رقم العملية أو إرفاق صورة إيصال الدفع قبل الإرسال.',
      paymentSubmittedToast: (code) => `تم إرسال إثبات الدفع (${code}). سيتم تفعيل باقتك بعد التحقق.`,
      orderCancelledToast: 'تم إلغاء طلب الدفع المعلّق.',
      signInRequiredToPay: 'يرجى تسجيل الدخول أولاً لربط طلب الدفع بحسابك.',
      rejectedStatusTitle: 'لم تتم الموافقة على طلب الدفع السابق',
      rejectedStatusDesc: (planName, note) =>
        note
          ? `تم رفض طلب باقة ${planName}: ${note}. يمكنك إرسال إثبات تحويل جديد في أي وقت.`
          : `تم رفض طلب باقة ${planName}. يرجى التأكد من بيانات التحويل والمحاولة مجدداً.`,
      submitFailedError: 'تعذر إرسال طلب الدفع. يرجى التأكد من تفعيل بريدك الإلكتروني والمحاولة مجدداً.',
      includedPlanBtn: 'مشمولة في باقتك',
      verifyEmailToPayTitle: 'فعّل بريدك الإلكتروني قبل الدفع',
      verifyEmailToPayDesc: 'لحماية اشتراكك، يرجى توثيق بريدك الإلكتروني في إعدادات الحساب قبل إرسال طلب الدفع.',
      goToVerifyBtn: 'توثيق البريد من الحساب',
      copyAccountBtn: 'نسخ الرقم',
      copiedAccountToast: 'تم نسخ رقم الحساب.',
      orderHistoryTitle: 'سجل طلبات الدفع الخاصة بك',
      proBadge: 'PRO',
      upgradeNowBtn: 'ترقية الباقة',
      upgradeForTheme: 'هذا الثيم الاحترافي متاح في باقة Pro Studio والوكالات.',
      upgradeForMorePages: (max) => `باقتك الحالية تسمح بنشر حتى ${max} صفحة. قم بالترقية لإضافة معرّفات أكثر.`,
      upgradeForMenuLimit: (max) => `الباقة المجانية تشمل حتى ${max} أصناف في المنيو. قم بالترقية إلى Pro Studio لمنيو غير محدود.`,
      upgradeForJsonExport: 'تصدير النسخة الاحتياطية JSON متاح في باقة Pro Studio والوكالات.',
      menuQuotaLabel: (used, max) => `${used} / ${max} أصناف مجانية`,
      plans: {
        starter: {
          name: 'المجانية (Starter)',
          tagline: 'كل ما تحتاجه لإطلاق أول صفحة روابط شخصية.',
          features: [
            'صفحة روابط عامة واحدة بمعرّف @handle',
            'استوديو الروابط السريع للإعلام والأعمال',
            'رمز QR فوري ومعاينة مباشرة للهاتف',
            'زر حفظ جهة الاتصال الرقمية (vCard)',
            'حتى 3 أصناف منيو رقمي و 3 ثيمات أساسية',
          ],
        },
        pro: {
          name: 'الاحترافية (Pro Studio)',
          tagline: 'مصممة للإعلاميين والمقاهي والعيادات وأصحاب المشاريع.',
          features: [
            'حتى 10 صفحات عامة ومعرّفات @handle',
            'صانع المنيو الرقمي غير المحدود بالصور والأسعار',
            'فتح جميع ثيمات الإسبريسو والداكن والأكاديمي',
            'بطاقات QR جاهزة للطباعة ونسخ JSON احتياطي',
            'إحصاءات دقيقة للنقرات على كل رابط',
            'أولوية التوثيق والدعم الفني السريع',
          ],
        },
        agency: {
          name: 'الأعمال والوكالات',
          tagline: 'للشبكات الإعلامية والوكالات وسلاسل المطاعم.',
          features: [
            'عدد غير محدود من الصفحات والمنيو الرقمي',
            'إدارة فروع متعددة للمطاعم والمقاهي',
            'إخفاء شعار التذييل (White-Label)',
            'دعم مخصص من فريق KRD Group',
            'فواتير رسمية وخيارات دفع للشركات',
          ],
        },
      },
    },
    adminOrders: {
      kicker: 'لوحة إدارة Central Link',
      title: 'استلام المدفوعات وتفعيل الباقات',
      subtitle: 'راجع تحويلات FIB و FastPay و ZainCash الواردة، وافحص الإيصالات، وفعّل باقات العملاء بضغطة واحدة.',
      adminAccountLabel: 'حساب الأدمن',
      kpiPending: 'بانتظار المراجعة',
      kpiApproved: 'مقبولة ومفعّلة',
      kpiTotal: 'إجمالي الطلبات',
      receivingAccountsTitle: 'حسابات استلام التحويلات',
      receivingAccountsDesc: 'يرى العملاء هذه الأرقام مباشرة أثناء الدفع. يمكنك تعديلها وحفظها في أي وقت.',
      editAccountsBtn: 'تعديل أرقام الاستلام',
      saveAccountsBtn: 'حفظ أرقام الحسابات',
      accountsSavedToast: 'تم تحديث أرقام استلام التحويلات مباشرة لجميع العملاء.',
      fibNumberLabel: 'رقم حساب FIB',
      fibNameLabel: 'اسم حساب FIB',
      fastpayNumberLabel: 'رقم FastPay',
      fastpayNameLabel: 'اسم حساب FastPay',
      zaincashNumberLabel: 'رقم ZainCash',
      zaincashNameLabel: 'اسم محفظة ZainCash',
      supportWhatsappLabel: 'رقم واتساب الدعم',
      revokeBtn: 'إلغاء التفعيل وإرجاع للمجانية',
      revokedToast: (code) => `تم إلغاء تفعيل الطلب ${code} وإرجاع المستخدم للباقة المجانية.`,
      adminPlanSwitcherTitle: 'تبديل باقة الأدمن للتجربة',
      adminPlanSwitcherDesc: 'يمكنك تبديل باقة حساب الأدمن الخاص بك لاختبار ميزات وحدود كل باقة مباشرة.',
      adminSwitchedPlanToast: (planName) => `تم تبديل باقة الأدمن إلى ${planName}.`,
      filterPending: 'قيد المراجعة',
      filterApproved: 'مقبولة',
      filterRejected: 'مرفوضة / ملغاة',
      filterAll: 'الكل',
      emptyTitle: 'لا توجد طلبات دفع في هذا القسم',
      emptyDesc: 'عندما يرسل أي مستخدم إثبات دفع لترقية باقته، سيظهر الطلب هنا مباشرة.',
      customerCol: 'بيانات العميل',
      proofCol: 'إثبات التحويل',
      receiptCol: 'إيصال الدفع',
      viewReceiptBtn: 'تكبير الإيصال',
      noReceiptUploaded: 'لم يتم إرفاق صورة',
      adminNotePlaceholder: 'ملاحظة للعميل (اختياري)...',
      approveBtn: 'قبول وتفعيل الباقة',
      rejectBtn: 'رفض الطلب',
      statusPending: 'قيد المراجعة',
      statusApproved: 'مقبول',
      statusRejected: 'مرفوض',
      statusCancelled: 'ملغي',
      approvedToast: (code, planName) => `تم قبول الطلب ${code} وتفعيل باقة ${planName} للعميل.`,
      rejectedToast: (code) => `تم رفض الطلب ${code}.`,
      actionError: 'فشل تنفيذ الإجراء. تأكد من تسجيل الدخول بحساب الأدمن.',
    },
  },
};
