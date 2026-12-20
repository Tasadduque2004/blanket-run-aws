import React, { useEffect, useState } from 'react';
import {
  Snowflake, PackageCheck, ShieldAlert, Truck, HeartHandshake,
  LogOut, Zap, PlusCircle, CheckCircle2, AlertTriangle, RefreshCw, X,
  Search, Download, ShieldCheck, MapPin, Clock,
  HelpCircle, Info, Lock, Camera, KeyRound, MoreVertical, Settings, Trash2, Copy,
  Eye, EyeOff, ArrowLeft, MailCheck, ArrowRight, Building2, Gift, ClipboardCheck,
  Phone, Navigation, LocateFixed, Check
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

function mapsUrl(query, lat, lng) {
  if (lat && lng) return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function timeAgo(ts) {
  if (!ts) return 'Just now';
  const diff = Math.max(1, Math.floor(Date.now() / 1000) - Number(ts));
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function LifecycleStepper({ status }) {
  const step = status === 'DELIVERED' ? 3 : status === 'CLAIMED' ? 2 : 1;
  const steps = [
    { num: 1, label: 'Listed' },
    { num: 2, label: 'Claimed' },
    { num: 3, label: 'Delivered' }
  ];
  return (
    <div className="flex items-center gap-1.5 pt-2">
      {steps.map((s, idx) => {
        const done = step >= s.num;
        return (
          <React.Fragment key={s.num}>
            <div className="flex items-center gap-1">
              <span className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${
                done ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-400 border border-slate-200'
              }`}>
                {done ? <Check className="w-2.5 h-2.5" /> : s.num}
              </span>
              <span className={`text-[11px] font-semibold ${done ? 'text-slate-800' : 'text-slate-400'}`}>
                {s.label}
              </span>
            </div>
            {idx < 2 && <div className={`flex-1 h-0.5 rounded-full ${step > s.num ? 'bg-sky-600' : 'bg-slate-200'}`} />}
          </React.Fragment>
        );
      })}
    </div>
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
              <p className="text-sm text-slate-600 leading-relaxed">Enter pickup area, address (or Live GPS), and mobile number. Only you see the 4-digit OTP PIN.</p>
            </div>
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-100 space-y-2">
              <span className="text-xs font-bold text-amber-700 uppercase">Step 02</span>
              <h3 className="font-bold text-slate-900 text-base">Claim & Navigate</h3>
              <p className="text-sm text-slate-600 leading-relaxed">Volunteer claims the bundle with atomic locking, unlocking full address, Google Maps pin, and donor phone.</p>
            </div>
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 space-y-2">
              <span className="text-xs font-bold text-emerald-700 uppercase">Step 03</span>
              <h3 className="font-bold text-slate-900 text-base">OTP Verified Delivery</h3>
              <p className="text-sm text-slate-600 leading-relaxed">Volunteer enters the donor's 4-digit OTP PIN and optionally uploads shelter photo proof to update stock live.</p>
            </div>
          </div>
        )}

        {infoPage === 'about' && (
          <div className="space-y-4 text-base leading-relaxed text-slate-600">
            <p>
              <strong className="text-slate-900">BlanketRun</strong> is a winter relief coordination platform built to connect generous donors, field volunteers, and local night shelters with real-time transparency and privacy.
            </p>
            <p>
              Public listings only display general neighborhood areas. Exact pickup addresses, GPS pins, phone numbers, and 4-digit OTP handoff verification keep every donation accountable.
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <strong className="text-slate-900">Cloud Infrastructure:</strong> Hosted on AWS Amplify with serverless AWS Lambda (Python 3.12), Amazon DynamoDB atomic locking, Amazon S3 pre-signed photo uploads, Amazon CloudWatch logs, and Firebase Authentication.
            </div>
          </div>
        )}

        {infoPage === 'privacy' && (
          <div className="space-y-4 text-sm leading-relaxed text-slate-600">
            <p className="text-xs text-slate-400">Effective Date: December 2026</p>
            <div>
              <h3 className="font-bold text-slate-900 text-base">1. Address, GPS & OTP Protection</h3>
              <p>Exact pickup addresses, GPS coordinates, and phone numbers are masked publicly and shared only with the assigned volunteer. Your 4-digit OTP PIN stays private to you until handoff.</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">2. Verified Accounts</h3>
              <p>Authentication requires a verified Google or Email account. User details are never sold or shared with third-party advertisers.</p>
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

  const [tab, setTab] = useState('available');
  const [pickups, setPickups] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offlineBackupMode, setOfflineBackupMode] = useState(false);
  const [lastSynced, setLastSynced] = useState('');
  const [toast, setToast] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [raceResult, setRaceResult] = useState(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [cardMenuId, setCardMenuId] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [infoPage, setInfoPage] = useState(null);

  const [settings, setSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || { defaultArea: '', offlineCache: true, roleMode: 'ALL' };
    } catch {
      return { defaultArea: '', offlineCache: true, roleMode: 'ALL' };
    }
  });

  const [donorForm, setDonorForm] = useState({ area: '', fullAddress: '', lat: '', lng: '', donorPhone: '', itemsSummary: '', blanketCount: 5 });
  const [shelterForm, setShelterForm] = useState({ name: '', area: '', address: '', lat: '', lng: '', needed: 25, urgency: 'HIGH' });
  const [locating, setLocating] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deliverTarget, setDeliverTarget] = useState({});
  const [deliverPin, setDeliverPin] = useState({});
  const [deliverPhoto, setDeliverPhoto] = useState({});
  const [deliveringId, setDeliveringId] = useState('');

  const navigate = (patch) => {
    const next = {
      tab: patch.tab !== undefined ? patch.tab : tab,
      infoPage: patch.infoPage !== undefined ? patch.infoPage : infoPage,
      showSettings: patch.showSettings !== undefined ? patch.showSettings : showSettings,
    };
    setTab(next.tab);
    setInfoPage(next.infoPage);
    setShowSettings(next.showSettings);
    setStatusFilter('ALL');
    window.history.pushState(next, '');
  };

  const closeOverlay = () => {
    if (window.history.state && (window.history.state.infoPage || window.history.state.showSettings)) {
      window.history.back();
    } else {
      setInfoPage(null);
      setShowSettings(false);
    }
  };

  useEffect(() => {
    window.history.replaceState({ tab: 'available', infoPage: null, showSettings: false }, '');
    const onPopState = (e) => {
      const st = e.state || { tab: 'available', infoPage: null, showSettings: false };
      setTab(st.tab || 'available');
      setInfoPage(st.infoPage || null);
      setShowSettings(Boolean(st.showSettings));
      setMenuOpen(false);
      setCardMenuId(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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
              email: fbUser.email.toLowerCase()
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

  const getAuthHeaders = async () => {
    const token = auth?.currentUser ? await auth.currentUser.getIdToken() : '';
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(API_URL, { headers: authHeaders });
      if (!res.ok) throw new Error('API Error');
      const data = await res.json();
      const pList = data.pickups || [];
      const sList = data.shelters || [];
      setPickups(pList);
      setShelters(sList);
      setOfflineBackupMode(false);
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSynced(nowStr);
      if (settings.offlineCache) {
        localStorage.setItem(BACKUP_KEY, JSON.stringify({ pickups: pList, shelters: sList, savedAt: nowStr }));
      }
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

  useEffect(() => {
    if (!user?.email) return;
    fetchData(user.email);
    const id = setInterval(() => {
      getAuthHeaders().then(h => fetch(API_URL, { headers: h }))
        .then(r => r.ok ? r.json() : null)
        .then(d => {
          if (d) {
            setPickups(d.pickups || []);
            setShelters(d.shelters || []);
            setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
          }
        }).catch(() => {});
    }, 15000);
    return () => clearInterval(id);
  }, [user?.email]);

  const fillLiveLocation = (target) => {
    if (!navigator.geolocation) {
      return showToast('Geolocation is not supported by your browser.', 'error');
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        let areaText = 'Current Location';
        let addressText = `GPS: ${lat}, ${lng}`;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
          const geo = await res.json();
          const a = geo.address || {};
          const hood = a.suburb || a.neighbourhood || a.city_district || a.town || a.city || '';
          const city = a.city || a.state_district || a.state || '';
          areaText = [hood, city].filter(Boolean).join(', ') || 'Detected Location';
          addressText = geo.display_name || addressText;
        } catch {}

        if (target === 'donor') {
          setDonorForm(f => ({ ...f, area: areaText, fullAddress: addressText, lat, lng }));
        } else {
          setShelterForm(f => ({ ...f, area: areaText, address: addressText, lat, lng }));
        }
        setLocating(false);
        showToast('Live GPS location detected!');
      },
      () => {
        setLocating(false);
        showToast('Location permission denied. Please enter address manually.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const saveSettings = (next) => {
    setSettings(next);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    if (next.defaultArea && !donorForm.area) {
      setDonorForm(f => ({ ...f, area: next.defaultArea }));
    }
    if (next.roleMode === 'DONOR' && (tab === 'available' || tab === 'my-claims')) {
      navigate({ tab: 'my-donations' });
    } else if (next.roleMode === 'VOLUNTEER' && tab === 'my-donations') {
      navigate({ tab: 'available' });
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
  };

  const postAction = async (payload) => {
    const t0 = performance.now();
    const authHeaders = await getAuthHeaders();
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    return { ok: res.ok, status: res.status, ms: Math.round(performance.now() - t0), data };
  };

  const uploadToS3 = async (file) => {
    const { ok, data } = await postAction({
      action: 'get_upload_url',
      fileName: file.name,
      contentType: file.type || 'image/jpeg'
    });
    if (ok && data.uploadUrl) {
      const putRes = await fetch(data.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'image/jpeg' },
        body: file
      });
      if (putRes.ok) return data.publicUrl;
    }
    return '';
  };

  const handleCreatePickup = async (e) => {
    e.preventDefault();
    let phoneDigits = donorForm.donorPhone.replace(/\D/g, '');
    if (phoneDigits.length === 12 && phoneDigits.startsWith('91')) phoneDigits = phoneDigits.slice(2);
    if (!/^[6-9]\d{9}$/.test(phoneDigits) || new Set(phoneDigits).size === 1) {
      return showToast('Enter a valid 10-digit Indian mobile number (starting with 6-9).', 'error');
    }

    let photoUrl = '';
    if (photoFile) {
      setUploadingPhoto(true);
      try {
        photoUrl = await uploadToS3(photoFile);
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
      setDonorForm({ area: settings.defaultArea || '', fullAddress: '', lat: '', lng: '', donorPhone: '', itemsSummary: '', blanketCount: 5 });
      setPhotoFile(null);
      navigate({ tab: 'my-donations' });
      fetchData();
    } else showToast(data.error, 'error');
  };

  const handleDeletePickup = async (pickupId) => {
    setCardMenuId(null);
    const { ok, data } = await postAction({ action: 'delete_pickup', pickupId, userEmail: user.email });
    showToast(ok ? data.message : data.error, ok ? 'success' : 'error');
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
    if (ok) navigate({ tab: 'my-claims' });
    fetchData();
  };

  const simulateRaceCondition = async (pickupId) => {
    setCardMenuId(null);
    showToast('Testing simultaneous claim protection...', 'info');
    const [r1, r2] = await Promise.all([
      postAction({ action: 'claim_pickup', pickupId, volunteerLabel: 'Volunteer-Alpha' }),
      postAction({ action: 'claim_pickup', pickupId, volunteerLabel: 'Volunteer-Beta' })
    ]);
    setRaceResult({
      pickupId,
      alpha: { status: r1.status, ok: r1.ok, ms: r1.ms, msg: r1.data.message || r1.data.error },
      beta: { status: r2.status, ok: r2.ok, ms: r2.ms, msg: r2.data.message || r2.data.error }
    });
    fetchData();
  };

  const sortedShelters = [...shelters].sort((a, b) => (b.needed - b.fulfilled) - (a.needed - a.fulfilled));
  const topPriorityShelterId = sortedShelters[0]?.shelterId;

  const handleDeliver = async (pickupId) => {
    const shelterId = deliverTarget[pickupId] || topPriorityShelterId || shelters[0]?.shelterId;
    if (!shelterId) return showToast('Register a shelter in Night Shelters first.', 'error');
    const pin = (deliverPin[pickupId] || '').trim();
    if (!/^\d{4}$/.test(pin)) {
      return showToast('Enter the 4-digit OTP PIN from the donor to verify delivery.', 'error');
    }

    setDeliveringId(pickupId);
    let deliveryPhotoUrl = '';
    const dFile = deliverPhoto[pickupId];
    if (dFile) {
      try {
        deliveryPhotoUrl = await uploadToS3(dFile);
      } catch {
        showToast('Delivery photo skipped, verifying OTP...', 'error');
      }
    }

    const { ok, data } = await postAction({
      action: 'deliver_pickup',
      pickupId,
      shelterId,
      handoffPin: pin,
      deliveryPhotoUrl,
      userEmail: user.email
    });
    setDeliveringId('');
    showToast(ok ? data.message : data.error, ok ? 'success' : 'error');
    if (ok) {
      setDeliverPin(prev => ({ ...prev, [pickupId]: '' }));
      setDeliverPhoto(prev => ({ ...prev, [pickupId]: null }));
      fetchData();
    }
  };

  const handleCreateShelter = async (e) => {
    e.preventDefault();
    const { ok, data } = await postAction({ action: 'create_shelter', ...shelterForm });
    if (ok) {
      showToast(data.message);
      setShelterForm({ name: '', area: '', address: '', lat: '', lng: '', needed: 25, urgency: 'HIGH' });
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
    fetchData();
  };

  const handleFirebaseAuth = async (e) => {
    e.preventDefault();
    try {
      if (isSignUp) {
        if (password !== confirmPassword) return showToast('Passwords do not match!', 'error');
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (fullName.trim()) await updateProfile(cred.user, { displayName: fullName.trim() });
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
        email: auth.currentUser.email.toLowerCase()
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
    setMenuOpen(false);
    setPendingVerifyEmail('');
    if (auth?.currentUser) signOut(auth);
    setUser(null);
    showToast('Signed out');
  };

  const availablePickups = pickups.filter(p => p.status === 'AVAILABLE');
  const myDonations = pickups.filter(p => p.isOwner);
  const myClaims = pickups.filter(p => p.isClaimer);

  const activeList = tab === 'available' ? availablePickups : tab === 'my-donations' ? myDonations : myClaims;
  const filteredList = activeList.filter(p => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || p.area?.toLowerCase().includes(q) || p.itemsSummary?.toLowerCase().includes(q);
    const matchesStatus = tab === 'available' || statusFilter === 'ALL' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalGap = shelters.reduce((s, sh) => s + Math.max(0, sh.needed - sh.fulfilled), 0);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sky-600">
        <div className="flex items-center gap-3 text-base font-semibold">
          <Snowflake className="w-6 h-6 animate-spin" /> Loading BlanketRun...
        </div>
      </div>
    );
  }

  // ==================== VISITOR LANDING PAGE ====================
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-slate-50 bg-grid text-slate-900 flex flex-col justify-between relative overflow-hidden">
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
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7 space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-sm font-semibold shadow-sm">
                <HeartHandshake className="w-4 h-4 text-amber-600" /> Real-Time Winter Drive Coordination
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
                Warmth Delivered Where It <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-indigo-600">Matters Most.</span>
              </h1>

              <p className="text-slate-600 text-lg sm:text-xl max-w-2xl leading-relaxed">
                Connect warm blanket donations with verified field volunteers and night shelters using live GPS pickup pinning, OTP-verified handoffs, and live shelter stock sync.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-5 rounded-2xl bg-white/95 border border-slate-200 shadow-sm hover:shadow-md transition space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Atomic Claim Lock</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">Prevents two volunteers from claiming the same pickup bundle simultaneously.</p>
                </div>
                <div className="p-5 rounded-2xl bg-white/95 border border-slate-200 shadow-sm hover:shadow-md transition space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">OTP & Photo Proof</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">4-digit donor OTP verification and cloud photo proof confirm every real delivery.</p>
                </div>
                <div className="p-5 rounded-2xl bg-white/95 border border-slate-200 shadow-sm hover:shadow-md transition space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Navigation className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Live GPS & Maps</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">Exact address, phone, and Google Maps pin unlock only for the assigned volunteer.</p>
                </div>
              </div>
            </div>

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
                  Share pickup area, exact address (or Live GPS), phone, and blanket count. You receive a private 4-digit OTP PIN for handoff verification.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-lg transition space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-amber-100 bg-amber-500 px-3.5 py-1.5 rounded-2xl">02</span>
                  <Zap className="w-7 h-7 text-amber-500" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Volunteers Claim & Navigate</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Atomic locking assigns one volunteer, unlocking exact address, 1-click Google Maps pin, and donor phone.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-lg transition space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-emerald-100 bg-emerald-600 px-3.5 py-1.5 rounded-2xl">03</span>
                  <Building2 className="w-7 h-7 text-emerald-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Verify OTP & Sync Shelter</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Volunteer enters the donor's 4-digit OTP PIN and delivers to the priority night shelter, updating stock automatically.
                </p>
              </div>
            </div>
          </section>

          <section className="pt-8 border-t border-slate-200/80 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600">Community Roles</span>
              <h2 className="text-3xl font-extrabold text-slate-900">Built for Everyone in the Drive</h2>
              <p className="text-base text-slate-600">
                Dedicated private views for donors, field volunteers, and night shelter teams.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">For Donors</span>
                <h3 className="text-lg font-bold text-slate-900">Trackable Giving</h3>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-4">
                  <li>1-click Live GPS Location auto-fill</li>
                  <li>Exact address & phone stay hidden from strangers</li>
                  <li>Private 4-digit OTP PIN ensures authentic handoffs</li>
                </ul>
              </div>

              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">For Volunteers</span>
                <h3 className="text-lg font-bold text-slate-900">Zero Wasted Trips</h3>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-4">
                  <li>Claim available bundles with instant cloud locking</li>
                  <li>1-click Google Maps route & Call Donor after claim</li>
                  <li>Verify donor OTP & attach optional shelter drop-off photo</li>
                </ul>
              </div>

              <div className="p-7 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">For Shelters</span>
                <h3 className="text-lg font-bold text-slate-900">Live Stock Accuracy</h3>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-4">
                  <li>Register your Rain Basera with Live GPS pin</li>
                  <li>Update urgent requirements mid-drive anytime</li>
                  <li>Watch fulfilled counts increment automatically on delivery</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="pt-8 border-t border-slate-200/80 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600">Trust & Reliability</span>
              <h2 className="text-3xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-base text-slate-900">How does the 4-digit OTP delivery verification work?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Only the donor sees the 4-digit OTP PIN in My Donations. When the volunteer picks up the blankets, the donor shares the PIN so the volunteer can verify and complete the delivery.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-base text-slate-900">How are duplicate donor calls prevented?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  When a volunteer clicks Claim Pickup, a conditional lock marks the bundle as claimed atomically. Any second concurrent request is immediately rejected.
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

  // ==================== EXECUTIVE TOP-NAV SAAS WORKSPACE ====================
  const allNavItems = [
    { id: 'available', label: 'Available Pickups', icon: Truck, badge: availablePickups.length, roles: ['ALL', 'VOLUNTEER'] },
    { id: 'my-donations', label: 'My Donations', icon: Gift, badge: myDonations.length, roles: ['ALL', 'DONOR'] },
    { id: 'my-claims', label: 'My Deliveries', icon: ClipboardCheck, badge: myClaims.length, roles: ['ALL', 'VOLUNTEER'] },
    { id: 'shelters', label: 'Night Shelters', icon: Building2, badge: shelters.length, roles: ['ALL', 'VOLUNTEER', 'SHELTER'] }
  ];
  const navItems = allNavItems.filter(item => item.roles.includes(settings.roleMode || 'ALL'));

  const pageTitle =
    tab === 'available' ? 'Available Pickups' :
    tab === 'my-donations' ? 'My Donations' :
    tab === 'my-claims' ? 'My Deliveries' :
    tab === 'donate' ? 'Post a New Donation' : 'Night Shelters';

  const pageDesc =
    tab === 'available' ? 'Open bundles ready to be claimed by a volunteer. Exact address, phone, and OTP stay private until claimed.' :
    tab === 'my-donations' ? 'Track your listed donations and share your private 4-digit OTP PIN with the volunteer at handoff.' :
    tab === 'my-claims' ? 'Pickups you claimed. Navigate with Google Maps, collect from donor, and enter the donor OTP PIN to deliver.' :
    tab === 'donate' ? 'Enter pickup details or tap Live Location (GPS). Kept private until a volunteer accepts your bundle.' :
    'Monitor registered night shelters, open directions in Google Maps, and update winter blanket needs.';

  const contributionTab = myDonations.length === 0 && myClaims.length > 0 ? 'my-claims' : 'my-donations';
  const userInitial = (user.name || 'U')[0].toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      <InfoModal infoPage={infoPage} onClose={closeOverlay} />

      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-xl border flex items-center gap-2.5 text-sm font-semibold ${
          toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
        }`}>
          {toast.type === 'error' ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
          {toast.msg}
        </div>
      )}

      <div>
        <header className="bg-white/95 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-3.5 pb-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sm">
                <Snowflake className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-lg tracking-tight text-slate-900">BlanketRun</span>
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {offlineBackupMode ? 'Offline Cache' : `Synced ${lastSynced || 'Now'}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 relative">
              <button
                onClick={() => fetchData()}
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm transition"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-sky-600' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              {tab !== 'donate' && (
                <button
                  onClick={() => navigate({ tab: 'donate' })}
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white shadow-sm transition"
                >
                  <PlusCircle className="w-4 h-4" /> Post Donation
                </button>
              )}

              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-700 transition"
                title="Account & Settings"
              >
                <span className="w-6 h-6 rounded-lg bg-sky-600 text-white text-xs font-bold flex items-center justify-center">
                  {userInitial}
                </span>
                <span className="hidden md:inline text-xs font-bold text-slate-800 max-w-[110px] truncate">{user.name}</span>
                <MoreVertical className="w-4 h-4 text-slate-500" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-12 w-60 rounded-2xl bg-white border border-slate-200 shadow-2xl py-2 z-50 text-sm font-medium text-slate-700">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="font-bold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-400 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { setMenuOpen(false); navigate({ showSettings: true }); }}
                    className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center gap-3"
                  >
                    <Settings className="w-4 h-4 text-slate-500" /> Settings & Roles
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); navigate({ infoPage: 'how' }); }}
                    className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center gap-3"
                  >
                    <HelpCircle className="w-4 h-4 text-sky-600" /> How It Works
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); navigate({ infoPage: 'about' }); }}
                    className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center gap-3"
                  >
                    <Info className="w-4 h-4 text-indigo-600" /> About & Cloud Info
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-3"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center gap-1 overflow-x-auto">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate({ tab: item.id })}
                  className={`shrink-0 flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition ${
                    active
                      ? 'border-sky-600 text-sky-700 bg-sky-50/50 rounded-t-lg'
                      : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-t-lg'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-sky-600' : 'text-slate-400'}`} />
                  {item.label}
                  <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                    active ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        <main className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{pageTitle}</h1>
              <p className="text-sm text-slate-500 mt-1">{pageDesc}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button onClick={() => navigate({ tab: 'available' })} className={`text-left p-5 rounded-2xl bg-white border shadow-sm flex items-center justify-between transition cursor-pointer ${tab === 'available' ? 'border-sky-400 ring-1 ring-sky-200' : 'border-slate-200 hover:border-sky-300 hover:shadow-md'}`}>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Open Pickups</p>
                <p className="text-3xl font-extrabold text-sky-600 mt-1">{availablePickups.length}</p>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5">Available for volunteer claim</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-sky-50 text-sky-600"><Truck className="w-6 h-6" /></div>
            </button>
            <button onClick={() => navigate({ tab: contributionTab })} className={`text-left p-5 rounded-2xl bg-white border shadow-sm flex items-center justify-between transition cursor-pointer ${(tab === 'my-donations' || tab === 'my-claims') ? 'border-emerald-400 ring-1 ring-emerald-200' : 'border-slate-200 hover:border-emerald-300 hover:shadow-md'}`}>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">My Contributions</p>
                <p className="text-3xl font-extrabold text-emerald-600 mt-1">{myDonations.length + myClaims.length}</p>
                <p className="text-[11px] font-medium text-slate-500 mt-0.5">{myDonations.length} Donated | {myClaims.length} Claimed</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-600"><PackageCheck className="w-6 h-6" /></div>
            </button>
            <button onClick={() => navigate({ tab: 'shelters' })} className={`text-left p-5 rounded-2xl bg-white border shadow-sm flex items-center justify-between transition cursor-pointer ${tab === 'shelters' ? 'border-amber-400 ring-1 ring-amber-200' : 'border-slate-200 hover:border-amber-300 hover:shadow-md'}`}>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Shelter Shortfall</p>
                <p className="text-3xl font-extrabold text-amber-600 mt-1">{totalGap} <span className="text-xs font-medium text-slate-400">units</span></p>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5">Across {shelters.length} registered shelters</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-amber-50 text-amber-600"><ShieldAlert className="w-6 h-6" /></div>
            </button>
          </div>

          {raceResult && (
            <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-indigo-600" /> Simultaneous Claim Lock Test (#{raceResult.pickupId})
                </h3>
                <button onClick={() => setRaceResult(null)} className="text-indigo-500 hover:text-indigo-800"><X className="w-5 h-5" /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className={`p-4 rounded-xl border ${raceResult.alpha.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                  <div className="flex justify-between font-bold">
                    <span>Volunteer Request A</span>
                    <span>HTTP {raceResult.alpha.status} ({raceResult.alpha.ms}ms)</span>
                  </div>
                  <p className="mt-1 text-xs">{raceResult.alpha.msg}</p>
                </div>
                <div className={`p-4 rounded-xl border ${raceResult.beta.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                  <div className="flex justify-between font-bold">
                    <span>Volunteer Request B</span>
                    <span>HTTP {raceResult.beta.status} ({raceResult.beta.ms}ms)</span>
                  </div>
                  <p className="mt-1 text-xs">{raceResult.beta.msg}</p>
                </div>
              </div>
            </div>
          )}

          {(tab === 'available' || tab === 'my-donations' || tab === 'my-claims') && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    placeholder="Filter by neighborhood or item..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-sm focus:border-sky-500 outline-none shadow-sm"
                  />
                </div>

                {(tab === 'my-donations' || tab === 'my-claims') && (
                  <div className="flex flex-wrap gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                    {['ALL', 'AVAILABLE', 'CLAIMED', 'DELIVERED'].map(st => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          statusFilter === st ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {loading && pickups.length === 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[1, 2].map(n => (
                    <div key={n} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 animate-pulse">
                      <div className="h-4 bg-slate-100 rounded w-1/2" />
                      <div className="h-36 bg-slate-100 rounded-2xl" />
                      <div className="h-5 bg-slate-100 rounded w-2/3" />
                      <div className="h-10 bg-slate-100 rounded-xl" />
                    </div>
                  ))}
                </div>
              ) : filteredList.length === 0 ? (
                <div className="p-14 text-center rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto">
                    <PackageCheck className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {tab === 'available' ? 'No open pickups right now' : tab === 'my-donations' ? 'No donations match this view' : 'No claimed deliveries match this view'}
                  </h3>
                  <p className="text-sm text-slate-500 max-w-md mx-auto">
                    {tab === 'my-claims'
                      ? 'Browse Available Pickups to claim a bundle and deliver it to a night shelter.'
                      : 'Post a warm blanket donation bundle in your area to get started.'}
                  </p>
                  <button
                    onClick={() => navigate({ tab: tab === 'my-claims' ? 'available' : 'donate' })}
                    className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-sm transition"
                  >
                    {tab === 'my-claims' ? 'Browse Available Pickups' : '+ Post a Donation'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredList.map(p => (
                    <div key={p.pickupId} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-5 relative">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-sky-600" /> {p.area} <span className="text-slate-300">|</span> {timeAgo(p.createdAt)}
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
                            {p.status === 'AVAILABLE' && !p.isOwner && (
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
                            {p.isOwner && (
                              <button onClick={() => handleDeletePickup(p.pickupId)} className="w-full px-4 py-2.5 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2">
                                <Trash2 className="w-4 h-4" /> Delete My Listing
                              </button>
                            )}
                          </div>
                        )}

                        {p.photoUrl && (
                          <img src={p.photoUrl} alt="Bundle Proof" className="w-full h-44 object-cover rounded-2xl mt-4 border border-slate-100" />
                        )}

                        <h3 className="text-lg font-bold text-slate-900 mt-4">{p.itemsSummary}</h3>
                        <p className="text-sm text-slate-500 mt-1">
                          Quantity: <strong className="text-slate-900">{p.blanketCount} units</strong>
                          {(p.isOwner || p.isClaimer) && <> | Donor: <span className="font-semibold text-slate-700">{p.donorName}</span></>}
                        </p>

                        <LifecycleStepper status={p.status} />

                        {(p.isOwner || p.isClaimer) && (
                          <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5 text-xs">
                            {p.fullAddress && (
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-slate-700 font-medium">
                                  <strong className="text-slate-900">Pickup Address:</strong> {p.fullAddress}
                                </p>
                                <a
                                  href={mapsUrl(`${p.fullAddress}, ${p.area}`, p.lat, p.lng)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold"
                                >
                                  <Navigation className="w-3 h-3" /> Maps
                                </a>
                              </div>
                            )}
                            <div className="flex flex-wrap gap-2">
                              {p.donorPhone && (
                                <a
                                  href={`tel:${p.donorPhone}`}
                                  className="font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 inline-flex items-center gap-1"
                                >
                                  <Phone className="w-3 h-3" /> {p.donorPhone}
                                </a>
                              )}
                              {p.isOwner && p.handoffPin && (
                                <span className="font-mono font-bold text-indigo-900 bg-indigo-50 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 border border-indigo-200">
                                  <KeyRound className="w-3 h-3 text-indigo-600" /> Share OTP PIN: {p.handoffPin}
                                </span>
                              )}
                              {p.claimedBy && (
                                <span className="font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                                  Volunteer: {p.claimedBy}
                                </span>
                              )}
                            </div>
                            {p.deliveryPhotoUrl && (
                              <div className="pt-1">
                                <p className="text-[11px] font-bold text-emerald-700 mb-1">Verified Shelter Delivery Proof:</p>
                                <img src={p.deliveryPhotoUrl} alt="Delivery Proof" className="w-full h-32 object-cover rounded-xl border border-emerald-200" />
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {p.status === 'AVAILABLE' && !p.isOwner && (
                        <button onClick={() => handleClaim(p.pickupId)} className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-sm transition">
                          Claim Pickup
                        </button>
                      )}

                      {p.status === 'AVAILABLE' && p.isOwner && (
                        <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-500 text-center">
                          Waiting for a volunteer to claim your bundle
                        </div>
                      )}

                      {p.status === 'CLAIMED' && p.isClaimer && (
                        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3">
                          <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                            <KeyRound className="w-3.5 h-3.5 text-emerald-700" /> Complete Delivery (Donor OTP Required)
                          </p>

                          {shelters.length === 0 ? (
                            <button onClick={() => navigate({ tab: 'shelters' })} className="w-full py-2.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                              + Register a Shelter First to Deliver
                            </button>
                          ) : (
                            <>
                              <select
                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 font-medium"
                                value={deliverTarget[p.pickupId] || topPriorityShelterId || ''}
                                onChange={(e) => setDeliverTarget({ ...deliverTarget, [p.pickupId]: e.target.value })}
                              >
                                {sortedShelters.map((s, idx) => (
                                  <option key={s.shelterId} value={s.shelterId}>
                                    {idx === 0 ? '[PRIORITY] ' : ''}{s.name} (Gap: {Math.max(0, s.needed - s.fulfilled)})
                                  </option>
                                ))}
                              </select>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={4}
                                  placeholder="4-digit Donor OTP"
                                  value={deliverPin[p.pickupId] || ''}
                                  onChange={(e) => setDeliverPin({ ...deliverPin, [p.pickupId]: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                                  className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold tracking-widest outline-none focus:border-emerald-500"
                                />
                                <button
                                  disabled={deliveringId === p.pickupId}
                                  onClick={() => handleDeliver(p.pickupId)}
                                  className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs shadow-sm transition"
                                >
                                  {deliveringId === p.pickupId ? 'Verifying...' : 'Verify & Deliver'}
                                </button>
                              </div>

                              <div>
                                <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                                  <Camera className="w-3.5 h-3.5 text-emerald-700" /> Delivery Photo Proof (Optional)
                                </label>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => setDeliverPhoto({ ...deliverPhoto, [p.pickupId]: e.target.files?.[0] || null })}
                                  className="w-full mt-1 text-[11px] text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-white file:text-emerald-700"
                                />
                              </div>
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
            <form onSubmit={handleCreatePickup} className="max-w-xl p-7 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  disabled={locating}
                  onClick={() => fillLiveLocation('donor')}
                  className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
                >
                  <LocateFixed className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
                  {locating ? 'Detecting GPS...' : 'Use Live Location (GPS)'}
                </button>
                <button type="button" onClick={() => navigate({ tab: 'available' })} className="text-sm font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
              </div>

              {donorForm.lat && (
                <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center justify-between">
                  <span>GPS Pin Attached ({donorForm.lat}, {donorForm.lng})</span>
                  <a href={mapsUrl('', donorForm.lat, donorForm.lng)} target="_blank" rel="noopener noreferrer" className="underline">Verify on Maps</a>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700">Area / Neighborhood (Public)</label>
                  <input required placeholder="e.g., Saket, South Delhi" value={donorForm.area} onChange={e => setDonorForm({ ...donorForm, area: e.target.value })} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700">Contact Phone (Private)</label>
                  <input type="tel" maxLength={14} required placeholder="10-digit mobile (e.g., 9811234567)" value={donorForm.donorPhone} onChange={e => setDonorForm({ ...donorForm, donorPhone: e.target.value })} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700">Full Pickup Address (Hidden until claimed)</label>
                <input required placeholder="e.g., House 24, Block J, Near Saket Metro Gate 2" value={donorForm.fullAddress} onChange={e => setDonorForm({ ...donorForm, fullAddress: e.target.value })} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Items Description</label>
                  <input required placeholder="e.g., 10 Heavy Woollen Blankets" value={donorForm.itemsSummary} onChange={e => setDonorForm({ ...donorForm, itemsSummary: e.target.value })} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700">Unit Count</label>
                  <input type="number" min="1" max="1000" required value={donorForm.blanketCount} onChange={e => setDonorForm({ ...donorForm, blanketCount: Number(e.target.value) })} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 outline-none text-sm" />
                </div>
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
                <PlusCircle className="w-5 h-5" /> {uploadingPhoto ? 'Uploading Photo...' : 'Publish Donation Bundle'}
              </button>
            </form>
          )}

          {tab === 'shelters' && (
            <div className="space-y-6">
              <form onSubmit={handleCreateShelter} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Register Night Shelter</span>
                  <button
                    type="button"
                    disabled={locating}
                    onClick={() => fillLiveLocation('shelter')}
                    className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                    {locating ? 'Detecting GPS...' : 'Use Live GPS Location'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700">Shelter Name</label>
                    <input required placeholder="e.g., Yamuna Bazar Night Shelter" value={shelterForm.name} onChange={e => setShelterForm({ ...shelterForm, name: e.target.value })} className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Area / Zone</label>
                    <input required placeholder="e.g., North Delhi" value={shelterForm.area} onChange={e => setShelterForm({ ...shelterForm, area: e.target.value })} className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Full Address</label>
                    <input placeholder="e.g., Ring Road Gate 1" value={shelterForm.address} onChange={e => setShelterForm({ ...shelterForm, address: e.target.value })} className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Units Needed</label>
                    <input type="number" min="1" max="5000" required value={shelterForm.needed} onChange={e => setShelterForm({ ...shelterForm, needed: Number(e.target.value) })} className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  </div>
                  <button type="submit" className="py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-sm">
                    + Add Shelter
                  </button>
                </div>
              </form>

              {sortedShelters.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 text-sm text-slate-500">
                  No shelters registered yet. Add a night shelter above to start tracking deliveries.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {sortedShelters.map((s, idx) => {
                    const pct = Math.min(100, Math.round((s.fulfilled / Math.max(1, s.needed)) * 100));
                    return (
                      <div key={s.shelterId} className={`p-6 rounded-2xl bg-white border shadow-sm space-y-4 ${idx === 0 ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'}`}>
                        {idx === 0 && (
                          <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            HIGHEST PRIORITY MATCH
                          </span>
                        )}
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <h3 className="font-bold text-base text-slate-900">{s.name}</h3>
                            <p className="text-xs text-slate-500 mt-0.5">{s.address ? `${s.address}, ${s.area}` : s.area}</p>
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
                        <div className="flex gap-2">
                          <a
                            href={mapsUrl(`${s.name}, ${s.address || ''} ${s.area}`, s.lat, s.lng)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2.5 px-3.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                          >
                            <Navigation className="w-3.5 h-3.5" /> Maps
                          </a>
                          <button onClick={() => handleShelterUpdate(s)} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">
                            Update Need
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white py-4 px-6 sm:px-8 mt-10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>BlanketRun Winter Relief Platform - Powered by AWS</span>
          <div className="flex gap-5 font-semibold">
            <button onClick={() => navigate({ infoPage: 'about' })} className="hover:text-sky-600">About Us</button>
            <button onClick={() => navigate({ infoPage: 'privacy' })} className="hover:text-sky-600">Privacy Policy</button>
          </div>
        </div>
      </footer>

      {showSettings && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md p-7 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-5">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Settings className="w-5 h-5 text-sky-600" /> Settings & Roles</h2>
              <button onClick={closeOverlay} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm space-y-1">
              <p className="font-bold text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <label className="text-xs font-bold text-slate-700">Workspace View Mode</label>
                <select
                  value={settings.roleMode || 'ALL'}
                  onChange={e => saveSettings({ ...settings, roleMode: e.target.value })}
                  className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-sky-500 text-sm font-medium"
                >
                  <option value="ALL">All Roles (Donor + Volunteer + Shelter)</option>
                  <option value="DONOR">Donor Focus (My Donations Only)</option>
                  <option value="VOLUNTEER">Volunteer Focus (Pickups & Deliveries)</option>
                  <option value="SHELTER">Shelter Coordinator Focus</option>
                </select>
              </div>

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
    </div>
  );
}


