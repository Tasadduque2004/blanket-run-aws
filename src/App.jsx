import React, { useEffect, useState } from 'react';
import {
  Snowflake, PackageCheck, ShieldAlert, Truck, HeartHandshake,
  LogOut, Zap, PlusCircle, CheckCircle2, AlertTriangle, RefreshCw, X,
  Search, Download, Server, ShieldCheck, Activity, MapPin, Clock,
  HelpCircle, Info, Lock, Camera, KeyRound, MoreVertical, Settings, Trash2, Copy,
  Eye, EyeOff, ArrowLeft, MailCheck, ArrowRight, Building2
} from 'lucide-react';
import {
  auth, googleProvider, isFirebaseConfigured,
  signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut
} from './firebase';
import { onAuthStateChanged, updateProfile, sendEmailVerification } from 'firebase/auth';

const API_URL = import.meta.env.VITE_AWS_API_URL || "https://vb2jc72tr53dw6ac7yuzngvkpy0nudpi.lambda-url.ap-south-1.on.aws/";
const BACKUP_KEY = "blanketrun_aws_backup_v1";
const SETTINGS_KEY = "blanketrun_user_settings_v1";

function GoogleIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function InfoModal({ infoPage, onClose }) {
  if (!infoPage) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto p-7 sm:p-9 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-5 text-slate-700">
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            {infoPage === 'how' && <><HelpCircle className="w-5 h-5 text-sky-600" /> How It Works</>}
            {infoPage === 'about' && <><Info className="w-5 h-5 text-sky-600" /> About Us</>}
            {infoPage === 'privacy' && <><Lock className="w-5 h-5 text-sky-600" /> Privacy Policy</>}
          </h2>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {infoPage === 'how' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="p-5 rounded-2xl bg-sky-50 border border-sky-100 space-y-2">
              <span className="text-xs font-bold text-sky-700 uppercase">Step 01</span>
              <h3 className="font-bold text-slate-900 text-base">List a Bundle</h3>
              <p className="text-sm text-slate-600 leading-relaxed">Publish pickup area, blanket quantity, and optional photo proof. Generates a 4-digit Handoff PIN.</p>
            </div>
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-100 space-y-2">
              <span className="text-xs font-bold text-amber-700 uppercase">Step 02</span>
              <h3 className="font-bold text-slate-900 text-base">Atomic Claim</h3>
              <p className="text-sm text-slate-600 leading-relaxed">Only one volunteer can claim an available pickup, preventing duplicate calls to donors.</p>
            </div>
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 space-y-2">
              <span className="text-xs font-bold text-emerald-700 uppercase">Step 03</span>
              <h3 className="font-bold text-slate-900 text-base">Shelter Sync</h3>
              <p className="text-sm text-slate-600 leading-relaxed">Deliver to a registered night shelter and update its fulfilled inventory in real time.</p>
            </div>
          </div>
        )}

        {infoPage === 'about' && (
          <div className="space-y-4 text-base leading-relaxed text-slate-600">
            <p>
              <strong className="text-slate-900">BlanketRun</strong> is a winter relief coordination platform built to connect generous donors, field volunteers, and local night shelters with real-time transparency.
            </p>
            <p>
              Instead of relying on manual spreadsheets or fragmented group chats, BlanketRun provides a single reliable source of truth powered by AWS serverless infrastructure and verified authentication.
            </p>
          </div>
        )}

        {infoPage === 'privacy' && (
          <div className="space-y-4 text-sm leading-relaxed text-slate-600">
            <p className="text-xs text-slate-400">Effective Date: December 2026</p>
            <div>
              <h3 className="font-bold text-slate-900 text-base">1. Verified Account Data</h3>
              <p>Authentication requires a verified Google or Email account via Firebase. Only your display name and email are used to attribute donation listings and pickup claims.</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">2. Cloud & Auto-Backup</h3>
              <p>Operational records and uploaded photos are stored securely in Amazon DynamoDB and Amazon S3 (ap-south-1). Automatic browser caching is used solely for offline resilience.</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">3. Zero Third-Party Sharing</h3>
              <p>User information is never sold or shared with third-party advertisers.</p>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-between items-center">
          <button onClick={onClose} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');
  const [authLoading, setAuthLoading] = useState(true);
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [tab, setTab] = useState('board');
  const [pickups, setPickups] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offlineBackupMode, setOfflineBackupMode] = useState(false);
  const [lastSynced, setLastSynced] = useState('');
  const [latency, setLatency] = useState(0);
  const [toast, setToast] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [auditLogs, setAuditLogs] = useState([]);
  const [raceResult, setRaceResult] = useState(null);

  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [cardMenuId, setCardMenuId] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showArchModal, setShowArchModal] = useState(false);
  const [infoPage, setInfoPage] = useState(null);

  const [settings, setSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || { defaultArea: '', offlineCache: true };
    } catch {
      return { defaultArea: '', offlineCache: true };
    }
  });

  const [donorForm, setDonorForm] = useState({ area: '', itemsSummary: '', blanketCount: 5 });
  const [shelterForm, setShelterForm] = useState({ name: '', area: '', needed: 25, urgency: 'HIGH' });
  const [photoFile, setPhotoFile] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deliverTarget, setDeliverTarget] = useState({});

  const navigate = (patch) => {
    const next = {
      tab: patch.tab !== undefined ? patch.tab : tab,
      infoPage: patch.infoPage !== undefined ? patch.infoPage : infoPage,
      showSettings: patch.showSettings !== undefined ? patch.showSettings : showSettings,
      showArchModal: patch.showArchModal !== undefined ? patch.showArchModal : showArchModal,
    };
    setTab(next.tab);
    setInfoPage(next.infoPage);
    setShowSettings(next.showSettings);
    setShowArchModal(next.showArchModal);
    window.history.pushState(next, '');
  };

  const closeOverlay = () => {
    if (window.history.state && (window.history.state.infoPage || window.history.state.showSettings || window.history.state.showArchModal)) {
      window.history.back();
    } else {
      setInfoPage(null);
      setShowSettings(false);
      setShowArchModal(false);
    }
  };

  useEffect(() => {
    window.history.replaceState({ tab: 'board', infoPage: null, showSettings: false, showArchModal: false }, '');
    const onPopState = (e) => {
      const st = e.state || { tab: 'board', infoPage: null, showSettings: false, showArchModal: false };
      setTab(st.tab || 'board');
      setInfoPage(st.infoPage || null);
      setShowSettings(Boolean(st.showSettings));
      setShowArchModal(Boolean(st.showArchModal));
      setHeaderMenuOpen(false);
      setCardMenuId(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const addLog = (text, type = 'info') => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setAuditLogs(prev => [{ id: Date.now() + Math.random(), time, text, type }, ...prev].slice(0, 10));
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      return onAuthStateChanged(auth, (fbUser) => {
        if (fbUser) {
          const isPasswordUser = fbUser.providerData?.some(p => p.providerId === 'password');
          if (isPasswordUser && !fbUser.emailVerified) {
            setUser(null);
            setPendingVerifyEmail(fbUser.email);
          } else {
            setPendingVerifyEmail('');
            setUser({
              name: fbUser.displayName || fbUser.email.split('@')[0],
              email: fbUser.email
            });
          }
        } else {
          setUser(null);
          setPendingVerifyEmail('');
        }
        setAuthLoading(false);
      });
    } else {
      setAuthLoading(false);
    }
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('API Error');
      const data = await res.json();
      const pList = data.pickups || [];
      const sList = data.shelters || [];
      setPickups(pList);
      setShelters(sList);
      setLatency(Math.round(performance.now() - t0));
      setOfflineBackupMode(false);
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSynced(nowStr);
      if (settings.offlineCache) {
        localStorage.setItem(BACKUP_KEY, JSON.stringify({ pickups: pList, shelters: sList, savedAt: nowStr }));
      }
      addLog(`Synced ${pList.length} pickups and ${sList.length} shelters`, 'success');
    } catch {
      const cached = settings.offlineCache ? localStorage.getItem(BACKUP_KEY) : null;
      if (cached) {
        const parsed = JSON.parse(cached);
        setPickups(parsed.pickups || []);
        setShelters(parsed.shelters || []);
        setLastSynced(parsed.savedAt || 'Cached');
        setOfflineBackupMode(true);
        showToast('Network unreachable - Loaded auto-backup cache', 'error');
      } else {
        showToast('Failed to reach server', 'error');
      }
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const saveSettings = (next) => {
    setSettings(next);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    if (next.defaultArea && !donorForm.area) {
      setDonorForm(f => ({ ...f, area: next.defaultArea }));
    }
    showToast('Settings saved');
  };

  const clearLocalBackup = () => {
    localStorage.removeItem(BACKUP_KEY);
    showToast('Local auto-backup cache cleared');
  };

  const downloadBackupCopy = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      region: 'ap-south-1',
      operator: user?.email,
      pickups,
      shelters
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blanketrun-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup file downloaded');
    addLog('Downloaded manual backup copy', 'info');
  };

  const postAction = async (payload) => {
    const t0 = performance.now();
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    return { ok: res.ok, status: res.status, ms: Math.round(performance.now() - t0), data };
  };

  const handleCreatePickup = async (e) => {
    e.preventDefault();
    let photoUrl = '';
    if (photoFile) {
      setUploadingPhoto(true);
      try {
        const { ok, data } = await postAction({
          action: 'get_upload_url',
          fileName: photoFile.name,
          contentType: photoFile.type || 'image/jpeg'
        });
        if (ok && data.uploadUrl) {
          const putRes = await fetch(data.uploadUrl, {
            method: 'PUT',
            headers: { 'Content-Type': photoFile.type || 'image/jpeg' },
            body: photoFile
          });
          if (putRes.ok) {
            photoUrl = data.publicUrl;
            addLog('Uploaded bundle photo to Amazon S3', 'success');
          }
        }
      } catch {
        showToast('Photo upload failed, continuing without photo', 'error');
      }
      setUploadingPhoto(false);
    }

    const { ok, data } = await postAction({
      action: 'create_pickup',
      donorName: user.name,
      userEmail: user.email,
      photoUrl,
      ...donorForm
    });
    if (ok) {
      showToast(data.message);
      addLog(`Listed bundle in ${donorForm.area} (${donorForm.blanketCount} units)`, 'success');
      setDonorForm({ area: settings.defaultArea || '', itemsSummary: '', blanketCount: 5 });
      setPhotoFile(null);
      navigate({ tab: 'board' });
      fetchData();
    } else showToast(data.error, 'error');
  };

  const handleDeletePickup = async (pickupId) => {
    setCardMenuId(null);
    const { ok, data } = await postAction({ action: 'delete_pickup', pickupId });
    showToast(ok ? data.message : data.error, ok ? 'success' : 'error');
    if (ok) addLog(`Removed listing #${pickupId}`, 'info');
    fetchData();
  };

  const handleClaim = async (pickupId) => {
    const { ok, data } = await postAction({
      action: 'claim_pickup',
      pickupId,
      volunteerName: user.name,
      userEmail: user.email
    });
    showToast(ok ? data.message : data.error, ok ? 'success' : 'error');
    addLog(ok ? `Claimed #${pickupId} by ${user.name}` : `Conflict on #${pickupId}`, ok ? 'success' : 'warn');
    fetchData();
  };

  const simulateRaceCondition = async (pickupId) => {
    setCardMenuId(null);
    showToast('Testing concurrent claim lock...', 'info');
    const [r1, r2] = await Promise.all([
      postAction({ action: 'claim_pickup', pickupId, volunteerName: 'Volunteer-Alpha' }),
      postAction({ action: 'claim_pickup', pickupId, volunteerName: 'Volunteer-Beta' })
    ]);
    setRaceResult({
      pickupId,
      alpha: { status: r1.status, ok: r1.ok, ms: r1.ms, msg: r1.data.message || r1.data.error },
      beta: { status: r2.status, ok: r2.ok, ms: r2.ms, msg: r2.data.message || r2.data.error }
    });
    addLog(`Concurrency test on #${pickupId} completed`, 'warn');
    fetchData();
  };

  const sortedShelters = [...shelters].sort((a, b) => (b.needed - b.fulfilled) - (a.needed - a.fulfilled));
  const topPriorityShelterId = sortedShelters[0]?.shelterId;

  const handleDeliver = async (pickupId) => {
    const shelterId = deliverTarget[pickupId] || topPriorityShelterId || shelters[0]?.shelterId;
    if (!shelterId) return showToast('Register a shelter in the Shelters tab first.', 'error');
    const { ok, data } = await postAction({ action: 'deliver_pickup', pickupId, shelterId });
    showToast(ok ? data.message : data.error, ok ? 'success' : 'error');
    addLog(ok ? `Delivered #${pickupId} to shelter` : data.error, ok ? 'success' : 'warn');
    fetchData();
  };

  const handleCreateShelter = async (e) => {
    e.preventDefault();
    const { ok, data } = await postAction({ action: 'create_shelter', ...shelterForm });
    if (ok) {
      showToast(data.message);
      addLog(`Registered shelter: ${shelterForm.name}`, 'success');
      setShelterForm({ name: '', area: '', needed: 25, urgency: 'HIGH' });
      fetchData();
    } else showToast(data.error, 'error');
  };

  const handleShelterUpdate = async (shelter) => {
    const newNeed = prompt(`Update total units needed for ${shelter.name}:`, shelter.needed);
    if (!newNeed || isNaN(newNeed)) return;
    const { ok, data } = await postAction({
      action: 'update_shelter_need',
      shelterId: shelter.shelterId,
      needed: Number(newNeed),
      urgency: Number(newNeed) - shelter.fulfilled > 20 ? 'CRITICAL' : 'HIGH'
    });
    showToast(ok ? data.message : data.error, ok ? 'success' : 'error');
    addLog(`Updated ${shelter.name} goal to ${newNeed}`, 'info');
    fetchData();
  };

  const handleFirebaseAuth = async (e) => {
    e.preventDefault();
    try {
      if (isSignUp) {
        if (password !== confirmPassword) {
          return showToast('Passwords do not match!', 'error');
        }
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim() });
        }
        await sendEmailVerification(cred.user);
        setPendingVerifyEmail(cred.user.email);
        showToast('Verification link sent! Please check your email inbox.');
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        if (!cred.user.emailVerified) {
          setPendingVerifyEmail(cred.user.email);
          showToast('Please verify your email address before continuing.', 'error');
        } else {
          showToast('Signed in successfully');
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const checkEmailVerified = async () => {
    if (!auth?.currentUser) return;
    await auth.currentUser.reload();
    if (auth.currentUser.emailVerified) {
      setPendingVerifyEmail('');
      setUser({
        name: auth.currentUser.displayName || auth.currentUser.email.split('@')[0],
        email: auth.currentUser.email
      });
      showToast('Email verified! Welcome to BlanketRun.');
    } else {
      showToast('Not verified yet. Click the link in your email (check Spam too).', 'error');
    }
  };

  const resendVerification = async () => {
    if (!auth?.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      showToast('Verification email resent!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLogout = () => {
    setHeaderMenuOpen(false);
    setPendingVerifyEmail('');
    if (auth?.currentUser) signOut(auth);
    setUser(null);
    showToast('Signed out');
  };

  const totalDelivered = pickups.filter(p => p.status === 'DELIVERED').reduce((s, p) => s + Number(p.blanketCount || 0), 0);
  const availableCount = pickups.filter(p => p.status === 'AVAILABLE').length;
  const totalGap = shelters.reduce((s, sh) => s + Math.max(0, sh.needed - sh.fulfilled), 0);

  const filteredPickups = pickups.filter(p => {
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery = !q || p.area?.toLowerCase().includes(q) || p.itemsSummary?.toLowerCase().includes(q) || p.donorName?.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sky-600">
        <div className="flex items-center gap-3 text-base font-semibold">
          <Snowflake className="w-6 h-6 animate-spin" /> Loading BlanketRun...
        </div>
      </div>
    );
  }

  // ==================== SPACIOUS, ATTRACTIVE VISITOR LANDING PAGE ====================
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-slate-50 text-slate-900 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-sky-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-60 -right-32 w-[500px] h-[500px] bg-indigo-200/35 rounded-full blur-3xl pointer-events-none" />

        <InfoModal infoPage={infoPage} onClose={closeOverlay} />

        {toast && (
          <div className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-xl border flex items-center gap-2.5 text-sm font-semibold ${
            toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}>
            {toast.type === 'error' ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            {toast.msg}
          </div>
        )}

        <header className="relative z-10 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl sticky top-0">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-md shadow-sky-200">
                <Snowflake className="w-6 h-6" />
              </div>
              <div>
                <span className="font-extrabold text-xl tracking-tight text-slate-900">BlanketRun</span>
                <span className="hidden sm:inline-block ml-2.5 text-xs font-semibold px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                  Winter Relief Network
                </span>
              </div>
            </div>
            <div className="flex items-center gap-5 text-sm font-semibold text-slate-600">
              <a href="#how-it-works" className="hidden sm:inline hover:text-sky-600 transition">How It Works</a>
              <button onClick={() => navigate({ infoPage: 'about' })} className="hidden sm:inline hover:text-sky-600 transition">About</button>
              <div className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                System Online
              </div>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 py-14 lg:py-20 space-y-24">
          {/* Hero Grid */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7 space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-sm font-semibold shadow-sm">
                <HeartHandshake className="w-4 h-4 text-amber-600" /> Real-Time Winter Drive Coordination
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
                Warmth Delivered Where It <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-indigo-600">Matters Most.</span>
              </h1>

              <p className="text-slate-600 text-lg sm:text-xl max-w-2xl leading-relaxed">
                Connect warm blanket donations with verified field volunteers and night shelters in real time - zero duplicate donor calls, photo-verified handoffs, and live shelter inventory.
              </p>

              {/* Feature Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Atomic Claim Lock</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">Prevents two volunteers from claiming the same pickup bundle simultaneously.</p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Camera className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Verified Handoffs</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">Direct cloud bundle photos paired with secure 4-digit Handoff PINs.</p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Priority Routing</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">Automatically highlights shelters facing the largest winter blanket shortfall.</p>
                </div>
              </div>
            </div>

            {/* Spacious Auth Card */}
            <div className="lg:col-span-5">
              {pendingVerifyEmail ? (
                <div className="p-8 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-sky-900/10 space-y-5 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto">
                    <MailCheck className="w-7 h-7" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">Verify your email</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    We sent a verification link to <strong className="text-slate-900">{pendingVerifyEmail}</strong>. Click the link in your inbox (or Spam folder), then tap below to continue.
                  </p>
                  <button
                    onClick={checkEmailVerified}
                    className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-base shadow-md transition"
                  >
                    I Have Verified My Email
                  </button>
                  <div className="flex items-center justify-between text-sm pt-1">
                    <button onClick={resendVerification} className="text-sky-600 font-semibold hover:underline">
                      Resend link
                    </button>
                    <button onClick={handleLogout} className="text-slate-500 hover:text-slate-800 font-medium">
                      Use another email
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-8 sm:p-9 rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-sky-900/10 space-y-6">
                  <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setIsSignUp(false)}
                      className={`py-2.5 rounded-xl text-sm font-bold transition ${!isSignUp ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsSignUp(true)}
                      className={`py-2.5 rounded-xl text-sm font-bold transition ${isSignUp ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Create Account
                    </button>
                  </div>

                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      {isSignUp ? 'Create your account' : 'Welcome back'}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      {isSignUp
                        ? 'Valid email verification is required to join.'
                        : 'Sign in with Google or your verified email.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-3 border border-slate-300 shadow-sm transition"
                  >
                    <GoogleIcon /> {isSignUp ? 'Sign up with Google' : 'Continue with Google'}
                  </button>

                  <div className="relative flex py-0.5 items-center">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="shrink mx-3 text-xs font-semibold text-slate-400">OR</span>
                    <div className="flex-grow border-t border-slate-200" />
                  </div>

                  <form onSubmit={handleFirebaseAuth} className="space-y-3.5">
                    {isSignUp && (
                      <input
                        type="text"
                        required
                        placeholder="Full Name"
                        value={fullName}
                        onChange={e => setFullName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm transition"
                      />
                    )}
                    <input
                      type="email"
                      required
                      placeholder="Valid email address"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm transition"
                    />
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={6}
                        placeholder="Password (min 6 characters)"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="w-full px-4 py-3 pr-11 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {isSignUp && (
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={6}
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm transition"
                      />
                    )}
                    <button
                      type="submit"
                      className={`w-full py-3 rounded-xl text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 ${
                        isSignUp
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700'
                          : 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700'
                      }`}
                    >
                      {isSignUp ? 'Create Account & Verify Email' : 'Sign In to Workspace'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          </section>

          {/* Dedicated How It Works Section on Visitor Page */}
          <section id="how-it-works" className="pt-8 border-t border-slate-200/80 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600">Simple & Reliable Workflow</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">How BlanketRun Works</h2>
              <p className="text-base text-slate-600">
                Built so any donor, volunteer, or night shelter coordinator can coordinate winter relief in seconds.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-lg transition space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-sky-100 bg-sky-600 px-3.5 py-1.5 rounded-2xl">01</span>
                  <HeartHandshake className="w-7 h-7 text-sky-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Donors List a Bundle</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Share pickup location, blanket count, and an optional bundle photo. A unique 4-digit Handoff PIN is automatically created for safe handovers.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-lg transition space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-amber-100 bg-amber-500 px-3.5 py-1.5 rounded-2xl">02</span>
                  <Zap className="w-7 h-7 text-amber-500" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Volunteers Claim Safely</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Atomic cloud locking guarantees only one volunteer claims an available bundle, eliminating double calls and wasted travel.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-lg transition space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-emerald-100 bg-emerald-600 px-3.5 py-1.5 rounded-2xl">03</span>
                  <Building2 className="w-7 h-7 text-emerald-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Shelters Receive & Sync</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Deliver directly to the highest-priority night shelter. Remaining blanket needs recalculate automatically across the network.
                </p>
              </div>
            </div>
          </section>
          {/* Roles Section */}
          <section className="pt-8 border-t border-slate-200/80 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600">Community Roles</span>
              <h2 className="text-3xl font-extrabold text-slate-900">Built for Everyone in the Drive</h2>
              <p className="text-base text-slate-600">
                One workspace tailored for generous donors, active volunteers, and night shelter teams.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">For Donors</span>
                <h3 className="text-lg font-bold text-slate-900">Trackable Giving</h3>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-4">
                  <li>List blankets or winter jackets in under 30 seconds</li>
                  <li>Attach an optional bundle photo for verification</li>
                  <li>Verify volunteer pickup using your 4-digit Handoff PIN</li>
                </ul>
              </div>

              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">For Volunteers</span>
                <h3 className="text-lg font-bold text-slate-900">Zero Wasted Trips</h3>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-4">
                  <li>Claim available bundles with instant cloud locking</li>
                  <li>See recommended high-urgency shelters first</li>
                  <li>Works reliably even on patchy winter night networks</li>
                </ul>
              </div>

              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">For Shelters</span>
                <h3 className="text-lg font-bold text-slate-900">Live Stock Accuracy</h3>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-4">
                  <li>Register your Rain Basera and set blanket goals</li>
                  <li>Update urgent requirements mid-drive anytime</li>
                  <li>Watch fulfilled counts increment automatically on delivery</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Safety & FAQ Grid */}
          <section className="pt-8 border-t border-slate-200/80 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600">Trust & Reliability</span>
              <h2 className="text-3xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-base text-slate-900">How are duplicate donor calls prevented?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  When a volunteer clicks Claim Pickup, a conditional lock marks the bundle as claimed atomically. Any second concurrent request is immediately rejected.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-base text-slate-900">What pickup location details should donors enter?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Donors only need to share a neighborhood, metro gate, or public landmark. Confirm the 4-digit Handoff PIN in person before handing over items.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-base text-slate-900">Why is email verification required?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Verifying every Google or Email account keeps fake listings out and ensures volunteers and donors are accountable.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-base text-slate-900">What happens if my internet disconnects?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  BlanketRun automatically caches your latest synced pickup and shelter board locally so you can still view essential details offline.
                </p>
              </div>
            </div>

            <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-center sm:text-left">
                <h3 className="text-2xl font-extrabold">Ready to coordinate a winter drive?</h3>
                <p className="text-sm text-sky-100">Sign in with your verified Google or Email account to get started in seconds.</p>
              </div>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="shrink-0 px-6 py-3 rounded-xl bg-white text-sky-700 hover:bg-sky-50 font-bold text-sm shadow-md transition"
              >
                Get Started Now
              </button>
            </div>
          </section>
        </main>

        <footer className="relative z-10 border-t border-slate-200 bg-white py-6 px-6 sm:px-8 mt-12">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
            <span className="font-medium">BlanketRun Winter Relief Platform</span>
            <div className="flex gap-6 font-semibold">
              <button onClick={() => navigate({ infoPage: 'about' })} className="hover:text-sky-600 transition">About Us</button>
              <button onClick={() => navigate({ infoPage: 'privacy' })} className="hover:text-sky-600 transition">Privacy Policy</button>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // ==================== SPACIOUS, EXECUTIVE AUTHENTICATED WORKSPACE ====================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      <InfoModal infoPage={infoPage} onClose={closeOverlay} />

      <div>
        <header className="border-b border-slate-200 bg-white/90 backdrop-blur-xl sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-md shadow-sky-200">
                <Snowflake className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900">BlanketRun</h1>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {offlineBackupMode ? 'Offline Cache' : `Live (${latency}ms)`}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {lastSynced ? `Auto-Backup Synced at ${lastSynced}` : 'Connecting to cloud...'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 relative">
              <div className="hidden sm:flex items-center gap-2.5 bg-slate-100 px-4 py-2 rounded-xl border border-slate-200">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-sm font-semibold text-slate-800">{user.name}</span>
              </div>

              <button
                onClick={() => setHeaderMenuOpen(!headerMenuOpen)}
                className="p-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm transition"
                title="Menu & Settings"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {headerMenuOpen && (
                <div className="absolute right-0 top-14 w-60 rounded-2xl bg-white border border-slate-200 shadow-2xl py-2 z-50 text-sm font-medium text-slate-700">
                  <div className="px-4 py-2.5 border-b border-slate-100 sm:hidden">
                    <p className="font-bold text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-400 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { setHeaderMenuOpen(false); navigate({ showSettings: true }); }}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center gap-3"
                  >
                    <Settings className="w-4 h-4 text-slate-500" /> Settings & Backup
                  </button>
                  <button
                    onClick={() => { setHeaderMenuOpen(false); navigate({ showArchModal: true }); }}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center gap-3"
                  >
                    <Server className="w-4 h-4 text-sky-600" /> Cloud Architecture
                  </button>
                  <button
                    onClick={() => { setHeaderMenuOpen(false); navigate({ infoPage: 'how' }); }}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center gap-3"
                  >
                    <HelpCircle className="w-4 h-4 text-indigo-600" /> How It Works
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-3"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {toast && (
          <div className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-xl border flex items-center gap-2.5 text-sm font-semibold ${
            toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}>
            {toast.type === 'error' ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            {toast.msg}
          </div>
        )}

        <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-9 space-y-8">
            {/* Executive Welcome Banner */}
            <div className="p-7 sm:p-8 rounded-3xl bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 text-white shadow-xl shadow-sky-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-white/15 border border-white/20">
                  Operations Workspace - ap-south-1
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Welcome back, {user.name}
                </h2>
                <p className="text-sm sm:text-base text-sky-100 max-w-xl">
                  Coordinate active blanket pickups, run concurrency lock checks, and route deliveries to shelters with the highest urgency.
                </p>
              </div>
              <button
                onClick={() => navigate({ tab: 'donate' })}
                className="shrink-0 px-5 py-3 rounded-2xl bg-white text-sky-700 hover:bg-sky-50 font-bold text-sm shadow-md flex items-center gap-2 transition"
              >
                <PlusCircle className="w-5 h-5" /> Post Donation
              </button>
            </div>

            {/* Spacious KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Available Pickups</p>
                  <p className="text-4xl font-extrabold text-sky-600 mt-2">{availableCount}</p>
                  <p className="text-xs text-slate-400 mt-1">Ready for volunteer claim</p>
                </div>
                <div className="p-4 rounded-2xl bg-sky-50 text-sky-600"><Truck className="w-7 h-7" /></div>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Units Delivered</p>
                  <p className="text-4xl font-extrabold text-emerald-600 mt-2">{totalDelivered}</p>
                  <p className="text-xs text-slate-400 mt-1">Confirmed shelter handoffs</p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-600"><PackageCheck className="w-7 h-7" /></div>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Shelter Need Gap</p>
                  <p className="text-4xl font-extrabold text-amber-600 mt-2">{totalGap}</p>
                  <p className="text-xs text-slate-400 mt-1">Units still required</p>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50 text-amber-600"><ShieldAlert className="w-7 h-7" /></div>
              </div>
            </div>

            {raceResult && (
              <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-indigo-600" /> DynamoDB Concurrency Lock Trace (#{raceResult.pickupId})
                  </h3>
                  <button onClick={() => setRaceResult(null)} className="text-indigo-500 hover:text-indigo-800"><X className="w-5 h-5" /></button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className={`p-4 rounded-xl border ${raceResult.alpha.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                    <div className="flex justify-between font-bold">
                      <span>Thread A (Volunteer-Alpha)</span>
                      <span>HTTP {raceResult.alpha.status} ({raceResult.alpha.ms}ms)</span>
                    </div>
                    <p className="mt-1 text-xs">{raceResult.alpha.msg}</p>
                  </div>
                  <div className={`p-4 rounded-xl border ${raceResult.beta.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                    <div className="flex justify-between font-bold">
                      <span>Thread B (Volunteer-Beta)</span>
                      <span>HTTP {raceResult.beta.status} ({raceResult.beta.ms}ms)</span>
                    </div>
                    <p className="mt-1 text-xs">{raceResult.beta.msg}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
                {[
                  { id: 'board', label: 'Pickup Board' },
                  { id: 'donate', label: 'Donate Blankets' },
                  { id: 'shelters', label: 'Night Shelters' }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => navigate({ tab: t.id })}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                      tab === t.id ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button onClick={fetchData} className="flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-sky-600' : ''}`} /> Sync Cloud
              </button>
            </div>

            {/* TAB 1: PICKUP BOARD */}
            {tab === 'board' && (
              <div className="space-y-5">
                <div className="flex flex-wrap gap-3 items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      placeholder="Search area, blanket items, or donor..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-sky-500 outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['ALL', 'AVAILABLE', 'CLAIMED', 'DELIVERED'].map(st => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                          statusFilter === st ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredPickups.length === 0 ? (
                  <div className="p-12 text-center rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto">
                      <PackageCheck className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">No active pickup listings yet</h3>
                    <p className="text-sm text-slate-500 max-w-md mx-auto">
                      Start by posting a real blanket donation bundle or registering a night shelter in your area.
                    </p>
                    <button onClick={() => navigate({ tab: 'donate' })} className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-sm transition">
                      + Post First Donation
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredPickups.map(p => (
                      <div key={p.pickupId} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-5 relative">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                              <MapPin className="w-4 h-4 text-sky-600" /> {p.area} <span className="text-slate-300">|</span> <span className="font-mono">#{p.pickupId}</span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                                p.status === 'AVAILABLE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                p.status === 'CLAIMED' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                'bg-sky-50 text-sky-700 border border-sky-200'
                              }`}>{p.status}</span>

                              <button
                                onClick={() => setCardMenuId(cardMenuId === p.pickupId ? null : p.pickupId)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {cardMenuId === p.pickupId && (
                            <div className="absolute right-5 top-14 w-52 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-20 text-xs font-semibold text-slate-700">
                              {p.status === 'AVAILABLE' && (
                                <button onClick={() => simulateRaceCondition(p.pickupId)} className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center gap-2 text-indigo-700">
                                  <Zap className="w-4 h-4" /> Test Concurrency Lock
                                </button>
                              )}
                              <button
                                onClick={() => { navigator.clipboard.writeText(p.pickupId); setCardMenuId(null); showToast('Pickup ID copied'); }}
                                className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center gap-2"
                              >
                                <Copy className="w-4 h-4 text-slate-400" /> Copy ID (#{p.pickupId})
                              </button>
                              <button onClick={() => handleDeletePickup(p.pickupId)} className="w-full px-4 py-2.5 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2">
                                <Trash2 className="w-4 h-4" /> Delete Listing
                              </button>
                            </div>
                          )}

                          {p.photoUrl && (
                            <img src={p.photoUrl} alt="Bundle Proof" className="w-full h-44 object-cover rounded-2xl mt-4 border border-slate-100" />
                          )}

                          <h3 className="text-lg font-bold text-slate-900 mt-4">{p.itemsSummary}</h3>
                          <p className="text-sm text-slate-500 mt-1">Donor: <span className="font-semibold text-slate-700">{p.donorName}</span> | Quantity: <strong className="text-slate-900">{p.blanketCount}</strong></p>

                          <div className="flex flex-wrap gap-2 mt-3">
                            {p.handoffPin && (
                              <span className="text-xs font-mono font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5">
                                <KeyRound className="w-3.5 h-3.5 text-sky-600" /> PIN: {p.handoffPin}
                              </span>
                            )}
                            {p.claimedBy && <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">Volunteer: {p.claimedBy}</span>}
                            {p.targetShelter && <span className="text-xs font-semibold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-lg">Shelter: {p.targetShelter}</span>}
                          </div>
                        </div>

                        {p.status === 'AVAILABLE' && (
                          <button onClick={() => handleClaim(p.pickupId)} className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-sm transition">
                            Claim Pickup
                          </button>
                        )}

                        {p.status === 'CLAIMED' && (
                          <div className="flex gap-2.5 items-center pt-1">
                            {shelters.length === 0 ? (
                              <button onClick={() => navigate({ tab: 'shelters' })} className="w-full py-2.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-sm font-semibold">
                                + Register a Shelter First to Deliver
                              </button>
                            ) : (
                              <>
                                <select
                                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 font-medium"
                                  value={deliverTarget[p.pickupId] || topPriorityShelterId || ''}
                                  onChange={(e) => setDeliverTarget({ ...deliverTarget, [p.pickupId]: e.target.value })}
                                >
                                  {sortedShelters.map((s, idx) => (
                                    <option key={s.shelterId} value={s.shelterId}>
                                      {idx === 0 ? '[PRIORITY] ' : ''}{s.name} (Gap: {Math.max(0, s.needed - s.fulfilled)})
                                    </option>
                                  ))}
                                </select>
                                <button onClick={() => handleDeliver(p.pickupId)} className="py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm">
                                  Deliver
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: DONATE */}
            {tab === 'donate' && (
              <form onSubmit={handleCreatePickup} className="max-w-xl p-7 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5"><HeartHandshake className="w-6 h-6 text-sky-600" /> List a Winter Donation</h2>
                  <button type="button" onClick={() => navigate({ tab: 'board' })} className="text-sm font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700">Pickup Area / Landmark</label>
                  <input required placeholder="e.g., Rohini Sector 7, Metro Gate 2" value={donorForm.area} onChange={e => setDonorForm({ ...donorForm, area: e.target.value })} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700">Items Description</label>
                  <input required placeholder="e.g., 10 Heavy Woollen Blankets" value={donorForm.itemsSummary} onChange={e => setDonorForm({ ...donorForm, itemsSummary: e.target.value })} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700">Total Unit Count</label>
                  <input type="number" min="1" required value={donorForm.blanketCount} onChange={e => setDonorForm({ ...donorForm, blanketCount: Number(e.target.value) })} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <Camera className="w-4 h-4 text-sky-600" /> Bundle Photo (Optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setPhotoFile(e.target.files?.[0] || null)}
                    className="w-full mt-1.5 text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                  />
                </div>
                <button disabled={uploadingPhoto} type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md">
                  <PlusCircle className="w-5 h-5" /> {uploadingPhoto ? 'Uploading Photo...' : 'Publish Pickup Request'}
                </button>
              </form>
            )}

            {/* TAB 3: SHELTERS */}
            {tab === 'shelters' && (
              <div className="space-y-6">
                <form onSubmit={handleCreateShelter} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-5 gap-4 items-end">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700">Shelter Name</label>
                    <input required placeholder="e.g., Yamuna Bazar Night Shelter" value={shelterForm.name} onChange={e => setShelterForm({ ...shelterForm, name: e.target.value })} className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Area / Zone</label>
                    <input required placeholder="e.g., North Delhi" value={shelterForm.area} onChange={e => setShelterForm({ ...shelterForm, area: e.target.value })} className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Units Needed</label>
                    <input type="number" min="1" required value={shelterForm.needed} onChange={e => setShelterForm({ ...shelterForm, needed: Number(e.target.value) })} className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  </div>
                  <button type="submit" className="py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-sm">
                    + Add Shelter
                  </button>
                </form>

                {sortedShelters.length === 0 ? (
                  <div className="p-10 text-center rounded-2xl bg-white border border-slate-200 text-sm text-slate-500">
                    No shelters registered yet. Add a night shelter above to start tracking deliveries.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {sortedShelters.map((s, idx) => {
                      const pct = Math.min(100, Math.round((s.fulfilled / Math.max(1, s.needed)) * 100));
                      return (
                        <div key={s.shelterId} className={`p-6 rounded-2xl bg-white border shadow-sm space-y-4 ${idx === 0 ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'}`}>
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <h3 className="font-bold text-base text-slate-900">{s.name}</h3>
                              <p className="text-xs text-slate-500 mt-0.5">{s.area}</p>
                            </div>
                            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">{s.urgency}</span>
                          </div>
                          <div>
                            <div className="flex justify-between text-xs mb-2">
                              <span className="text-slate-500 font-semibold">Fulfilled: {s.fulfilled} / {s.needed}</span>
                              <span className="text-sky-600 font-bold">{pct}%</span>
                            </div>
                            <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                          <button onClick={() => handleShelterUpdate(s)} className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">
                            Update Need
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="lg:col-span-3">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 sticky top-24">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-600" /> Activity Log
              </h3>
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {auditLogs.length === 0 && <p className="text-xs text-slate-400">No activity recorded yet.</p>}
                {auditLogs.map(log => (
                  <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="text-[11px] font-mono text-slate-400 block mb-0.5">{log.time}</span>
                    <span className={log.type === 'warn' ? 'text-amber-700 font-semibold' : log.type === 'success' ? 'text-emerald-700 font-semibold' : 'text-slate-700'}>
                      {log.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
          {/* Roles Section */}
          <section className="pt-8 border-t border-slate-200/80 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600">Community Roles</span>
              <h2 className="text-3xl font-extrabold text-slate-900">Built for Everyone in the Drive</h2>
              <p className="text-base text-slate-600">
                One workspace tailored for generous donors, active volunteers, and night shelter teams.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">For Donors</span>
                <h3 className="text-lg font-bold text-slate-900">Trackable Giving</h3>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-4">
                  <li>List blankets or winter jackets in under 30 seconds</li>
                  <li>Attach an optional bundle photo for verification</li>
                  <li>Verify volunteer pickup using your 4-digit Handoff PIN</li>
                </ul>
              </div>

              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">For Volunteers</span>
                <h3 className="text-lg font-bold text-slate-900">Zero Wasted Trips</h3>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-4">
                  <li>Claim available bundles with instant cloud locking</li>
                  <li>See recommended high-urgency shelters first</li>
                  <li>Works reliably even on patchy winter night networks</li>
                </ul>
              </div>

              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">For Shelters</span>
                <h3 className="text-lg font-bold text-slate-900">Live Stock Accuracy</h3>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-4">
                  <li>Register your Rain Basera and set blanket goals</li>
                  <li>Update urgent requirements mid-drive anytime</li>
                  <li>Watch fulfilled counts increment automatically on delivery</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Safety & FAQ Grid */}
          <section className="pt-8 border-t border-slate-200/80 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600">Trust & Reliability</span>
              <h2 className="text-3xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-base text-slate-900">How are duplicate donor calls prevented?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  When a volunteer clicks Claim Pickup, a conditional lock marks the bundle as claimed atomically. Any second concurrent request is immediately rejected.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-base text-slate-900">What pickup location details should donors enter?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Donors only need to share a neighborhood, metro gate, or public landmark. Confirm the 4-digit Handoff PIN in person before handing over items.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-base text-slate-900">Why is email verification required?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Verifying every Google or Email account keeps fake listings out and ensures volunteers and donors are accountable.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-base text-slate-900">What happens if my internet disconnects?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  BlanketRun automatically caches your latest synced pickup and shelter board locally so you can still view essential details offline.
                </p>
              </div>
            </div>

            <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-center sm:text-left">
                <h3 className="text-2xl font-extrabold">Ready to coordinate a winter drive?</h3>
                <p className="text-sm text-sky-100">Sign in with your verified Google or Email account to get started in seconds.</p>
              </div>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="shrink-0 px-6 py-3 rounded-xl bg-white text-sky-700 hover:bg-sky-50 font-bold text-sm shadow-md transition"
              >
                Get Started Now
              </button>
            </div>
          </section>
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white py-5 px-6 sm:px-8 mt-10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
          <span>BlanketRun Relief Platform</span>
          <div className="flex gap-6 font-semibold">
            <button onClick={() => navigate({ infoPage: 'about' })} className="hover:text-sky-600">About Us</button>
            <button onClick={() => navigate({ infoPage: 'privacy' })} className="hover:text-sky-600">Privacy Policy</button>
          </div>
        </div>
      </footer>

      {showSettings && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md p-7 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-5">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Settings className="w-5 h-5 text-sky-600" /> Settings & Auto-Backup</h2>
              <button onClick={closeOverlay} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm space-y-1">
              <p className="font-bold text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <label className="text-xs font-bold text-slate-700">Default Area / Neighborhood</label>
                <input
                  placeholder="e.g., South Delhi"
                  value={settings.defaultArea}
                  onChange={e => saveSettings({ ...settings, defaultArea: e.target.value })}
                  className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-sky-500 text-sm"
                />
              </div>

              <label className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 cursor-pointer">
                <div>
                  <p className="font-bold text-emerald-900 text-sm">Automatic Cloud & Offline Backup</p>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    {settings.offlineCache ? `Active - Last auto-saved at ${lastSynced || 'Syncing'}` : 'Disabled'}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.offlineCache}
                  onChange={e => saveSettings({ ...settings, offlineCache: e.target.checked })}
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button onClick={downloadBackupCopy} className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5">
                  <Download className="w-4 h-4" /> Download Copy
                </button>
                <button onClick={clearLocalBackup} className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
                  Clear Cache
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showArchModal && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg p-7 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Server className="w-5 h-5 text-sky-600" /> AWS Cloud Architecture</h2>
              <button onClick={closeOverlay} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-100">
                <strong className="text-sky-800">1. AWS Amplify:</strong> Automated CI/CD hosting connected to GitHub main branch.
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100">
                <strong className="text-emerald-800">2. AWS Lambda (ap-south-1):</strong> Python 3.12 Serverless API generating S3 pre-signed URLs and handling atomic operations.
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-100">
                <strong className="text-amber-800">3. Amazon DynamoDB:</strong> Conditional Expressions prevent duplicate claims across <code>BlanketPickups</code> & <code>ShelterNeeds</code>.
              </div>
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-100">
                <strong className="text-rose-800">4. Amazon S3:</strong> Direct photo uploads via short-lived Pre-Signed PUT URLs.
              </div>
              <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-100">
                <strong className="text-indigo-800">5. Verified Auth + Auto-Backup:</strong> Google & Email-verified sign-in with automatic offline fallback.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

