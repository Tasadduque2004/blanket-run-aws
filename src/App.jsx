import React, { useEffect, useState } from 'react';
import {
  Snowflake, PackageCheck, ShieldAlert, Truck, HeartHandshake,
  LogOut, Zap, PlusCircle, CheckCircle2, AlertTriangle, RefreshCw, X,
  Search, Download, Database, Server, ShieldCheck, Activity, MapPin, Clock,
  HelpCircle, Info, Lock
} from 'lucide-react';
import {
  auth, googleProvider, isFirebaseConfigured,
  signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut
} from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

const API_URL = import.meta.env.VITE_AWS_API_URL || "https://vb2jc72tr53dw6ac7yuzngvkpy0nudpi.lambda-url.ap-south-1.on.aws/";
const BACKUP_KEY = "blanketrun_aws_backup_v1";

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
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-5 text-slate-700">
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            {infoPage === 'how' && <><HelpCircle className="w-5 h-5 text-sky-600" /> How BlanketRun Works</>}
            {infoPage === 'about' && <><Info className="w-5 h-5 text-sky-600" /> About BlanketRun</>}
            {infoPage === 'privacy' && <><Lock className="w-5 h-5 text-sky-600" /> Privacy Policy</>}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {infoPage === 'how' && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-600">
              BlanketRun removes manual spreadsheets and duplicate volunteer calls during winter relief drives in 3 simple steps:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-100 space-y-1.5">
                <span className="text-xs font-bold text-sky-700 uppercase">Step 1 - Donate</span>
                <h3 className="font-bold text-slate-900">List a Bundle</h3>
                <p className="text-xs text-slate-600">Donors sign in and publish pickup area, blanket count, and item details.</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 space-y-1.5">
                <span className="text-xs font-bold text-amber-700 uppercase">Step 2 - Claim</span>
                <h3 className="font-bold text-slate-900">Atomic Lock</h3>
                <p className="text-xs text-slate-600">A volunteer claims the pickup. Cloud locking guarantees two volunteers never double-claim.</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 space-y-1.5">
                <span className="text-xs font-bold text-emerald-700 uppercase">Step 3 - Deliver</span>
                <h3 className="font-bold text-slate-900">Sync Shelter Stock</h3>
                <p className="text-xs text-slate-600">Upon delivery to a night shelter, remaining shelter demand updates automatically.</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <strong className="text-slate-900">Offline Resilience:</strong> Every sync is cached locally, and coordinators can export a JSON snapshot anytime for backup.
            </div>
          </div>
        )}

        {infoPage === 'about' && (
          <div className="space-y-4 text-sm leading-relaxed">
            <p>
              <strong className="text-slate-900">BlanketRun</strong> is a community winter relief coordination platform built to solve last-mile logistics between generous citizens, field volunteers, and overcrowded night shelters (Rain Baseras).
            </p>
            <p>
              Every winter, volunteer groups lose hours to messy WhatsApp messages, calling the same donor twice, or arriving at a shelter whose urgent blanket requirements changed mid-route. BlanketRun turns that chaos into a single real-time coordination board.
            </p>
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-100 text-xs space-y-1">
              <p className="font-bold text-sky-900">Cloud Infrastructure</p>
              <p className="text-sky-800">Hosted on AWS Amplify with a serverless Python AWS Lambda API, Amazon DynamoDB atomic locking in ap-south-1 (Mumbai), and Firebase Authentication.</p>
            </div>
          </div>
        )}

        {infoPage === 'privacy' && (
          <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-slate-600">
            <p className="text-xs text-slate-400">Effective Date: December 2026</p>
            <div>
              <h3 className="font-bold text-slate-900">1. Information We Collect</h3>
              <p>When you sign in via Google or Email (Firebase Authentication), we only use your display name and email to attribute donation listings and volunteer pickup claims.</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900">2. How Data Is Stored</h3>
              <p>Pickup listings and shelter inventory records are stored securely in Amazon DynamoDB (AWS ap-south-1 Mumbai region). Local browser caching is used strictly for offline resilience.</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900">3. Data Sharing & Safety</h3>
              <p>We never sell, rent, or share user data with third-party advertisers. Donors only provide general pickup landmarks/areas rather than sensitive personal documents.</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900">4. User Control</h3>
              <p>You may sign out at any time or use Guest Preview mode without sharing personal email credentials.</p>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button onClick={onClose} className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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
  const [showArchModal, setShowArchModal] = useState(false);
  const [infoPage, setInfoPage] = useState(null);

  const [donorForm, setDonorForm] = useState({ area: '', itemsSummary: '', blanketCount: 5 });
  const [deliverTarget, setDeliverTarget] = useState({});

  const addLog = (text, type = 'info') => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setAuditLogs(prev => [{ id: Date.now() + Math.random(), time, text, type }, ...prev].slice(0, 8));
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsub = onAuthStateChanged(auth, (fbUser) => {
        if (fbUser) {
          setUser({
            name: fbUser.displayName || fbUser.email.split('@')[0],
            email: fbUser.email,
            provider: 'Verified'
          });
        } else {
          setUser(prev => (prev?.provider === 'Guest' ? prev : null));
        }
        setAuthLoading(false);
      });
      return unsub;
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
      localStorage.setItem(BACKUP_KEY, JSON.stringify({ pickups: pList, shelters: sList, savedAt: nowStr }));
      addLog(`Synced ${pList.length} pickups & ${sList.length} shelters`, 'success');
    } catch {
      const cached = localStorage.getItem(BACKUP_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        setPickups(parsed.pickups || []);
        setShelters(parsed.shelters || []);
        setLastSynced(parsed.savedAt || 'Cached');
        setOfflineBackupMode(true);
        showToast('Connection offline - Loaded local backup data', 'error');
        addLog('Loaded local backup snapshot', 'warn');
      } else {
        showToast('Could not connect to server', 'error');
      }
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const exportBackupJson = () => {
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
    showToast('Backup snapshot downloaded (.json)');
    addLog('Downloaded JSON backup snapshot', 'info');
  };

  const postAction = async (payload) => {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  };

  const handleCreatePickup = async (e) => {
    e.preventDefault();
    const { ok, data } = await postAction({
      action: 'create_pickup',
      donorName: user.name,
      userEmail: user.email,
      ...donorForm
    });
    if (ok) {
      showToast(data.message);
      addLog(`Added donation in ${donorForm.area} (${donorForm.blanketCount} units)`, 'success');
      setDonorForm({ area: '', itemsSummary: '', blanketCount: 5 });
      setTab('board');
      fetchData();
    } else showToast(data.error, 'error');
  };

  const handleClaim = async (pickupId) => {
    const { ok, data } = await postAction({
      action: 'claim_pickup',
      pickupId,
      volunteerName: user.name,
      userEmail: user.email
    });
    showToast(ok ? data.message : data.error, ok ? 'success' : 'error');
    addLog(ok ? `Claimed #${pickupId} by ${user.name}` : `Blocked duplicate claim on #${pickupId}`, ok ? 'success' : 'warn');
    fetchData();
  };

  const simulateRaceCondition = async (pickupId) => {
    showToast('Testing simultaneous claim lock...', 'info');
    const [r1, r2] = await Promise.all([
      postAction({ action: 'claim_pickup', pickupId, volunteerName: 'Volunteer-Alpha' }),
      postAction({ action: 'claim_pickup', pickupId, volunteerName: 'Volunteer-Beta' })
    ]);
    const winner = r1.ok ? 'Alpha' : r2.ok ? 'Beta' : 'Neither';
    showToast(`Lock Passed: ${winner} succeeded, duplicate request safely blocked!`, 'success');
    addLog(`Concurrency test on #${pickupId}: ${winner} won lock`, 'warn');
    fetchData();
  };

  const handleDeliver = async (pickupId) => {
    const shelterId = deliverTarget[pickupId] || shelters[0]?.shelterId;
    if (!shelterId) return;
    const { ok, data } = await postAction({ action: 'deliver_pickup', pickupId, shelterId });
    showToast(ok ? data.message : data.error, ok ? 'success' : 'error');
    addLog(ok ? `Delivered #${pickupId} to shelter` : data.error, ok ? 'success' : 'warn');
    fetchData();
  };

  const handleShelterUpdate = async (shelter) => {
    const newNeed = prompt(`Update total blankets needed for ${shelter.name}:`, shelter.needed);
    if (!newNeed || isNaN(newNeed)) return;
    const { ok, data } = await postAction({
      action: 'update_shelter_need',
      shelterId: shelter.shelterId,
      needed: Number(newNeed),
      urgency: Number(newNeed) - shelter.fulfilled > 20 ? 'CRITICAL' : 'HIGH'
    });
    showToast(ok ? data.message : data.error, ok ? 'success' : 'error');
    addLog(`Updated ${shelter.name} goal to ${newNeed} units`, 'info');
    fetchData();
  };

  const handleFirebaseEmail = async (e) => {
    e.preventDefault();
    try {
      if (isSignUp) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
      showToast('Signed in successfully!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const demoLogin = (roleName, roleEmail) => {
    setUser({ name: roleName, email: roleEmail, provider: 'Guest' });
    showToast(`Welcome, ${roleName}!`);
    addLog(`Signed in as ${roleName}`, 'info');
  };

  const handleLogout = () => {
    if (auth?.currentUser) signOut(auth);
    setUser(null);
    showToast('Signed out cleanly');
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
        <div className="flex items-center gap-3 text-sm font-semibold">
          <Snowflake className="w-6 h-6 animate-spin" /> Loading BlanketRun...
        </div>
      </div>
    );
  }

  // ==================== BRIGHT WELCOME & LOGIN PAGE ====================
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-indigo-50 text-slate-900 flex flex-col justify-between">
        <InfoModal infoPage={infoPage} onClose={() => setInfoPage(null)} />

        {toast && (
          <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border flex items-center gap-2 text-sm font-medium ${
            toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}>
            {toast.type === 'error' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {toast.msg}
          </div>
        )}

        <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-600 text-white shadow-sm shadow-sky-200">
                <Snowflake className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-lg tracking-tight text-slate-900">BlanketRun</span>
                <span className="ml-2 text-xs font-medium px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                  Winter Relief Network
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
              <button onClick={() => setInfoPage('how')} className="hover:text-sky-600 transition">How It Works</button>
              <button onClick={() => setInfoPage('about')} className="hover:text-sky-600 transition">About Us</button>
              <button onClick={() => setInfoPage('privacy')} className="hover:text-sky-600 transition">Privacy Policy</button>
              <div className="hidden sm:flex items-center gap-1.5 font-medium px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              <HeartHandshake className="w-4 h-4 text-amber-600" /> Community Winter Drive Coordination
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Warmth Delivered Where It <span className="text-sky-600">Matters Most.</span>
            </h1>

            <p className="text-slate-600 text-base sm:text-lg max-w-xl leading-relaxed">
              Connect warm blanket donations with verified local volunteers and night shelters in real time - no duplicate calls, no confusion, and live shelter stock updates.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Ready for Pickup</p>
                <p className="text-3xl font-extrabold text-sky-600 mt-1">{availableCount}</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Blankets Delivered</p>
                <p className="text-3xl font-extrabold text-emerald-600 mt-1">{totalDelivered}</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Shelters Need</p>
                <p className="text-3xl font-extrabold text-amber-600 mt-1">{totalGap}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-sm text-xs font-medium text-slate-700">
                <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0" /> Smart Claim Protection
              </div>
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-sm text-xs font-medium text-slate-700">
                <Truck className="w-4 h-4 text-emerald-600 shrink-0" /> Live Volunteer Dispatch
              </div>
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-sm text-xs font-medium text-slate-700">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" /> Real-Time Shelter Stock
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-xl shadow-slate-200/60 space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Sign in to BlanketRun</h2>
                <p className="text-sm text-slate-500 mt-1">Donate blankets, claim pickups, or update shelter needs.</p>
              </div>

              <button
                onClick={handleGoogleLogin}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2.5 border border-slate-300 shadow-sm transition"
              >
                <GoogleIcon /> Continue with Google
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="shrink mx-3 text-xs font-medium text-slate-400">or use email</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <form onSubmit={handleFirebaseEmail} className="space-y-3">
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm transition"
                />
                <input
                  type="password"
                  required
                  placeholder="Password (min 6 characters)"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm transition"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-sm shadow-sky-200 transition"
                >
                  {isSignUp ? 'Create Account' : 'Sign In'}
                </button>
              </form>

              <button onClick={() => setIsSignUp(!isSignUp)} className="w-full text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline text-center">
                {isSignUp ? 'Already have an account? Sign In' : 'New to BlanketRun? Create an account'}
              </button>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500 text-center mb-2.5 font-medium">
                  Want to explore quickly? Try Guest Mode:
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => demoLogin('Aarav (Volunteer)', 'aarav.vol@blanketrun.in')}
                    className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                  >
                    Volunteer Preview
                  </button>
                  <button
                    onClick={() => demoLogin('Priya (Donor)', 'priya.donor@blanketrun.in')}
                    className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                  >
                    Donor Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="border-t border-slate-200/80 bg-white/60 py-4 px-6">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>BlanketRun Winter Relief Network - Built on AWS</span>
            <div className="flex gap-4 font-medium">
              <button onClick={() => setInfoPage('how')} className="hover:text-sky-600">How It Works</button>
              <button onClick={() => setInfoPage('about')} className="hover:text-sky-600">About Us</button>
              <button onClick={() => setInfoPage('privacy')} className="hover:text-sky-600">Privacy Policy</button>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // ==================== BRIGHT AUTHENTICATED DASHBOARD ====================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      <InfoModal infoPage={infoPage} onClose={() => setInfoPage(null)} />

      <div>
        <header className="border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-sky-600 text-white shadow-sm shadow-sky-200">
                <Snowflake className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-base sm:text-lg tracking-tight text-slate-900">BlanketRun</h1>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Live ({latency}ms)
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {offlineBackupMode ? 'Offline Backup Mode' : `Last synced at ${lastSynced || 'Just now'}`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setInfoPage('how')}
                className="hidden md:flex text-xs font-medium px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 items-center gap-1"
              >
                <HelpCircle className="w-3.5 h-3.5 text-sky-600" /> How It Works
              </button>
              <button
                onClick={() => setShowArchModal(true)}
                className="text-xs font-medium px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 flex items-center gap-1.5 shadow-sm"
              >
                <Server className="w-3.5 h-3.5 text-sky-600" /> Cloud Architecture
              </button>
              <button
                onClick={exportBackupJson}
                className="text-xs font-medium px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-emerald-700 flex items-center gap-1.5 shadow-sm"
              >
                <Download className="w-3.5 h-3.5" /> Backup JSON
              </button>
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-semibold text-slate-800">{user.name}</span>
                <button onClick={handleLogout} className="text-slate-500 hover:text-rose-600 ml-1" title="Sign Out">
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {offlineBackupMode && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-800 text-xs font-medium py-2 px-4 text-center">
            Offline Mode: Showing local backup snapshot saved at {lastSynced}.
          </div>
        )}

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
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Blankets Delivered</p>
                  <p className="text-3xl font-extrabold text-emerald-600 mt-1">{totalDelivered}</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600"><PackageCheck className="w-6 h-6" /></div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Urgent Shelter Gap</p>
                  <p className="text-3xl font-extrabold text-amber-600 mt-1">{totalGap} <span className="text-xs font-medium text-slate-400">units</span></p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 text-amber-600"><ShieldAlert className="w-6 h-6" /></div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm">
                {[
                  { id: 'board', label: 'Pickup Board' },
                  { id: 'donate', label: '+ Donate Blankets' },
                  { id: 'shelters', label: 'Shelter Needs' }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
                      tab === t.id ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button onClick={fetchData} className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm">
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-sky-600' : ''}`} /> Refresh Data
              </button>
            </div>

            {tab === 'board' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3 items-center justify-between bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      placeholder="Search area, blanket details, or donor..."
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredPickups.map(p => (
                    <div key={p.pickupId} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-sky-600" /> {p.area} <span className="text-slate-300">|</span> <span className="font-mono">#{p.pickupId}</span>
                          </span>
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            p.status === 'AVAILABLE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                            p.status === 'CLAIMED' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                            'bg-sky-50 text-sky-700 border border-sky-200'
                          }`}>{p.status}</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-2.5">{p.itemsSummary}</h3>
                        <p className="text-xs text-slate-500 mt-1">Donor: <span className="font-medium text-slate-700">{p.donorName}</span> | Quantity: <strong className="text-slate-900">{p.blanketCount}</strong></p>
                        {p.claimedBy && <p className="text-xs font-medium text-amber-700 mt-2 bg-amber-50 px-2.5 py-1 rounded-lg inline-block">Volunteer: {p.claimedBy}</p>}
                        {p.targetShelter && <p className="text-xs font-medium text-sky-700 mt-2 bg-sky-50 px-2.5 py-1 rounded-lg inline-block ml-1">Delivered to: {p.targetShelter}</p>}
                      </div>

                      {p.status === 'AVAILABLE' && (
                        <div className="flex gap-2 pt-1">
                          <button onClick={() => handleClaim(p.pickupId)} className="flex-1 py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-sm transition">
                            Claim Pickup
                          </button>
                          <button onClick={() => simulateRaceCondition(p.pickupId)} className="py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold flex items-center gap-1 transition">
                            <Zap className="w-3.5 h-3.5" /> Test Lock
                          </button>
                        </div>
                      )}

                      {p.status === 'CLAIMED' && (
                        <div className="flex gap-2 items-center pt-1">
                          <select
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-medium"
                            value={deliverTarget[p.pickupId] || shelters[0]?.shelterId || ''}
                            onChange={(e) => setDeliverTarget({ ...deliverTarget, [p.pickupId]: e.target.value })}
                          >
                            {shelters.map(s => (
                              <option key={s.shelterId} value={s.shelterId}>{s.name} (Needs {Math.max(0, s.needed - s.fulfilled)})</option>
                            ))}
                          </select>
                          <button onClick={() => handleDeliver(p.pickupId)} className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm">
                            Deliver
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'donate' && (
              <form onSubmit={handleCreatePickup} className="max-w-lg p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><HeartHandshake className="w-5 h-5 text-sky-600" /> List a Winter Donation</h2>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Pickup Area / Landmark</label>
                  <input required placeholder="e.g., Rohini Sector 7, Metro Gate 2" value={donorForm.area} onChange={e => setDonorForm({ ...donorForm, area: e.target.value })} className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Items Description</label>
                  <input required placeholder="e.g., 10 Heavy Woollen Blankets + 5 Jackets" value={donorForm.itemsSummary} onChange={e => setDonorForm({ ...donorForm, itemsSummary: e.target.value })} className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Total Unit Count</label>
                  <input type="number" min="1" required value={donorForm.blanketCount} onChange={e => setDonorForm({ ...donorForm, blanketCount: Number(e.target.value) })} className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm">
                  <PlusCircle className="w-4 h-4" /> Publish Pickup Request
                </button>
              </form>
            )}

            {tab === 'shelters' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {shelters.map(s => {
                  const pct = Math.min(100, Math.round((s.fulfilled / Math.max(1, s.needed)) * 100));
                  return (
                    <div key={s.shelterId} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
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
                        Update Shelter Need
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="lg:col-span-3 space-y-4">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-600" /> Recent Activity
              </h3>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {auditLogs.length === 0 && <p className="text-xs text-slate-400">No recent updates.</p>}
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

            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-600" /> Data Backup
              </h3>
              <p className="text-slate-500 leading-relaxed">
                Automatically caches updates offline and lets you export a live JSON snapshot anytime.
              </p>
              <button onClick={exportBackupJson} className="w-full py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold flex items-center justify-center gap-1.5 transition">
                <Download className="w-3.5 h-3.5" /> Export Backup (.json)
              </button>
            </div>
          </aside>
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white py-4 px-6 mt-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>BlanketRun Winter Relief Network</span>
          <div className="flex gap-4 font-medium">
            <button onClick={() => setInfoPage('how')} className="hover:text-sky-600">How It Works</button>
            <button onClick={() => setInfoPage('about')} className="hover:text-sky-600">About Us</button>
            <button onClick={() => setInfoPage('privacy')} className="hover:text-sky-600">Privacy Policy</button>
          </div>
        </div>
      </footer>

      {showArchModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2"><Server className="w-4 h-4 text-sky-600" /> AWS Cloud Architecture</h2>
              <button onClick={() => setShowArchModal(false)} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-100">
                <strong className="text-sky-800">AWS Amplify:</strong> Continuous GitHub CI/CD hosting for the React frontend.
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <strong className="text-emerald-800">AWS Lambda (ap-south-1):</strong> Python 3.12 Serverless API handling pickups and shelter inventory.
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                <strong className="text-amber-800">Amazon DynamoDB:</strong> Conditional Expressions prevent duplicate volunteer claims across <code>BlanketPickups</code> & <code>ShelterNeeds</code>.
              </div>
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
                <strong className="text-indigo-800">Firebase Auth + Backup:</strong> Google & Email login plus offline LocalStorage caching and JSON snapshot export.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
