const firebaseConfig = {
  apiKey: "AIzaSyD1ZvvzZ_sPwvHWe5evnYMOw_txX1NcCZc",
  authDomain: "dompetkita-keluarga.firebaseapp.com",
  projectId: "dompetkita-keluarga",
  storageBucket: "dompetkita-keluarga.firebasestorage.app",
  messagingSenderId: "237701125843",
  appId: "1:237701125843:web:7c27fc881416f2f9912626"
};

const SHEETS_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbykdxP-fA69DQSCLLojPxNSK0WKpsy0UOOEhKSEl2NK52wcJMSY7KEZ9ah7OOSwb7wZeQ/exec";

// ============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Users, 
  Copy, 
  Check, 
  LogOut, 
  PieChart as PieChartIcon, 
  BarChart3, 
  Target, 
  Calendar, 
  Filter, 
  Trash2, 
  AlertTriangle, 
  Heart, 
  CreditCard,
  Home,
  Sparkles,
  X,
  RefreshCw,
  UserCheck,
  ArrowRightLeft,
  SlidersHorizontal,
  Download,
  FileSpreadsheet
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'dompet-kita-vercel';

// Helper Kirim Otomatis ke Google Sheets
const kirimKeGoogleSheets = async (dataTx) => {
  if (!SHEETS_WEBHOOK_URL) return;
  try {
    await fetch(SHEETS_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dataTx)
    });
  } catch (err) {
    console.error("Gagal kirim ke Google Sheets:", err);
  }
};

// ============================================================================
// KONSTANTA & DATA REFERENSI
// ============================================================================
const PERAN_KELUARGA = [
  { id: 'Papa', nama: 'Papa', ikon: '👨', badgeBg: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-600' },
  { id: 'Buna', nama: 'Buna', ikon: '👩', badgeBg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  { id: 'Arsha', nama: 'Arsha', ikon: '🧒', badgeBg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' }
];

const KATEGORI_PENGELUARAN = [
  { id: 'dapur', nama: 'Belanja Harian & Dapur', warna: '#10b981', ikon: '🛒' },
  { id: 'makan', nama: 'Makan & Minum', warna: '#f59e0b', ikon: '🍽️' },
  { id: 'tagihan', nama: 'Tagihan & Utilitas', warna: '#3b82f6', ikon: '⚡' },
  { id: 'cicilan', nama: 'Cicilan / KPR / Kontrakan', warna: '#ef4444', ikon: '🏠' },
  { id: 'hutang', nama: 'Hutang', warna: '#dc2626', ikon: '💳' },
  { id: 'orang_tua', nama: 'Orang Tua', warna: '#0d9488', ikon: '👴' },
  { id: 'kuliah', nama: 'Kuliah', warna: '#4f46e5', ikon: '🎓' },
  { id: 'transport', nama: 'Transportasi & Bensin', warna: '#6366f1', ikon: '🚗' },
  { id: 'anak', nama: 'Anak & Pendidikan', warna: '#ec4899', ikon: '👶' },
  { id: 'hiburan', nama: 'Hiburan / Liburan / Fashion', warna: '#8b5cf6', ikon: '🛍️' },
  { id: 'kesehatan', nama: 'Kesehatan & Obat', warna: '#14b8a6', ikon: '💊' },
  { id: 'lainnya_out', nama: 'Lain-lain', warna: '#64748b', ikon: '📦' }
];

const KATEGORI_PEMASUKAN = [
  { id: 'gaji', nama: 'Gaji Bulanan', warna: '#10b981', ikon: '💼' },
  { id: 'bonus', nama: 'Bonus / THR', warna: '#f59e0b', ikon: '🎁' },
  { id: 'dari_papa', nama: 'Dari Papa', warna: '#2563eb', ikon: '👨' },
  { id: 'dari_buna', nama: 'Dari Buna', warna: '#e11d48', ikon: '👩' },
  { id: 'dari_arsha', nama: 'Dari Arsha', warna: '#d97706', ikon: '🧒' },
  { id: 'usaha', nama: 'Hasil Usaha / Bisnis', warna: '#3b82f6', ikon: '🏪' },
  { id: 'investasi', nama: 'Investasi / Dividen', warna: '#8b5cf6', ikon: '📈' },
  { id: 'lainnya_in', nama: 'Lainnya', warna: '#64748b', ikon: '💰' }
];

const DAFTAR_DOMPET = [
  { id: 'saqu_papa', nama: 'Bank Saqu : Papa', pemilik: 'Papa', tipe: 'Bank', warna: 'bg-blue-600' },
  { id: 'bca_papa', nama: 'Bank BCA : Papa', pemilik: 'Papa', tipe: 'Bank', warna: 'bg-indigo-600' },
  { id: 'tunai_papa', nama: 'Tunai : Papa', pemilik: 'Papa', tipe: 'Tunai', warna: 'bg-slate-700' },
  { id: 'gopay_papa', nama: 'Gopay : Papa', pemilik: 'Papa', tipe: 'E-Wallet', warna: 'bg-sky-500' },
  { id: 'shopee_papa', nama: 'Shopee : Papa', pemilik: 'Papa', tipe: 'E-Wallet', warna: 'bg-orange-500' },
  { id: 'saqu_buna', nama: 'Bank Saqu : Buna', pemilik: 'Buna', tipe: 'Bank', warna: 'bg-rose-600' },
  { id: 'bca_buna', nama: 'Bank BCA : Buna', pemilik: 'Buna', tipe: 'Bank', warna: 'bg-pink-600' },
  { id: 'tunai_buna', nama: 'Tunai : Buna', pemilik: 'Buna', tipe: 'Tunai', warna: 'bg-slate-700' },
  { id: 'gopay_buna', nama: 'Gopay : Buna', pemilik: 'Buna', tipe: 'E-Wallet', warna: 'bg-emerald-500' },
  { id: 'shopee_buna', nama: 'Shopee : Buna', pemilik: 'Buna', tipe: 'E-Wallet', warna: 'bg-orange-500' },
  { id: 'saqu_arsha', nama: 'Bank Saqu : Arsha', pemilik: 'Arsha', tipe: 'Bank', warna: 'bg-amber-500' },
  { id: 'tunai_arsha', nama: 'Tunai : Arsha', pemilik: 'Arsha', tipe: 'Tunai', warna: 'bg-teal-600' }
];

const getPeranMeta = (peran) => PERAN_KELUARGA.find(p => p.id === peran) || PERAN_KELUARGA[0];

const formatRupiah = (angka) => {
  if (isNaN(angka) || angka === null) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(angka);
};

const formatRupiahRingkas = (angka) => {
  if (angka >= 1000000000) return `Rp ${(angka / 1000000000).toFixed(1)}M`;
  if (angka >= 1000000) return `Rp ${(angka / 1000000).toFixed(1)}jt`;
  if (angka >= 1000) return `Rp ${(angka / 1000).toFixed(0)}rb`;
  return `Rp ${angka}`;
};

const generateRoomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
  return result;
};

// ============================================================================
// KOMPONEN UTAMA APLIKASI
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [roomInfo, setRoomInfo] = useState(null);

  const [onboardingMode, setOnboardingMode] = useState('create');
  const [inputNama, setInputNama] = useState('');
  const [inputPeran, setInputPeran] = useState('Papa');
  const [inputNamaKeluarga, setInputNamaKeluarga] = useState('');
  const [inputJoinCode, setInputJoinCode] = useState('');
  const [onboardingError, setOnboardingError] = useState('');
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [filterMember, setFilterMember] = useState('Semua');
  const [filterType, setFilterType] = useState('Semua');
  const [walletOwnerFilter, setWalletOwnerFilter] = useState('Semua');

  const [showTxModal, setShowTxModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showAddSavingModal, setShowAddSavingModal] = useState(null);
  const [showAdjustWalletModal, setShowAdjustWalletModal] = useState(null);
  const [showFamilyModal, setShowFamilyModal] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    signInAnonymously(auth).catch((err) => console.error("Auth error:", err));
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const userDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    const unsubProfile = onSnapshot(
      userDocRef,
      (docSnap) => {
        if (docSnap.exists()) setUserProfile(docSnap.data());
        else setUserProfile(null);
        setAuthLoading(false);
      },
      () => setAuthLoading(false)
    );
    return () => unsubProfile();
  }, [user]);

  useEffect(() => {
    if (!user || !userProfile?.roomCode) return;
    const roomCode = userProfile.roomCode;

    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', `room_meta_${roomCode}`, 'info');
    const unsubRoom = onSnapshot(roomRef, (snap) => {
      if (snap.exists()) setRoomInfo(snap.data());
    });

    const txColRef = collection(db, 'artifacts', appId, 'public', 'data', `room_${roomCode}_transactions`);
    const unsubTx = onSnapshot(txColRef, (snapshot) => {
      const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal) || (b.createdAt || 0) - (a.createdAt || 0));
      setTransactions(list);
    });

    const budgetColRef = collection(db, 'artifacts', appId, 'public', 'data', `room_${roomCode}_budgets`);
    const unsubBudgets = onSnapshot(budgetColRef, (snapshot) => {
      setBudgets(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const goalColRef = collection(db, 'artifacts', appId, 'public', 'data', `room_${roomCode}_goals`);
    const unsubGoals = onSnapshot(goalColRef, (snapshot) => {
      setGoals(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubRoom();
      unsubTx();
      unsubBudgets();
      unsubGoals();
    };
  }, [user, userProfile?.roomCode]);

  const handleCreateFamilyRoom = async (e) => {
    e.preventDefault();
    if (!user || !inputNama.trim()) {
      setOnboardingError('Masukkan nama panggilan Anda.');
      return;
    }
    setIsSubmittingAuth(true);
    setOnboardingError('');

    try {
      const newCode = generateRoomCode();
      const familyName = inputNamaKeluarga.trim() || `Keluarga ${inputNama.trim()}`;

      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', `room_meta_${newCode}`, 'info');
      await setDoc(roomRef, {
        roomCode: newCode,
        familyName,
        createdAt: Date.now(),
        members: {
          [user.uid]: { uid: user.uid, nama: inputNama.trim(), peran: inputPeran, joinedAt: Date.now() }
        }
      });

      const userDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
      await setDoc(userDocRef, { nama: inputNama.trim(), peran: inputPeran, roomCode: newCode });

      const txColRef = collection(db, 'artifacts', appId, 'public', 'data', `room_${newCode}_transactions`);
      const todayStr = new Date().toISOString().split('T')[0];
      const defaultDompet = DAFTAR_DOMPET.find(d => d.pemilik === inputPeran) || DAFTAR_DOMPET[0];
      const initTx = {
        tipe: 'pemasukan',
        kategoriId: 'gaji',
        kategoriNama: 'Gaji Bulanan',
        nominal: 15000000,
        dompetId: defaultDompet.id,
        dompetNama: defaultDompet.nama,
        pemilikDompet: defaultDompet.pemilik,
        tanggal: todayStr,
        catatan: 'Saldo awal di DompetKita',
        dicatatOlehNama: inputNama.trim(),
        dicatatOlehPeran: inputPeran,
        createdAt: Date.now()
      };
      await addDoc(txColRef, initTx);
      kirimKeGoogleSheets(initTx);

      const goalColRef = collection(db, 'artifacts', appId, 'public', 'data', `room_${newCode}_goals`);
      await addDoc(goalColRef, {
        nama: 'BIBIT',
        subjudul: 'Investasi & Reksadana Keluarga',
        targetNominal: 50000000,
        terkumpulNominal: 5000000,
        ikon: '🌱',
        createdAt: Date.now()
      });

      showToast(`Ruang keluarga "${familyName}" berhasil dibuat!`);
    } catch (err) {
      console.error(err);
      setOnboardingError('Gagal membuat ruang keluarga. Pastikan Firebase sudah aktif.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleJoinFamilyRoom = async (e) => {
    e.preventDefault();
    if (!user) return;
    const code = inputJoinCode.trim().toUpperCase();
    if (!inputNama.trim() || code.length < 4) {
      setOnboardingError('Masukkan nama dan Kode Ruang Keluarga yang valid.');
      return;
    }

    setIsSubmittingAuth(true);
    setOnboardingError('');

    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', `room_meta_${code}`, 'info');
      const roomSnap = await getDoc(roomRef);

      if (!roomSnap.exists()) {
        setOnboardingError('Kode Ruang Keluarga tidak ditemukan. Pastikan kode dari pasangan sudah benar.');
        setIsSubmittingAuth(false);
        return;
      }

      const existingData = roomSnap.data();
      const existingMembersMap = existingData.members || {};
      const existingMembersList = Object.values(existingMembersMap);

      const isAlreadyMember = Boolean(existingMembersMap[user.uid]);
      if (!isAlreadyMember && existingMembersList.length >= 3) {
        setOnboardingError('Ruang keluarga ini sudah penuh (maksimal 3 anggota: Papa, Buna, Arsha).');
        setIsSubmittingAuth(false);
        return;
      }

      const roleTakenBy = existingMembersList.find(m => m.peran === inputPeran && m.uid !== user.uid);
      if (roleTakenBy) {
        setOnboardingError(`Peran "${inputPeran}" sudah digunakan oleh ${roleTakenBy.nama}.`);
        setIsSubmittingAuth(false);
        return;
      }

      await updateDoc(roomRef, {
        members: {
          ...existingMembersMap,
          [user.uid]: { uid: user.uid, nama: inputNama.trim(), peran: inputPeran, joinedAt: Date.now() }
        }
      });

      const userDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
      await setDoc(userDocRef, { nama: inputNama.trim(), peran: inputPeran, roomCode: code });

      showToast(`Berhasil terhubung ke ${existingData.familyName} sebagai ${inputPeran}!`);
    } catch (err) {
      console.error(err);
      setOnboardingError('Terjadi kesalahan saat bergabung. Coba lagi.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLeaveRoom = async () => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main'));
      setUserProfile(null);
      setRoomInfo(null);
      setShowFamilyModal(false);
      showToast('Anda telah keluar dari ruang keluarga.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickSwitchRole = async (newPeran) => {
    if (!user || !userProfile || userProfile.peran === newPeran) return;
    try {
      const updatedProfile = { ...userProfile, peran: newPeran, nama: newPeran };
      await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main'), updatedProfile, { merge: true });
      setUserProfile(updatedProfile);
      showToast(`Mode pencatat diubah ke ${newPeran}`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportSpreadsheet = (scope = 'filtered') => {
    const dataToExport = scope === 'all' ? transactions : filteredTransactions;
    if (!dataToExport || dataToExport.length === 0) {
      showToast('Tidak ada data transaksi untuk diekspor.', 'error');
      return;
    }

    const escapeCSV = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['No', 'Tanggal', 'Tipe', 'Kategori', 'Nominal (IDR)', 'Dompet Asal', 'Pemilik', 'Dompet Tujuan', 'Dicatat Oleh', 'Catatan'];
    const rows = [headers.map(escapeCSV).join(',')];

    dataToExport.forEach((tx, index) => {
      rows.push([
        index + 1,
        escapeCSV(tx.tanggal || ''),
        escapeCSV(tx.tipe || ''),
        escapeCSV(tx.kategoriNama || ''),
        Number(tx.nominal) || 0,
        escapeCSV(tx.dompetNama || ''),
        escapeCSV(tx.pemilikDompet || ''),
        escapeCSV(tx.tipe === 'transfer' ? (tx.dompetTujuanNama || '') : '-'),
        escapeCSV(`${tx.dicatatOlehNama || ''} (${tx.dicatatOlehPeran || ''})`),
        escapeCSV(tx.catatan || '')
      ].join(','));
    });

    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DompetKita_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`File spreadsheet (${dataToExport.length} transaksi) berhasil diunduh!`);
  };

  const txMatchesMember = (tx, memberFilter) => {
    if (memberFilter === 'Semua') return true;
    const dompetAsal = DAFTAR_DOMPET.find(d => d.id === tx.dompetId);
    const dompetTujuan = tx.dompetTujuanId ? DAFTAR_DOMPET.find(d => d.id === tx.dompetTujuanId) : null;
    return tx.dicatatOlehPeran === memberFilter || dompetAsal?.pemilik === memberFilter || dompetTujuan?.pemilik === memberFilter;
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const matchMonth = tx.tanggal && tx.tanggal.startsWith(selectedMonth);
      const matchMember = txMatchesMember(tx, filterMember);
      const matchType = filterType === 'Semua' || tx.tipe === filterType;
      return matchMonth && matchMember && matchType;
    });
  }, [transactions, selectedMonth, filterMember, filterType]);

  const monthlySummary = useMemo(() => {
    const monthTxs = transactions.filter(tx => tx.tanggal?.startsWith(selectedMonth) && txMatchesMember(tx, filterMember));
    const pemasukan = monthTxs.filter(t => t.tipe === 'pemasukan').reduce((acc, cur) => acc + (Number(cur.nominal) || 0), 0);
    const pengeluaran = monthTxs.filter(t => t.tipe === 'pengeluaran').reduce((acc, cur) => acc + (Number(cur.nominal) || 0), 0);

    const allMonthTxs = transactions.filter(tx => tx.tanggal?.startsWith(selectedMonth));
    const perAnggota = {
      Papa: { pemasukan: 0, pengeluaran: 0 },
      Buna: { pemasukan: 0, pengeluaran: 0 },
      Arsha: { pemasukan: 0, pengeluaran: 0 }
    };

    allMonthTxs.forEach(tx => {
      const nom = Number(tx.nominal) || 0;
      const dompetAsal = DAFTAR_DOMPET.find(d => d.id === tx.dompetId);
      const pemilik = dompetAsal?.pemilik || tx.dicatatOlehPeran;
      if (perAnggota[pemilik]) {
        if (tx.tipe === 'pemasukan') perAnggota[pemilik].pemasukan += nom;
        else if (tx.tipe === 'pengeluaran') perAnggota[pemilik].pengeluaran += nom;
      }
    });

    return { pemasukan, pengeluaran, perAnggota };
  }, [transactions, selectedMonth, filterMember]);

  const walletBalances = useMemo(() => {
    const mapSaldo = {};
    DAFTAR_DOMPET.forEach(d => { mapSaldo[d.id] = 0; });

    transactions.forEach(tx => {
      const nom = Number(tx.nominal) || 0;
      if (tx.tipe === 'pemasukan') mapSaldo[tx.dompetId] = (mapSaldo[tx.dompetId] || 0) + nom;
      else if (tx.tipe === 'pengeluaran') mapSaldo[tx.dompetId] = (mapSaldo[tx.dompetId] || 0) - nom;
      else if (tx.tipe === 'transfer') {
        mapSaldo[tx.dompetId] = (mapSaldo[tx.dompetId] || 0) - nom;
        if (tx.dompetTujuanId) mapSaldo[tx.dompetTujuanId] = (mapSaldo[tx.dompetTujuanId] || 0) + nom;
      }
    });

    const saldoPerAnggota = {
      Papa: DAFTAR_DOMPET.filter(d => d.pemilik === 'Papa').reduce((s, d) => s + (mapSaldo[d.id] || 0), 0),
      Buna: DAFTAR_DOMPET.filter(d => d.pemilik === 'Buna').reduce((s, d) => s + (mapSaldo[d.id] || 0), 0),
      Arsha: DAFTAR_DOMPET.filter(d => d.pemilik === 'Arsha').reduce((s, d) => s + (mapSaldo[d.id] || 0), 0)
    };

    const totalSaldo = Object.values(mapSaldo).reduce((a, b) => a + b, 0);
    const totalTabungan = goals.reduce((s, g) => s + (Number(g.terkumpulNominal) || 0), 0);

    return { mapSaldo, saldoPerAnggota, totalSaldo, totalTabungan };
  }, [transactions, goals]);

  const categoryChartData = useMemo(() => {
    const monthExp = transactions.filter(tx => tx.tipe === 'pengeluaran' && tx.tanggal?.startsWith(selectedMonth) && txMatchesMember(tx, filterMember));
    const grouped = {};
    monthExp.forEach(tx => { grouped[tx.kategoriId] = (grouped[tx.kategoriId] || 0) + (Number(tx.nominal) || 0); });
    return KATEGORI_PENGELUARAN.map(kat => ({ name: kat.nama, value: grouped[kat.id] || 0, color: kat.warna })).filter(item => item.value > 0);
  }, [transactions, selectedMonth, filterMember]);

  const monthlyTrendData = useMemo(() => {
    const months = [];
    const [yearStr, monthStr] = selectedMonth.split('-');
    const baseDate = new Date(Number(yearStr), Number(monthStr) - 1, 1);
    for (let i = 5; i >= 0; i--) {
      const d = new Date(baseDate.getFullYear(), baseDate.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
      const monthTxs = transactions.filter(t => t.tanggal?.startsWith(ym) && txMatchesMember(t, filterMember));
      months.push({
        bulan: label,
        Pemasukan: monthTxs.filter(t => t.tipe === 'pemasukan').reduce((s, c) => s + Number(c.nominal || 0), 0),
        Pengeluaran: monthTxs.filter(t => t.tipe === 'pengeluaran').reduce((s, c) => s + Number(c.nominal || 0), 0)
      });
    }
    return months;
  }, [transactions, selectedMonth, filterMember]);

  const budgetProgressList = useMemo(() => {
    const monthExp = transactions.filter(tx => tx.tipe === 'pengeluaran' && tx.tanggal?.startsWith(selectedMonth));
    return budgets.map(b => {
      const kat = KATEGORI_PENGELUARAN.find(k => k.id === b.kategoriId) || { nama: b.kategoriNama, ikon: '📦' };
      const terpakai = monthExp.filter(t => t.kategoriId === b.kategoriId).reduce((sum, t) => sum + Number(t.nominal || 0), 0);
      const batas = Number(b.batasNominal) || 1;
      return { ...b, kategoriNama: kat.nama, ikon: kat.ikon, terpakai, batas, persen: Math.round((terpakai / batas) * 100) };
    });
  }, [budgets, transactions, selectedMonth]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg animate-bounce mb-4">
          <Heart className="w-7 h-7 fill-current" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">Memuat DompetKita...</h2>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-7 text-white text-center">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Heart className="w-8 h-8 text-white fill-white" />
            </div>
            <h1 className="text-2xl font-extrabold">DompetKita</h1>
            <p className="text-emerald-100 text-sm mt-1">Keuangan Keluarga Real-Time (Papa, Buna & Arsha)</p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-6">
              <button type="button" onClick={() => setOnboardingMode('create')} className={`py-2.5 text-sm font-semibold rounded-lg ${onboardingMode === 'create' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}>
                Buat Ruang Baru
              </button>
              <button type="button" onClick={() => setOnboardingMode('join')} className={`py-2.5 text-sm font-semibold rounded-lg ${onboardingMode === 'join' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}>
                Gabung Pasangan
              </button>
            </div>

            {onboardingError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{onboardingError}</span>
              </div>
            )}

            <form onSubmit={onboardingMode === 'create' ? handleCreateFamilyRoom : handleJoinFamilyRoom} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Peran Anda di Keluarga</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {PERAN_KELUARGA.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setInputPeran(p.id)}
                      className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1 font-bold text-sm ${
                        inputPeran === p.id ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <span className="text-xl">{p.ikon}</span>
                      <span>{p.nama}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Nama Panggilan Anda</label>
                <input type="text" required placeholder="Contoh: Papa / Buna / Arsha" value={inputNama} onChange={(e) => setInputNama(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500" />
              </div>

              {onboardingMode === 'create' ? (
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Nama Ruang Keluarga</label>
                  <input type="text" placeholder="Contoh: Keluarga Bahagia" value={inputNamaKeluarga} onChange={(e) => setInputNamaKeluarga(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500" />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Kode Ruang Keluarga</label>
                  <input type="text" required maxLength={6} placeholder="Contoh: A7K9P2" value={inputJoinCode} onChange={(e) => setInputJoinCode(e.target.value.toUpperCase())} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-center font-mono text-lg font-bold tracking-widest uppercase outline-none focus:border-emerald-500" />
                </div>
              )}

              <button type="submit" disabled={isSubmittingAuth} className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2">
                {isSubmittingAuth ? <RefreshCw className="w-5 h-5 animate-spin" /> : onboardingMode === 'create' ? <><Sparkles className="w-5 h-5" /> Buat Dompet Keluarga</> : <><Users className="w-5 h-5" /> Gabung Sekarang</>}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const membersList = roomInfo?.members ? Object.values(roomInfo.members) : [];
  const currentPeranMeta = getPeranMeta(userProfile.peran);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-24 md:pb-10">
      {toastMessage && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-sm font-medium ${toastMessage.type === 'error' ? 'bg-rose-600 text-white' : 'bg-slate-900 text-white'}`}>
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage.msg}</span>
        </div>
      )}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-slate-900 text-base sm:text-lg leading-tight">{roomInfo?.familyName || 'DompetKita'}</h1>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <span className={`inline-block w-2 h-2 rounded-full ${currentPeranMeta.dot}`}></span>
                Login: <strong>{userProfile.nama}</strong> ({userProfile.peran})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {PERAN_KELUARGA.map((p) => (
                <button key={p.id} type="button" onClick={() => handleQuickSwitchRole(p.id)} className={`px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${userProfile.peran === p.id ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-500'}`}>
                  <span>{p.ikon}</span>
                  <span className="hidden sm:inline">{p.nama}</span>
                </button>
              ))}
            </div>

            <button onClick={() => setShowFamilyModal(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">
              <Users className="w-4 h-4 text-emerald-600" />
              <span className="font-mono font-bold text-emerald-700">{userProfile.roomCode}</span>
            </button>

            <button onClick={() => setShowTxModal(true)} className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl">
              <Plus className="w-4 h-4" /> Catat Transaksi
            </button>
          </div>
        </div>

        <div className="hidden md:block border-t border-slate-100 bg-white">
          <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
            <nav className="flex space-x-1">
              {[
                { id: 'dashboard', label: 'Ringkasan', icon: Home },
                { id: 'dompet', label: 'Dompet & Transfer', icon: Wallet },
                { id: 'transaksi', label: 'Riwayat Transaksi', icon: CreditCard },
                { id: 'anggaran', label: 'Anggaran Bulanan', icon: PieChartIcon },
                { id: 'tabungan', label: 'Target Tabungan', icon: Target },
                { id: 'analisis', label: 'Grafik & Analisis', icon: BarChart3 },
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 ${activeTab === tab.id ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500'}`}>
                    <Icon className="w-4 h-4" /> {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 py-1.5">
              <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700" />
              <select value={filterMember} onChange={(e) => setFilterMember(e.target.value)} className="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700">
                <option value="Semua">Semua Anggota</option>
                <option value="Papa">👨 Papa</option>
                <option value="Buna">👩 Buna</option>
                <option value="Arsha">🧒 Arsha</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
        <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="text-xs font-semibold bg-slate-100 rounded-lg px-2 py-1.5 text-slate-700 flex-1" />
        <select value={filterMember} onChange={(e) => setFilterMember(e.target.value)} className="text-xs font-semibold bg-slate-100 rounded-lg px-2 py-1.5 text-slate-700 flex-1">
          <option value="Semua">Semua Anggota</option>
          <option value="Papa">👨 Papa</option>
          <option value="Buna">👩 Buna</option>
          <option value="Arsha">🧒 Arsha</option>
        </select>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2 text-slate-300 text-xs font-bold uppercase">
                    <Wallet className="w-4 h-4 text-emerald-400" />
                    <span>Total Saldo Bersama (Papa + Buna + Arsha)</span>
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold mt-1.5">{formatRupiah(walletBalances.totalSaldo)}</div>
                  <p className="text-xs text-slate-400 mt-1">Total Tabungan Terpisah: <strong className="text-emerald-300">{formatRupiah(walletBalances.totalTabungan)}</strong></p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleExportSpreadsheet('filtered')} className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Ekspor CSV
                  </button>
                  <button onClick={() => setShowTxModal(true)} className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs rounded-xl flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Catat / Transfer
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-5">
                {PERAN_KELUARGA.map((anggota) => (
                  <div key={anggota.id} onClick={() => { setWalletOwnerFilter(anggota.id); setActiveTab('dompet'); }} className="p-4 rounded-2xl border border-white/10 bg-white/5 cursor-pointer hover:bg-white/10">
                    <div className="text-xs font-extrabold uppercase text-slate-300 mb-1">{anggota.ikon} Saldo {anggota.nama}</div>
                    <div className="text-xl font-extrabold">{formatRupiah(walletBalances.saldoPerAnggota[anggota.id] || 0)}</div>
                    <div className="mt-2 pt-2 border-t border-white/10 flex justify-between text-[11px]">
                      <span className="text-slate-400">Keluar ({selectedMonth}):</span>
                      <span className="font-bold text-rose-300">-{formatRupiah(monthlySummary.perAnggota?.[anggota.id]?.pengeluaran || 0)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dompet' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80">
              <h2 className="font-extrabold text-lg text-slate-900 flex items-center gap-2 mb-4">
                <ArrowRightLeft className="w-5 h-5 text-indigo-600" /> Transfer Dana Antar Penyimpanan
              </h2>
              <FormTransferCepat userProfile={userProfile} walletBalances={walletBalances.mapSaldo} onSuccess={(msg) => showToast(msg)} />
            </div>

            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-extrabold text-base text-slate-900">Sisa Saldo Per Penyimpanan</h3>
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                  {['Semua', 'Papa', 'Buna', 'Arsha'].map((owner) => (
                    <button key={owner} onClick={() => setWalletOwnerFilter(owner)} className={`px-3 py-1 rounded-lg text-xs font-bold ${walletOwnerFilter === owner ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}>
                      {owner}
                    </button>
                  ))}
                </div>
              </div>

              {PERAN_KELUARGA.filter(p => walletOwnerFilter === 'Semua' || p.id === walletOwnerFilter).map((anggota) => (
                <div key={anggota.id} className="space-y-3">
                  <div className="flex justify-between bg-slate-50 px-4 py-2 rounded-xl text-xs font-extrabold">
                    <span>{anggota.ikon} Akun {anggota.nama}</span>
                    <span>Total: {formatRupiah(walletBalances.saldoPerAnggota[anggota.id] || 0)}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {DAFTAR_DOMPET.filter(d => d.pemilik === anggota.id).map((dompet) => (
                      <div key={dompet.id} className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-sm text-slate-900">{dompet.nama}</p>
                          <p className="text-base font-extrabold text-emerald-700">{formatRupiah(walletBalances.mapSaldo[dompet.id] || 0)}</p>
                        </div>
                        <button onClick={() => setShowAdjustWalletModal({ ...dompet, currentSaldo: walletBalances.mapSaldo[dompet.id] || 0 })} className="p-2 text-slate-400 hover:text-slate-700">
                          <SlidersHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'transaksi' && (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-extrabold text-lg text-slate-900">Riwayat Transaksi ({filteredTransactions.length})</h2>
              <button onClick={() => handleExportSpreadsheet('all')} className="px-3 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-bold flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> Unduh Semua CSV
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {filteredTransactions.map((tx) => (
                <div key={tx.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-slate-900">{tx.tipe === 'transfer' ? `Transfer: ${tx.dompetNama} → ${tx.dompetTujuanNama}` : tx.kategoriNama}</p>
                    <p className="text-xs text-slate-500">{tx.tanggal} • {tx.dompetNama} • Oleh <strong>{tx.dicatatOlehPeran}</strong> {tx.catatan ? `• ${tx.catatan}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-extrabold text-sm ${tx.tipe === 'pemasukan' ? 'text-emerald-600' : tx.tipe === 'transfer' ? 'text-indigo-600' : 'text-rose-600'}`}>
                      {tx.tipe === 'pemasukan' ? '+' : tx.tipe === 'pengeluaran' ? '-' : ''}{formatRupiah(tx.nominal)}
                    </span>
                    <button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', `room_${userProfile.roomCode}_transactions`, tx.id))} className="text-slate-300 hover:text-rose-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'anggaran' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-extrabold text-lg">Anggaran Bulanan</h2>
              <button onClick={() => setShowBudgetModal(true)} className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl">+ Atur Anggaran</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {budgetProgressList.map((b) => (
                <div key={b.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
                  <div className="flex justify-between font-bold text-sm">
                    <span>{b.ikon} {b.kategoriNama}</span>
                    <span>{b.persen}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, b.persen)}%` }} />
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Terpakai: {formatRupiah(b.terpakai)}</span>
                    <span>Batas: {formatRupiah(b.batas)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'tabungan' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-extrabold text-lg">Target Tabungan</h2>
              <button onClick={() => setShowGoalModal(true)} className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl">+ Target Baru</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {goals.map((g) => {
                const persen = g.targetNominal > 0 ? Math.min(100, Math.round(((g.terkumpulNominal || 0) / g.targetNominal) * 100)) : 0;
                return (
                  <div key={g.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-base">{g.ikon || '🎯'} {g.nama}</span>
                      <button onClick={() => setShowAddSavingModal(g)} className="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-lg">+ Setor</button>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${persen}%` }} />
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-emerald-700">{formatRupiah(g.terkumpulNominal || 0)} ({persen}%)</span>
                      <span className="text-slate-500">Target: {formatRupiah(g.targetNominal)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'analisis' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-5 border border-slate-200">
              <h3 className="font-extrabold text-base mb-4">Pengeluaran per Kategori</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}>
                      {categoryChartData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(val) => formatRupiah(val)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white rounded-3xl p-5 border border-slate-200">
              <h3 className="font-extrabold text-base mb-4">Tren 6 Bulan</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyTrendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="bulan" />
                    <YAxis tickFormatter={formatRupiahRingkas} />
                    <Tooltip formatter={(val) => formatRupiah(val)} />
                    <Legend />
                    <Bar dataKey="Pemasukan" fill="#10b981" />
                    <Bar dataKey="Pengeluaran" fill="#f43f5e" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </main>

      <button onClick={() => setShowTxModal(true)} className="md:hidden fixed right-4 bottom-20 z-40 w-14 h-14 rounded-full bg-emerald-600 text-white shadow-xl flex items-center justify-center">
        <Plus className="w-7 h-7" />
      </button>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-30 grid grid-cols-6 h-16">
        {[
          { id: 'dashboard', label: 'Beranda', icon: Home },
          { id: 'dompet', label: 'Dompet', icon: Wallet },
          { id: 'transaksi', label: 'Riwayat', icon: CreditCard },
          { id: 'anggaran', label: 'Anggaran', icon: PieChartIcon },
          { id: 'tabungan', label: 'Tabungan', icon: Target },
          { id: 'analisis', label: 'Grafik', icon: BarChart3 },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold ${activeTab === tab.id ? 'text-emerald-600' : 'text-slate-400'}`}>
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {showTxModal && <ModalTambahTransaksi onClose={() => setShowTxModal(false)} userProfile={userProfile} walletBalances={walletBalances.mapSaldo} onSuccess={(msg) => { setShowTxModal(false); showToast(msg); }} />}
      {showBudgetModal && <ModalTambahAnggaran onClose={() => setShowBudgetModal(false)} roomCode={userProfile.roomCode} onSuccess={(msg) => { setShowBudgetModal(false); showToast(msg); }} />}
      {showGoalModal && <ModalBuatTarget onClose={() => setShowGoalModal(false)} roomCode={userProfile.roomCode} onSuccess={(msg) => { setShowGoalModal(false); showToast(msg); }} />}
      {showAddSavingModal && <ModalSetorTabungan goal={showAddSavingModal} onClose={() => setShowAddSavingModal(null)} userProfile={userProfile} onSuccess={(msg) => { setShowAddSavingModal(null); showToast(msg); }} />}
      {showAdjustWalletModal && <ModalSesuaikanDompet wallet={showAdjustWalletModal} onClose={() => setShowAdjustWalletModal(null)} userProfile={userProfile} onSuccess={(msg) => { setShowAdjustWalletModal(null); showToast(msg); }} />}

      {showFamilyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-lg">Info Ruang Keluarga</h3>
              <button onClick={() => setShowFamilyModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center">
              <span className="text-xs font-bold text-emerald-700">KODE RUANG KELUARGA</span>
              <div className="text-3xl font-mono font-extrabold text-emerald-900 my-2">{userProfile.roomCode}</div>
              <button onClick={() => { navigator.clipboard?.writeText(userProfile.roomCode); showToast('Kode disalin!'); }} className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-xl">
                Salin Kode
              </button>
            </div>
            <div className="space-y-2">
              {PERAN_KELUARGA.map(p => {
                const m = membersList.find(mem => mem.peran === p.id);
                return (
                  <div key={p.id} className="p-3 bg-slate-50 rounded-xl flex justify-between text-xs font-bold">
                    <span>{p.ikon} {p.nama}</span>
                    <span className={m ? 'text-emerald-600' : 'text-slate-400'}>{m ? m.nama : 'Kosong'}</span>
                  </div>
                );
              })}
            </div>
            <button onClick={handleLeaveRoom} className="w-full py-2.5 text-rose-600 font-bold text-xs border border-rose-200 rounded-xl">
              Keluar / Ganti Ruang
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FormTransferCepat({ userProfile, walletBalances, onSuccess }) {
  const [dariDompetId, setDariDompetId] = useState('tunai_papa');
  const [keDompetId, setKeDompetId] = useState('bca_papa');
  const [nominal, setNominal] = useState('');
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().split('T')[0]);
  const [catatan, setCatatan] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numNominal = Number(nominal.replace(/\D/g, ''));
    if (!numNominal || dariDompetId === keDompetId) return;
    const asalObj = DAFTAR_DOMPET.find(d => d.id === dariDompetId);
    const tujuanObj = DAFTAR_DOMPET.find(d => d.id === keDompetId);
    const dataTx = {
      tipe: 'transfer',
      kategoriId: 'transfer',
      kategoriNama: 'Transfer Antar Akun',
      nominal: numNominal,
      dompetId: dariDompetId,
      dompetNama: asalObj?.nama || '',
      pemilikDompet: asalObj?.pemilik || userProfile.peran,
      dompetTujuanId: keDompetId,
      dompetTujuanNama: tujuanObj?.nama || '',
      tanggal,
      catatan: catatan.trim(),
      dicatatOlehNama: userProfile.nama,
      dicatatOlehPeran: userProfile.peran,
      createdAt: Date.now()
    };
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', `room_${userProfile.roomCode}_transactions`), dataTx);
    kirimKeGoogleSheets(dataTx);
    setNominal('');
    onSuccess('Transfer berhasil dicatat!');
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
      <select value={dariDompetId} onChange={(e) => setDariDompetId(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold">
        {DAFTAR_DOMPET.map(d => <option key={d.id} value={d.id}>Dari: {d.nama}</option>)}
      </select>
      <select value={keDompetId} onChange={(e) => setKeDompetId(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold">
        {DAFTAR_DOMPET.map(d => <option key={d.id} value={d.id}>Ke: {d.nama}</option>)}
      </select>
      <input type="text" placeholder="Nominal (Rp)" value={nominal} onChange={(e) => setNominal(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold" />
      <button type="submit" className="py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl">Transfer</button>
    </form>
  );
}

function ModalTambahTransaksi({ onClose, userProfile, onSuccess }) {
  const [tipe, setTipe] = useState('pengeluaran');
  const [kategoriId, setKategoriId] = useState('dapur');
  const [nominal, setNominal] = useState('');
  const [dompetId, setDompetId] = useState('saqu_papa');
  const [dompetTujuanId, setDompetTujuanId] = useState('saqu_buna');
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().split('T')[0]);
  const [catatan, setCatatan] = useState('');

  const kategoriList = tipe === 'pengeluaran' ? KATEGORI_PENGELUARAN : KATEGORI_PEMASUKAN;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numNominal = Number(nominal.replace(/\D/g, ''));
    if (!numNominal) return;
    const katObj = kategoriList.find(k => k.id === kategoriId);
    const dompetObj = DAFTAR_DOMPET.find(d => d.id === dompetId);
    const dompetTujuanObj = tipe === 'transfer' ? DAFTAR_DOMPET.find(d => d.id === dompetTujuanId) : null;

    const dataTx = {
      tipe,
      kategoriId: tipe === 'transfer' ? 'transfer' : kategoriId,
      kategoriNama: tipe === 'transfer' ? 'Transfer Antar Akun' : (katObj?.nama || 'Lainnya'),
      nominal: numNominal,
      dompetId,
      dompetNama: dompetObj?.nama || '',
      pemilikDompet: dompetObj?.pemilik || userProfile.peran,
      ...(tipe === 'transfer' && { dompetTujuanId, dompetTujuanNama: dompetTujuanObj?.nama || '' }),
      tanggal,
      catatan: catatan.trim(),
      dicatatOlehNama: userProfile.nama,
      dicatatOlehPeran: userProfile.peran,
      createdAt: Date.now()
    };

    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', `room_${userProfile.roomCode}_transactions`), dataTx);
    kirimKeGoogleSheets(dataTx);
    onSuccess('Transaksi tersimpan & masuk ke Google Sheets!');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-extrabold text-lg">Catat Transaksi</h3>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
            {['pengeluaran', 'pemasukan', 'transfer'].map(t => (
              <button key={t} type="button" onClick={() => { setTipe(t); setKategoriId(t === 'pengeluaran' ? 'dapur' : 'gaji'); }} className={`py-2 text-xs font-bold rounded-lg capitalize ${tipe === t ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>
                {t}
              </button>
            ))}
          </div>
          <input type="text" required placeholder="Nominal (Rp)" value={nominal} onChange={(e) => setNominal(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-lg font-extrabold" />
          {tipe !== 'transfer' && (
            <select value={kategoriId} onChange={(e) => setKategoriId(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold">
              {kategoriList.map(k => <option key={k.id} value={k.id}>{k.ikon} {k.nama}</option>)}
            </select>
          )}
          <select value={dompetId} onChange={(e) => setDompetId(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold">
            {DAFTAR_DOMPET.map(d => <option key={d.id} value={d.id}>{d.nama}</option>)}
          </select>
          {tipe === 'transfer' && (
            <select value={dompetTujuanId} onChange={(e) => setDompetTujuanId(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold">
              {DAFTAR_DOMPET.map(d => <option key={d.id} value={d.id}>Ke: {d.nama}</option>)}
            </select>
          )}
          <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold" />
          <input type="text" placeholder="Catatan (opsional)" value={catatan} onChange={(e) => setCatatan(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <button type="submit" className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl">Simpan Transaksi</button>
        </form>
      </div>
    </div>
  );
}

function ModalSesuaikanDompet({ wallet, onClose, userProfile, onSuccess }) {
  const [saldoTarget, setSaldoTarget] = useState(String(wallet.currentSaldo || 0));
  const handleSubmit = async (e) => {
    e.preventDefault();
    const targetNum = Number(saldoTarget.replace(/\D/g, '')) || 0;
    const selisih = targetNum - (Number(wallet.currentSaldo) || 0);
    if (selisih === 0) return onClose();
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', `room_${userProfile.roomCode}_transactions`), {
      tipe: selisih > 0 ? 'pemasukan' : 'pengeluaran',
      kategoriId: selisih > 0 ? 'lainnya_in' : 'lainnya_out',
      kategoriNama: 'Penyesuaian Saldo',
      nominal: Math.abs(selisih),
      dompetId: wallet.id,
      dompetNama: wallet.nama,
      pemilikDompet: wallet.pemilik,
      tanggal: new Date().toISOString().split('T')[0],
      catatan: `Penyesuaian saldo ${wallet.nama}`,
      dicatatOlehNama: userProfile.nama,
      dicatatOlehPeran: userProfile.peran,
      createdAt: Date.now()
    });
    onSuccess('Saldo berhasil disesuaikan!');
  };
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4">
        <h3 className="font-extrabold text-lg">Sesuaikan Saldo {wallet.nama}</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="text" value={saldoTarget} onChange={(e) => setSaldoTarget(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-lg font-extrabold" />
          <button type="submit" className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl">Simpan</button>
        </form>
      </div>
    </div>
  );
}

function ModalTambahAnggaran({ onClose, roomCode, onSuccess }) {
  const [kategoriId, setKategoriId] = useState('dapur');
  const [batasNominal, setBatasNominal] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    const numBatas = Number(batasNominal.replace(/\D/g, ''));
    if (!numBatas) return;
    const katObj = KATEGORI_PENGELUARAN.find(k => k.id === kategoriId);
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', `room_${roomCode}_budgets`, kategoriId), {
      kategoriId,
      kategoriNama: katObj?.nama || 'Kategori',
      batasNominal: numBatas,
      updatedAt: Date.now()
    });
    onSuccess('Anggaran disimpan!');
  };
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4">
        <div className="flex justify-between"><h3 className="font-extrabold">Atur Anggaran</h3><button onClick={onClose}><X className="w-5 h-5" /></button></div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <select value={kategoriId} onChange={(e) => setKategoriId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold">
            {KATEGORI_PENGELUARAN.map(k => <option key={k.id} value={k.id}>{k.ikon} {k.nama}</option>)}
          </select>
          <input type="text" required placeholder="Batas Nominal (Rp)" value={batasNominal} onChange={(e) => setBatasNominal(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 font-extrabold" />
          <button type="submit" className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl">Simpan</button>
        </form>
      </div>
    </div>
  );
}

function ModalBuatTarget({ onClose, roomCode, onSuccess }) {
  const [nama, setNama] = useState('');
  const [targetNominal, setTargetNominal] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    const numTarget = Number(targetNominal.replace(/\D/g, ''));
    if (!nama || !numTarget) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', `room_${roomCode}_goals`), {
      nama,
      targetNominal: numTarget,
      terkumpulNominal: 0,
      ikon: '🎯',
      createdAt: Date.now()
    });
    onSuccess('Target dibuat!');
  };
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4">
        <div className="flex justify-between"><h3 className="font-extrabold">Target Tabungan Baru</h3><button onClick={onClose}><X className="w-5 h-5" /></button></div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="text" required placeholder="Nama Target" value={nama} onChange={(e) => setNama(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <input type="text" required placeholder="Target Nominal (Rp)" value={targetNominal} onChange={(e) => setTargetNominal(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-extrabold" />
          <button type="submit" className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl">Simpan</button>
        </form>
      </div>
    </div>
  );
}

function ModalSetorTabungan({ goal, onClose, userProfile, onSuccess }) {
  const [jumlahSetor, setJumlahSetor] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    const numSetor = Number(jumlahSetor.replace(/\D/g, ''));
    if (!numSetor) return;
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', `room_${userProfile.roomCode}_goals`, goal.id), {
      terkumpulNominal: (Number(goal.terkumpulNominal) || 0) + numSetor
    });
    onSuccess('Setoran berhasil ditambahkan!');
  };
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4">
        <div className="flex justify-between"><h3 className="font-extrabold">Setor ke {goal.nama}</h3><button onClick={onClose}><X className="w-5 h-5" /></button></div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="text" required placeholder="Nominal Setoran (Rp)" value={jumlahSetor} onChange={(e) => setJumlahSetor(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 font-extrabold" />
          <button type="submit" className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl">Setor Sekarang</button>
        </form>
      </div>
    </div>
  );
}
