import React, { useEffect, useState } from 'react';
import {
  Snowflake, PackageCheck, ShieldAlert, Truck, HeartHandshake,
  LogOut, Zap, PlusCircle, CheckCircle2, AlertTriangle, RefreshCw, X,
  Search, Download, Server, ShieldCheck, Activity, MapPin, Clock,
  HelpCircle, Info, Lock, Camera, KeyRound, MoreVertical, Settings, Trash2, Copy,
  Eye, EyeOff, ArrowLeft, MailCheck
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
    <svg className="w-4 h-4" viewBox="0 0 24 24">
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
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-2xl space-y-5 text-slate-700">
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            {infoPage === 'how' && <><HelpCircle className="w-5 h-5 text-sky-600" /> How It Works</>}
            {infoPage === 'about' && <><Info className="w-5 h-5 text-sky-600" /> About Us</>}
            {infoPage === 'privacy' && <><Lock className="w-5 h-5 text-sky-600" /> Privacy Policy</>}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {infoPage === 'how' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-100 space-y-1">
              <span className="text-[11px] font-bold text-sky-700 uppercase">1. Donate</span>
              <h3 className="font-semibold text-slate-900">List a Bundle</h3>
              <p className="text-xs text-slate-600">Publish pickup location, item count, and optional photo proof. A 4-digit Handoff PIN is generated automatically.</p>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 space-y-1">
              <span className="text-[11px] font-bold text-amber-700 uppercase">2. Claim</span>
              <h3 className="font-semibold text-slate-900">Atomic Lock</h3>
              <p className="text-xs text-slate-600">Only one volunteer can claim an available pickup, preventing duplicate calls to donors.</p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 space-y-1">
              <span className="text-[11px] font-bold text-emerald-700 uppercase">3. Deliver</span>
              <h3 className="font-semibold text-slate-900">Sync Shelter</h3>
              <p className="text-xs text-slate-600">Deliver to a registered night shelter and update its fulfilled inventory in real time.</p>
            </div>
          </div>
        )}

        {infoPage === 'about' && (
          <div className="space-y-3 text-sm leading-relaxed text-slate-600">
            <p>
              <strong className="text-slate-900">BlanketRun</strong> is a winter relief coordination platform built to connect donors, field volunteers, and local night shelters with real-time transparency.
            </p>
            <p>
              Instead of relying on manual spreadsheets or fragmented messages, BlanketRun provides a single source of truth powered by AWS serverless infrastructure and verified authentication.
            </p>
          </div>
        )}

        {infoPage === 'privacy' && (
          <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-slate-600">
            <p className="text-xs text-slate-400">Effective Date: December 2026</p>
            <div>
              <h3 className="font-semibold text-slate-900">1. Account Data</h3>
              <p>Authentication requires a verified Google or Email account via Firebase. Only your name and email are used to attribute your donation listings and pickup claims.</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">2. Cloud & Auto-Backup</h3>
              <p>Operational records and uploaded photos are stored in Amazon DynamoDB and Amazon S3 (ap-south-1). Automatic local caching is used only for offline resilience.</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">3. Data Sharing</h3>
              <p>User data is never sold or shared with third-party advertisers.</p>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-between items-center">
          <button onClick={onClose} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold">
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
        <div className="flex items-center gap-2.5 text-sm font-semibold">
          <Snowflake className="w-5 h-5 animate-spin" /> Loading BlanketRun...
        </div>
      </div>
    );
  }

  // ==================== CLEAN PROFESSIONAL LOGIN GATE ====================
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-indigo-50/70 text-slate-900 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-sky-200/35 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -right-24 w-96 h-96 bg-indigo-200/35 rounded-full blur-3xl pointer-events-none" />

        <InfoModal infoPage={infoPage} onClose={closeOverlay} />

        {toast && (
          <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border flex items-center gap-2 text-sm font-medium ${
            toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}>
            {toast.type === 'error' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {toast.msg}
          </div>
        )}

        <header className="relative z-10 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sm">
                <Snowflake className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight text-slate-900">BlanketRun</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              System Online
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-xs font-semibold">
              <HeartHandshake className="w-3.5 h-3.5" /> Winter Relief Logistics
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Warmth Delivered Where It <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-indigo-600">Matters Most.</span>
            </h1>

            <p className="text-slate-600 text-base sm:text-lg max-w-xl leading-relaxed">
              A unified coordination platform connecting winter donors, field volunteers, and night shelters with atomic pickup locking and live shelter inventory.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 shadow-sm space-y-1">
                <ShieldCheck className="w-5 h-5 text-sky-600" />
                <h3 className="text-xs font-bold text-slate-900">Zero Double-Claims</h3>
                <p className="text-[11px] text-slate-500">Atomic claim locking prevents duplicate donor calls.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 shadow-sm space-y-1">
                <Camera className="w-5 h-5 text-emerald-600" />
                <h3 className="text-xs font-bold text-slate-900">Photo Verification</h3>
                <p className="text-[11px] text-slate-500">Direct cloud image proof with 4-digit Handoff PINs.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 shadow-sm space-y-1">
                <Clock className="w-5 h-5 text-amber-600" />
                <h3 className="text-xs font-bold text-slate-900">Live Shelter Needs</h3>
                <p className="text-[11px] text-slate-500">Real-time tracking of urgent shelter shortfalls.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            {pendingVerifyEmail ? (
              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-xl shadow-slate-200/60 space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto">
                  <MailCheck className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Verify your email</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  We sent a verification link to <strong className="text-slate-900">{pendingVerifyEmail}</strong>. Click the link in your inbox (or Spam folder), then tap below to continue.
                </p>
                <button
                  onClick={checkEmailVerified}
                  className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-sm transition"
                >
                  I Have Verified My Email
                </button>
                <div className="flex items-center justify-between text-xs pt-1">
                  <button onClick={resendVerification} className="text-sky-600 font-semibold hover:underline">
                    Resend link
                  </button>
                  <button onClick={handleLogout} className="text-slate-500 hover:text-slate-800">
                    Use another email
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-xl shadow-slate-200/60 space-y-5">
                <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setIsSignUp(false)}
                    className={`py-2 rounded-lg text-xs font-bold transition ${!isSignUp ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSignUp(true)}
                    className={`py-2 rounded-lg text-xs font-bold transition ${isSignUp ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Create Account
                  </button>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isSignUp ? 'Create your BlanketRun account' : 'Welcome back'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {isSignUp
                      ? 'Valid email verification is required to join.'
                      : 'Sign in with Google or your verified email.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2.5 border border-slate-300 shadow-sm transition"
                >
                  <GoogleIcon /> {isSignUp ? 'Sign up with Google' : 'Continue with Google'}
                </button>

                <div className="relative flex py-0.5 items-center">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="shrink mx-3 text-[11px] font-medium text-slate-400">OR</span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                <form onSubmit={handleFirebaseAuth} className="space-y-3">
                  {isSignUp && (
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm transition"
                    />
                  )}
                  <input
                    type="email"
                    required
                    placeholder="Valid email address"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm transition"
                  />
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      placeholder="Password (min 6 characters)"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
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
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm transition"
                    />
                  )}
                  <button
                    type="submit"
                    className={`w-full py-2.5 rounded-xl text-white font-semibold text-sm shadow-sm transition ${
                      isSignUp
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700'
                        : 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700'
                    }`}
                  >
                    {isSignUp ? 'Create Account & Verify Email' : 'Sign In'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </main>

        <footer className="relative z-10 border-t border-slate-200/80 bg-white/70 backdrop-blur py-4 px-6">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>BlanketRun Relief Platform</span>
            <div className="flex gap-5 font-medium">
              <button onClick={() => navigate({ infoPage: 'how' })} className="hover:text-sky-600">How It Works</button>
              <button onClick={() => navigate({ infoPage: 'about' })} className="hover:text-sky-600">About Us</button>
              <button onClick={() => navigate({ infoPage: 'privacy' })} className="hover:text-sky-600">Privacy Policy</button>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // ==================== CLEAN PROFESSIONAL AUTHENTICATED WORKSPACE ====================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      <InfoModal infoPage={infoPage} onClose={closeOverlay} />

      <div>
        <header className="border-b border-slate-200 bg-white/90 backdrop-blur-xl sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sm">
                <Snowflake className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-base sm:text-lg tracking-tight text-slate-900">BlanketRun</h1>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {offlineBackupMode ? 'Offline Cache' : `${latency}ms`}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {lastSynced ? `Auto-Backup Synced (${lastSynced})` : 'Connecting...'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 relative">
              <div className="hidden sm:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-semibold text-slate-800">{user.name}</span>
              </div>

              <button
                onClick={() => setHeaderMenuOpen(!headerMenuOpen)}
                className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm transition"
                title="Menu & Settings"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {headerMenuOpen && (
                <div className="absolute right-0 top-12 w-52 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 text-xs font-medium text-slate-700">
                  <div className="px-4 py-2 border-b border-slate-100 sm:hidden">
                    <p className="font-bold text-slate-900">{user.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { setHeaderMenuOpen(false); navigate({ showSettings: true }); }}
                    className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center gap-2.5"
                  >
                    <Settings className="w-4 h-4 text-slate-500" /> Settings & Backup
                  </button>
                  <button
                    onClick={() => { setHeaderMenuOpen(false); navigate({ showArchModal: true }); }}
                    className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center gap-2.5"
                  >
                    <Server className="w-4 h-4 text-sky-600" /> Cloud Architecture
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2.5"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {toast && (
          <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border flex items-center gap-2 text-sm font-medium ${
            toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}>
            {toast.type === 'error' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {toast.msg}
          </div>
        )}

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-9 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Available Pickups</p>
                  <p className="text-3xl font-extrabold text-sky-600 mt-1">{availableCount}</p>
                </div>
                <div className="p-3 rounded-xl bg-sky-50 text-sky-600"><Truck className="w-6 h-6" /></div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Units Delivered</p>
                  <p className="text-3xl font-extrabold text-emerald-600 mt-1">{totalDelivered}</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600"><PackageCheck className="w-6 h-6" /></div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Shelter Need Gap</p>
                  <p className="text-3xl font-extrabold text-amber-600 mt-1">{totalGap} <span className="text-xs font-medium text-slate-400">units</span></p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 text-amber-600"><ShieldAlert className="w-6 h-6" /></div>
              </div>
            </div>

            {raceResult && (
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-indigo-600" /> DynamoDB Concurrency Lock Trace (#{raceResult.pickupId})
                  </h3>
                  <button onClick={() => setRaceResult(null)} className="text-indigo-500 hover:text-indigo-800"><X className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className={`p-3 rounded-xl border ${raceResult.alpha.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                    <div className="flex justify-between font-bold">
                      <span>Thread A (Volunteer-Alpha)</span>
                      <span>HTTP {raceResult.alpha.status} ({raceResult.alpha.ms}ms)</span>
                    </div>
                    <p className="mt-1">{raceResult.alpha.msg}</p>
                  </div>
                  <div className={`p-3 rounded-xl border ${raceResult.beta.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                    <div className="flex justify-between font-bold">
                      <span>Thread B (Volunteer-Beta)</span>
                      <span>HTTP {raceResult.beta.status} ({raceResult.beta.ms}ms)</span>
                    </div>
                    <p className="mt-1">{raceResult.beta.msg}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm">
                {[
                  { id: 'board', label: 'Pickup Board' },
                  { id: 'donate', label: '+ Donate Blankets' },
                  { id: 'shelters', label: 'Shelters' }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => navigate({ tab: t.id })}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
                      tab === t.id ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button onClick={fetchData} className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm">
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-sky-600' : ''}`} /> Sync
              </button>
            </div>

            {tab === 'board' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3 items-center justify-between bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      placeholder="Search area, items, or donor..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-sky-500 outline-none"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    {['ALL', 'AVAILABLE', 'CLAIMED', 'DELIVERED'].map(st => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                          statusFilter === st ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredPickups.length === 0 ? (
                  <div className="p-10 text-center rounded-2xl bg-white border border-slate-200 space-y-3">
                    <p className="text-sm font-semibold text-slate-700">No pickup listings yet.</p>
                    <p className="text-xs text-slate-500">Create your first real donation bundle in the "+ Donate Blankets" tab.</p>
                    <button onClick={() => navigate({ tab: 'donate' })} className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold">
                      + Post First Donation
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredPickups.map(p => (
                      <div key={p.pickupId} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4 relative">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-sky-600" /> {p.area} <span className="text-slate-300">|</span> <span className="font-mono">#{p.pickupId}</span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                p.status === 'AVAILABLE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                p.status === 'CLAIMED' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                'bg-sky-50 text-sky-700 border border-sky-200'
                              }`}>{p.status}</span>

                              <button
                                onClick={() => setCardMenuId(cardMenuId === p.pickupId ? null : p.pickupId)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {cardMenuId === p.pickupId && (
                            <div className="absolute right-4 top-12 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-20 text-xs font-medium text-slate-700">
                              {p.status === 'AVAILABLE' && (
                                <button onClick={() => simulateRaceCondition(p.pickupId)} className="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-indigo-700">
                                  <Zap className="w-3.5 h-3.5" /> Test Concurrency Lock
                                </button>
                              )}
                              <button
                                onClick={() => { navigator.clipboard.writeText(p.pickupId); setCardMenuId(null); showToast('Pickup ID copied'); }}
                                className="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2"
                              >
                                <Copy className="w-3.5 h-3.5 text-slate-400" /> Copy ID (#{p.pickupId})
                              </button>
                              <button onClick={() => handleDeletePickup(p.pickupId)} className="w-full px-3.5 py-2 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2">
                                <Trash2 className="w-3.5 h-3.5" /> Delete Listing
                              </button>
                            </div>
                          )}

                          {p.photoUrl && (
                            <img src={p.photoUrl} alt="Bundle Proof" className="w-full h-36 object-cover rounded-xl mt-3 border border-slate-100" />
                          )}

                          <h3 className="text-base font-bold text-slate-900 mt-3">{p.itemsSummary}</h3>
                          <p className="text-xs text-slate-500 mt-1">Donor: <span className="font-medium text-slate-700">{p.donorName}</span> | Quantity: <strong className="text-slate-900">{p.blanketCount}</strong></p>

                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {p.handoffPin && (
                              <span className="text-[11px] font-mono font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                                <KeyRound className="w-3 h-3 text-sky-600" /> PIN: {p.handoffPin}
                              </span>
                            )}
                            {p.claimedBy && <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">Volunteer: {p.claimedBy}</span>}
                            {p.targetShelter && <span className="text-[11px] font-medium text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">Shelter: {p.targetShelter}</span>}
                          </div>
                        </div>

                        {p.status === 'AVAILABLE' && (
                          <button onClick={() => handleClaim(p.pickupId)} className="w-full py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-sm transition">
                            Claim Pickup
                          </button>
                        )}

                        {p.status === 'CLAIMED' && (
                          <div className="flex gap-2 items-center pt-1">
                            {shelters.length === 0 ? (
                              <button onClick={() => navigate({ tab: 'shelters' })} className="w-full py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                                + Register a Shelter First to Deliver
                              </button>
                            ) : (
                              <>
                                <select
                                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-medium"
                                  value={deliverTarget[p.pickupId] || topPriorityShelterId || ''}
                                  onChange={(e) => setDeliverTarget({ ...deliverTarget, [p.pickupId]: e.target.value })}
                                >
                                  {sortedShelters.map((s, idx) => (
                                    <option key={s.shelterId} value={s.shelterId}>
                                      {idx === 0 ? '[PRIORITY] ' : ''}{s.name} (Gap: {Math.max(0, s.needed - s.fulfilled)})
                                    </option>
                                  ))}
                                </select>
                                <button onClick={() => handleDeliver(p.pickupId)} className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm">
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

            {tab === 'donate' && (
              <form onSubmit={handleCreatePickup} className="max-w-lg p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><HeartHandshake className="w-5 h-5 text-sky-600" /> List a Winter Donation</h2>
                  <button type="button" onClick={() => navigate({ tab: 'board' })} className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Pickup Area / Landmark</label>
                  <input required placeholder="e.g., Rohini Sector 7, Metro Gate 2" value={donorForm.area} onChange={e => setDonorForm({ ...donorForm, area: e.target.value })} className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Items Description</label>
                  <input required placeholder="e.g., 10 Heavy Woollen Blankets" value={donorForm.itemsSummary} onChange={e => setDonorForm({ ...donorForm, itemsSummary: e.target.value })} className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Total Unit Count</label>
                  <input type="number" min="1" required value={donorForm.blanketCount} onChange={e => setDonorForm({ ...donorForm, blanketCount: Number(e.target.value) })} className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-sky-600" /> Bundle Photo (Optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setPhotoFile(e.target.files?.[0] || null)}
                    className="w-full mt-1 text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                  />
                </div>
                <button disabled={uploadingPhoto} type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm">
                  <PlusCircle className="w-4 h-4" /> {uploadingPhoto ? 'Uploading Photo...' : 'Publish Pickup Request'}
                </button>
              </form>
            )}

            {tab === 'shelters' && (
              <div className="space-y-6">
                <form onSubmit={handleCreateShelter} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-semibold text-slate-600">Shelter Name</label>
                    <input required placeholder="e.g., Yamuna Bazar Night Shelter" value={shelterForm.name} onChange={e => setShelterForm({ ...shelterForm, name: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs" />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Area / Zone</label>
                    <input required placeholder="e.g., North Delhi" value={shelterForm.area} onChange={e => setShelterForm({ ...shelterForm, area: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs" />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Units Needed</label>
                    <input type="number" min="1" required value={shelterForm.needed} onChange={e => setShelterForm({ ...shelterForm, needed: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs" />
                  </div>
                  <button type="submit" className="py-2 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold">
                    + Add Shelter
                  </button>
                </form>

                {sortedShelters.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl bg-white border border-slate-200 text-xs text-slate-500">
                    No shelters registered yet. Add a night shelter above to start tracking deliveries.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {sortedShelters.map((s, idx) => {
                      const pct = Math.min(100, Math.round((s.fulfilled / Math.max(1, s.needed)) * 100));
                      return (
                        <div key={s.shelterId} className={`p-5 rounded-2xl bg-white border shadow-sm space-y-3 ${idx === 0 ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'}`}>
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <h3 className="font-bold text-sm text-slate-900">{s.name}</h3>
                              <p className="text-xs text-slate-500">{s.area}</p>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">{s.urgency}</span>
                          </div>
                          <div>
                            <div className="flex justify-between text-xs mb-1.5">
                              <span className="text-slate-500 font-medium">Fulfilled: {s.fulfilled} / {s.needed}</span>
                              <span className="text-sky-600 font-bold">{pct}%</span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                          <button onClick={() => handleShelterUpdate(s)} className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">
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
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 sticky top-20">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-600" /> Activity Log
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {auditLogs.length === 0 && <p className="text-xs text-slate-400">No activity recorded yet.</p>}
                {auditLogs.map(log => (
                  <div key={log.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="text-[10px] font-mono text-slate-400 block">{log.time}</span>
                    <span className={log.type === 'warn' ? 'text-amber-700 font-medium' : log.type === 'success' ? 'text-emerald-700 font-medium' : 'text-slate-700'}>
                      {log.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white py-4 px-6 mt-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>BlanketRun Relief Platform</span>
          <div className="flex gap-5 font-medium">
            <button onClick={() => navigate({ infoPage: 'how' })} className="hover:text-sky-600">How It Works</button>
            <button onClick={() => navigate({ infoPage: 'about' })} className="hover:text-sky-600">About Us</button>
            <button onClick={() => navigate({ infoPage: 'privacy' })} className="hover:text-sky-600">Privacy Policy</button>
          </div>
        </div>
      </footer>

      {showSettings && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl space-y-5">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2"><Settings className="w-4 h-4 text-sky-600" /> Settings & Auto-Backup</h2>
              <button onClick={closeOverlay} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <p className="font-bold text-slate-900">{user.name}</p>
              <p className="text-slate-500">{user.email}</p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Default Area / Neighborhood</label>
                <input
                  placeholder="e.g., South Delhi"
                  value={settings.defaultArea}
                  onChange={e => saveSettings({ ...settings, defaultArea: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-sky-500"
                />
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 cursor-pointer">
                <div>
                  <p className="font-semibold text-emerald-900">Automatic Cloud & Offline Backup</p>
                  <p className="text-[11px] text-emerald-700">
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

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button onClick={downloadBackupCopy} className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold flex items-center justify-center gap-1.5">
                  <Download className="w-3.5 h-3.5" /> Download Copy
                </button>
                <button onClick={clearLocalBackup} className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">
                  Clear Cache
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showArchModal && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2"><Server className="w-4 h-4 text-sky-600" /> AWS Cloud Architecture</h2>
              <button onClick={closeOverlay} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-100">
                <strong className="text-sky-800">1. AWS Amplify:</strong> Automated CI/CD hosting connected to GitHub main branch.
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <strong className="text-emerald-800">2. AWS Lambda (ap-south-1):</strong> Python 3.12 Serverless API generating S3 pre-signed URLs and handling atomic operations.
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                <strong className="text-amber-800">3. Amazon DynamoDB:</strong> Conditional Expressions prevent duplicate claims across <code>BlanketPickups</code> & <code>ShelterNeeds</code>.
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-100">
                <strong className="text-rose-800">4. Amazon S3:</strong> Direct photo uploads via short-lived Pre-Signed PUT URLs.
              </div>
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
                <strong className="text-indigo-800">5. Verified Auth + Auto-Backup:</strong> Google & Email-verified sign-in with automatic offline fallback.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
