import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Droplets,
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  Scale,
  CheckCircle2,
  Clock,
  Search,
  Trash2,
  Edit3,
  LogOut,
  RefreshCw,
  Cloud,
  CloudOff,
  FileSpreadsheet,
  Database,
  Share2,
  AlertTriangle,
  Lock,
  Mail,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  X,
  Info,
  Download
} from 'lucide-react';

// ============================================================================
// 1. SUPABASE BULUT BAĞLANTI AYARLARI & ZEYTİNYAĞI YOĞUNLUK SABİTİ
// ============================================================================
const SUPABASE_URL = 'https://xmciwbywcimclwmatcxy.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_5NSIpoaI8NPD4ikof9bdjQ_Wd6okV8-';
const SESSION_STORAGE_KEY = 'fedem_supabase_session';
const CACHE_STORAGE_KEY = 'fedem_cached_transactions_v1';
const OFFLINE_QUEUE_KEY = 'fedem_offline_queue_v1';

// Sızma zeytinyağı özgül ağırlığı: 1 Litre = 0.916 KG (1 KG = ~1.0917 Litre)
const OLIVE_OIL_DENSITY = 0.916;

// ============================================================================
// 2. ORİJİNAL FEDEM ZEYTİNYAĞI VEKTÖREL LOGO (SVG)
// ============================================================================
const FedemLogo = ({ className = 'w-56 h-auto', compact = false }) => (
  <svg
    viewBox="0 0 560 300"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Fedem Zeytinyağı Logosu"
  >
    <ellipse
      cx="280"
      cy="150"
      rx="262"
      ry="132"
      fill="#FFFFFF"
      stroke="#142E18"
      strokeWidth={compact ? '9' : '7'}
    />
    <path
      d="M 48 150 C 48 80, 150 26, 280 26 C 142 26, 36 82, 36 150 C 36 218, 142 274, 280 274 C 150 274, 48 220, 48 150 Z"
      fill="#D4B12A"
    />
    <path
      d="M 512 150 C 512 80, 410 26, 280 26 C 418 26, 524 82, 524 150 C 524 218, 418 274, 280 274 C 410 274, 512 220, 512 150 Z"
      fill="#D4B12A"
    />
    <text
      x="274"
      y="182"
      textAnchor="middle"
      fill="#142E18"
      fontFamily="Georgia, 'Times New Roman', serif"
      fontWeight="bold"
      fontSize="126"
      letterSpacing="-3"
    >
      fedem
    </text>
    <g transform="translate(362, 52) rotate(-8)">
      <path
        d="M 0 58 Q 48 34, 112 36"
        stroke="#5C6B28"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="22" cy="40" rx="14" ry="5" transform="rotate(-38 22 40)" fill="#738C36" />
      <ellipse cx="48" cy="28" rx="15" ry="5" transform="rotate(-32 48 28)" fill="#89A342" />
      <ellipse cx="78" cy="24" rx="14" ry="4.5" transform="rotate(-22 78 24)" fill="#738C36" />
      <ellipse cx="104" cy="30" rx="13" ry="4.5" transform="rotate(12 104 30)" fill="#89A342" />
      <ellipse cx="34" cy="57" rx="13" ry="4.5" transform="rotate(28 34 57)" fill="#62782D" />
      <ellipse cx="66" cy="52" rx="14" ry="4.5" transform="rotate(24 66 52)" fill="#738C36" />
      <ellipse cx="94" cy="48" rx="13" ry="4.5" transform="rotate(26 94 48)" fill="#62782D" />
      <ellipse cx="42" cy="20" rx="8" ry="10.5" transform="rotate(-15 42 20)" fill="#381A2E" />
      <ellipse cx="55" cy="17" rx="7.5" ry="10" transform="rotate(10 55 17)" fill="#24161D" />
      <ellipse cx="24" cy="60" rx="7.5" ry="9.5" transform="rotate(-20 24 60)" fill="#24161D" />
      <ellipse cx="68" cy="39" rx="8" ry="10.5" transform="rotate(15 68 39)" fill="#2E1826" />
      <ellipse cx="83" cy="33" rx="7.5" ry="10" transform="rotate(-10 83 33)" fill="#1E1419" />
      <ellipse cx="81" cy="50" rx="8" ry="10" transform="rotate(25 81 50)" fill="#381A2E" />
      <circle cx="40" cy="16" r="1.8" fill="#FFFFFF" fillOpacity="0.45" />
      <circle cx="66" cy="35" r="1.8" fill="#FFFFFF" fillOpacity="0.45" />
      <circle cx="81" cy="29" r="1.6" fill="#FFFFFF" fillOpacity="0.45" />
    </g>
    <g transform="translate(463, 148)">
      <path
        d="M 12 0 C 12 0, 24 18, 24 28 C 24 35.2, 18.6 41, 12 41 C 5.4 41, 0 35.2, 0 28 C 0 18, 12 0, 12 0 Z"
        fill="#E5C124"
        stroke="#B59410"
        strokeWidth="1.2"
      />
      <path
        d="M 7 25 C 6.5 30, 8.5 34.5, 11.5 35.5"
        stroke="#FFF8C9"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </g>
    <rect x="135" y="202" width="290" height="34" rx="4" fill="#9E9B18" />
    <text
      x="280"
      y="225"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="bold"
      fontSize="19"
      letterSpacing="7.5"
    >
      ZEYTİNYAĞI
    </text>
  </svg>
);

// ============================================================================
// 3. YARDIMCI FORMAT & ONDALIK (VİRGÜL/NOKTA) FONKSİYONLARI
// ============================================================================
const parseDecimal = (val) => {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  const normalized = String(val).trim().replace(/\s+/g, '').replace(/,/g, '.');
  const parsed = parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
};

const sanitizeDecimalInput = (raw) => {
  const cleaned = String(raw).replace(/[^0-9.,]/g, '');
  const parts = cleaned.split(/[.,]/);
  if (parts.length <= 1) return cleaned;
  const separator = cleaned.includes(',') ? ',' : '.';
  return `${parts[0]}${separator}${parts.slice(1).join('')}`;
};

const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return (
    new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(num) + ' ₺'
  );
};

const formatNumber = (val, decimals = 2) => {
  const num = Number(val) || 0;
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals
  }).format(num);
};

// ============================================================================
// 4. ANA UYGULAMA BİLEŞENİ
// ============================================================================
export default function App() {
  // --- AUTH STATE ---
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // --- DATA & SYNC STATE ---
  const [transactions, setTransactions] = useState(() => {
    try {
      const cached = localStorage.getItem(CACHE_STORAGE_KEY);
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [offlineQueue, setOfflineQueue] = useState(() => {
    try {
      const savedQ = localStorage.getItem(OFFLINE_QUEUE_KEY);
      return savedQ ? JSON.parse(savedQ) : [];
    } catch {
      return [];
    }
  });
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [cloudStatus, setCloudStatus] = useState('connected');
  const [lastSyncTime, setLastSyncTime] = useState(null);

  // --- UI & MODAL STATE ---
  const [activeModal, setActiveModal] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // --- FILTER & SEARCH STATE ---
  const [filterTab, setFilterTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // --- FORM STATES ---
  const todayStr = new Date().toISOString().split('T')[0];

  const [purchaseForm, setPurchaseForm] = useState({
    date: todayStr,
    party: '',
    origin: 'Erdek',
    lot: '2026-P01',
    acidity: '0.3 dizem',
    olive_kg: '',
    unit_price: '',
    pressing_fee: '',
    yield_pct: '',
    paid: true,
    notes: ''
  });

  const [saleForm, setSaleForm] = useState({
    date: todayStr,
    party: '',
    packaging: '5L Teneke',
    lot: '2026-P01',
    oil_liters: '',
    unit_price: '440',
    paid: true,
    notes: ''
  });

  const [expenseForm, setExpenseForm] = useState({
    date: todayStr,
    party: '',
    category: 'Sıkım Ücreti',
    total_amount: '',
    paid: true,
    notes: ''
  });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3800);
  }, []);

  const persistSession = (newSession) => {
    setSession(newSession);
    if (newSession) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  };

  const saveTransactionsCache = useCallback((list) => {
    try {
      localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Depolama doluysa sessizce geç
    }
  }, []);

  const persistOfflineQueue = useCallback((queueList) => {
    setOfflineQueue(queueList);
    try {
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queueList));
    } catch {
      // Depolama hatası
    }
  }, []);

  // ==========================================================================
  // SUPABASE AUTHENTICATION
  // ==========================================================================
  const refreshSupabaseSession = useCallback(async (currentRefreshToken) => {
    if (!currentRefreshToken) return null;
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_PUBLISHABLE_KEY
        },
        body: JSON.stringify({ refresh_token: currentRefreshToken })
      });
      if (!res.ok) return null;
      const data = await res.json();
      const updated = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        user: data.user
      };
      persistSession(updated);
      return updated;
    } catch {
      return null;
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_PUBLISHABLE_KEY
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        const errMsg =
          data.error_description || data.msg || 'Giriş başarısız. E-posta veya şifrenizi kontrol edin.';
        if (errMsg.toLowerCase().includes('invalid login')) {
          setAuthError('E-posta adresi veya şifre hatalı. Lütfen kontrol edip tekrar deneyin.');
        } else if (errMsg.toLowerCase().includes('email not confirmed')) {
          setAuthError('E-posta adresi onaylanmamış. Supabase panelinden Auto Confirm seçeneğini kontrol edin.');
        } else {
          setAuthError(errMsg);
        }
        setAuthLoading(false);
        return;
      }

      const authData = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        user: data.user
      };
      persistSession(authData);
      showToast('Supabase bulut hesabına başarıyla bağlanıldı!');
    } catch {
      setAuthError('Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    persistSession(null);
    setTransactions([]);
    localStorage.removeItem(CACHE_STORAGE_KEY);
    showToast('Güvenli çıkış yapıldı.', 'info');
  };

  // ==========================================================================
  // SUPABASE POSTGREST VERİTABANI & ÇEVRİMDIŞI KUYRUK İŞLEMLERİ
  // ==========================================================================
  const authorizedFetch = useCallback(
    async (endpoint, options = {}) => {
      if (!session?.access_token) throw new Error('Oturum bulunamadı');

      const makeRequest = async (token) => {
        return fetch(`${SUPABASE_URL}${endpoint}`, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${token}`,
            ...(options.headers || {})
          }
        });
      };

      let res = await makeRequest(session.access_token);

      if (res.status === 401 && session.refresh_token) {
        const refreshed = await refreshSupabaseSession(session.refresh_token);
        if (refreshed?.access_token) {
          res = await makeRequest(refreshed.access_token);
        } else {
          persistSession(null);
          throw new Error('Oturum süreniz doldu, lütfen tekrar giriş yapın.');
        }
      }

      return res;
    },
    [session, refreshSupabaseSession]
  );

  const fetchTransactions = useCallback(
    async (silent = false) => {
      if (!session?.access_token) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setCloudStatus('offline');
        return;
      }
      if (!silent) setIsSyncing(true);
      setCloudStatus('syncing');

      try {
        const res = await authorizedFetch(
          '/rest/v1/fedem_transactions?select=*&order=date.desc,created_at.desc'
        );
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(errText || 'Veriler çekilemedi');
        }
        const rows = await res.json();
        const serverRows = Array.isArray(rows) ? rows : [];

        const pendingInserts = offlineQueue
          .filter((op) => op.action === 'insert')
          .map((op) => ({ ...op.payload, _offlinePending: true }));

        const merged = [...pendingInserts, ...serverRows];
        setTransactions(merged);
        saveTransactionsCache(merged);
        setCloudStatus('connected');
        setLastSyncTime(new Date());
      } catch (err) {
        setCloudStatus(navigator.onLine ? 'error' : 'offline');
        if (!silent && navigator.onLine) {
          showToast(err.message || 'Bulut senkronizasyon hatası oluştu.', 'error');
        }
      } finally {
        setIsSyncing(false);
      }
    },
    [session, authorizedFetch, showToast, offlineQueue, saveTransactionsCache]
  );

  const flushOfflineQueue = useCallback(async () => {
    if (!session?.access_token || offlineQueue.length === 0) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    setIsSyncing(true);
    setCloudStatus('syncing');
    const remaining = [];
    let syncedCount = 0;

    for (const op of offlineQueue) {
      try {
        if (op.action === 'insert') {
          const cleanPayload = { ...op.payload };
          delete cleanPayload._offlinePending;
          delete cleanPayload._extractedOilKg;
          const res = await authorizedFetch('/rest/v1/fedem_transactions', {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify(cleanPayload)
          });
          if (!res.ok) throw new Error('Insert sync failed');
          syncedCount += 1;
        } else if (op.action === 'update') {
          const cleanPayload = { ...op.payload };
          delete cleanPayload._offlinePending;
          delete cleanPayload._extractedOilKg;
          const res = await authorizedFetch(
            `/rest/v1/fedem_transactions?id=eq.${encodeURIComponent(op.id)}`,
            {
              method: 'PATCH',
              body: JSON.stringify(cleanPayload)
            }
          );
          if (!res.ok) throw new Error('Update sync failed');
          syncedCount += 1;
        } else if (op.action === 'toggle_paid') {
          const res = await authorizedFetch(
            `/rest/v1/fedem_transactions?id=eq.${encodeURIComponent(op.id)}`,
            {
              method: 'PATCH',
              body: JSON.stringify({ paid: op.paid })
            }
          );
          if (!res.ok) throw new Error('Patch sync failed');
          syncedCount += 1;
        } else if (op.action === 'delete') {
          const res = await authorizedFetch(
            `/rest/v1/fedem_transactions?id=eq.${encodeURIComponent(op.id)}`,
            {
              method: 'DELETE'
            }
          );
          if (!res.ok) throw new Error('Delete sync failed');
          syncedCount += 1;
        }
      } catch {
        remaining.push(op);
      }
    }

    persistOfflineQueue(remaining);

    if (syncedCount > 0) {
      showToast(
        `İnternet bağlandı! Çevrimdışı kaydedilen ${syncedCount} işlem buluta yedeklendi.`
      );
    }

    await fetchTransactions(true);
  }, [session, offlineQueue, authorizedFetch, persistOfflineQueue, showToast, fetchTransactions]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setCloudStatus('syncing');
      flushOfflineQueue();
    };
    const handleOffline = () => {
      setIsOnline(false);
      setCloudStatus('offline');
      showToast('İnternet bağlantısı kesildi. Çevrimdışı moda geçildi.', 'info');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [flushOfflineQueue, showToast]);

  useEffect(() => {
    if (session?.access_token) {
      if (navigator.onLine) {
        if (offlineQueue.length > 0) {
          flushOfflineQueue();
        } else {
          fetchTransactions();
        }
      } else {
        setCloudStatus('offline');
      }
    }
  }, [session?.access_token]);

  const insertTransaction = async (record) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const offlineRecord = { ...record, _offlinePending: true };
      const updatedList = [offlineRecord, ...transactions];
      setTransactions(updatedList);
      saveTransactionsCache(updatedList);
      persistOfflineQueue([...offlineQueue, { action: 'insert', payload: record }]);
      setCloudStatus('offline');
      showToast('Çevrimdışı kaydedildi! İnternet gelince otomatik buluta yedeklenecek.', 'info');
      return true;
    }

    setIsSyncing(true);
    try {
      const res = await authorizedFetch('/rest/v1/fedem_transactions', {
        method: 'POST',
        headers: {
          Prefer: 'return=representation'
        },
        body: JSON.stringify(record)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Kayıt buluta eklenemedi.');
      }

      await fetchTransactions(true);
      return true;
    } catch {
      const offlineRecord = { ...record, _offlinePending: true };
      const updatedList = [offlineRecord, ...transactions];
      setTransactions(updatedList);
      saveTransactionsCache(updatedList);
      persistOfflineQueue([...offlineQueue, { action: 'insert', payload: record }]);
      setCloudStatus('offline');
      setIsSyncing(false);
      showToast('Bağlantı zayıf: Kayıt telefona alındı, internet gelince buluta aktarılacak.', 'info');
      return true;
    }
  };

  const updateTransaction = async (id, updatedFields) => {
    const updatedList = transactions.map((item) =>
      item.id === id ? { ...item, ...updatedFields } : item
    );
    setTransactions(updatedList);
    saveTransactionsCache(updatedList);

    const targetTx = transactions.find((t) => t.id === id);

    if ((typeof navigator !== 'undefined' && !navigator.onLine) || targetTx?._offlinePending) {
      const isAlreadyInInsertQueue = offlineQueue.some(
        (op) => op.action === 'insert' && op.payload.id === id
      );
      if (isAlreadyInInsertQueue) {
        const updatedQueue = offlineQueue.map((op) =>
          op.action === 'insert' && op.payload.id === id
            ? { ...op, payload: { ...op.payload, ...updatedFields } }
            : op
        );
        persistOfflineQueue(updatedQueue);
      } else {
        persistOfflineQueue([...offlineQueue, { action: 'update', id, payload: updatedFields }]);
      }
      setCloudStatus('offline');
      showToast('Çevrimdışı güncellendi. İnternet gelince buluta işlenecek.', 'info');
      return true;
    }

    setIsSyncing(true);
    try {
      const res = await authorizedFetch(
        `/rest/v1/fedem_transactions?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(updatedFields)
        }
      );

      if (!res.ok) {
        throw new Error('Kayıt güncellenemedi.');
      }

      await fetchTransactions(true);
      return true;
    } catch {
      persistOfflineQueue([...offlineQueue, { action: 'update', id, payload: updatedFields }]);
      setCloudStatus('offline');
      setIsSyncing(false);
      showToast('Değişiklik telefona kaydedildi, internet gelince buluta aktarılacak.', 'info');
      return true;
    }
  };

  const togglePaymentStatus = async (tx) => {
    const nextPaid = !tx.paid;
    const updatedList = transactions.map((item) =>
      item.id === tx.id ? { ...item, paid: nextPaid } : item
    );
    setTransactions(updatedList);
    saveTransactionsCache(updatedList);

    if ((typeof navigator !== 'undefined' && !navigator.onLine) || tx._offlinePending) {
      const updatedQueue = offlineQueue.map((op) =>
        op.action === 'insert' && op.payload.id === tx.id
          ? { ...op, payload: { ...op.payload, paid: nextPaid } }
          : op
      );
      const isAlreadyInInsertQueue = offlineQueue.some(
        (op) => op.action === 'insert' && op.payload.id === tx.id
      );
      if (isAlreadyInInsertQueue) {
        persistOfflineQueue(updatedQueue);
      } else {
        persistOfflineQueue([...offlineQueue, { action: 'toggle_paid', id: tx.id, paid: nextPaid }]);
      }
      showToast('Çevrimdışı güncellendi. İnternet gelince buluta işlenecek.', 'info');
      return;
    }

    try {
      const res = await authorizedFetch(
        `/rest/v1/fedem_transactions?id=eq.${encodeURIComponent(tx.id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ paid: nextPaid })
        }
      );

      if (!res.ok) {
        throw new Error('Ödeme durumu güncellenemedi.');
      }

      showToast(
        nextPaid
          ? 'Ödeme durumu "ÖDENDİ / TAHSİL EDİLDİ" olarak buluta işlendi.'
          : 'Kayıt "ÖDEME BEKLİYOR" olarak güncellendi.',
        'success'
      );
      await fetchTransactions(true);
    } catch {
      persistOfflineQueue([...offlineQueue, { action: 'toggle_paid', id: tx.id, paid: nextPaid }]);
      setCloudStatus('offline');
      showToast('Değişiklik telefona kaydedildi, internet gelince buluta gönderilecek.', 'info');
    }
  };

  const handleDeleteRecord = async (id) => {
    const targetTx = transactions.find((t) => t.id === id);
    const updatedList = transactions.filter((t) => t.id !== id);
    setTransactions(updatedList);
    saveTransactionsCache(updatedList);
    setDeleteConfirmId(null);

    if ((typeof navigator !== 'undefined' && !navigator.onLine) || targetTx?._offlinePending) {
      const filteredQ = offlineQueue.filter(
        (op) => !(op.action === 'insert' && op.payload.id === id)
      );
      if (!targetTx?._offlinePending) {
        filteredQ.push({ action: 'delete', id });
      }
      persistOfflineQueue(filteredQ);
      showToast('Kayıt çevrimdışı listeden silindi.', 'info');
      return;
    }

    setIsSyncing(true);
    try {
      const res = await authorizedFetch(
        `/rest/v1/fedem_transactions?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'DELETE'
        }
      );

      if (!res.ok) {
        throw new Error('Kayıt silinemedi.');
      }

      showToast('Kayıt bulut veritabanından silindi.', 'info');
      await fetchTransactions(true);
    } catch {
      persistOfflineQueue([...offlineQueue, { action: 'delete', id }]);
      setCloudStatus('offline');
      setIsSyncing(false);
      showToast('Silme işlemi kuyruğa alındı, internet gelince buluttan silinecek.', 'info');
    }
  };

  // ==========================================================================
  // 5. CANLI HESAPLAMALAR VE ÖZET İSTATİSTİKLER (MEVCUT + YENİ TÜM KAYITLARDA 0.916 LİTRE DÖNÜŞÜMÜ)
  // ==========================================================================
  const normalizedTransactions = useMemo(() => {
    return transactions.map((tx) => {
      if (tx.type === 'purchase') {
        const kg = Number(tx.olive_kg) || 0;
        const yPct = Number(tx.yield_pct) || 0;
        const extractedKg = (kg * yPct) / 100;
        // Mevcut ve yeni tüm zeytin alımlarında çıkan yağı (KG) 0.916 ile bölerek gerçek Litreye çevir
        const computedLiters =
          extractedKg > 0
            ? Number((extractedKg / OLIVE_OIL_DENSITY).toFixed(2))
            : Number(tx.oil_liters) || 0;

        return {
          ...tx,
          _extractedOilKg: Number(extractedKg.toFixed(2)),
          oil_liters: computedLiters
        };
      }
      return tx;
    });
  }, [transactions]);

  const stats = useMemo(() => {
    let totalOliveKg = 0;
    let totalProducedOilKg = 0;
    let totalProducedLiters = 0;
    let totalSoldLiters = 0;

    let totalOutflow = 0;
    let totalInflow = 0;

    let cashCollected = 0;
    let cashPaidOut = 0;

    let receivablesPending = 0;
    let payablesPending = 0;

    normalizedTransactions.forEach((tx) => {
      const amt = Number(tx.total_amount) || 0;

      if (tx.type === 'purchase') {
        const kg = Number(tx.olive_kg) || 0;
        const yPct = Number(tx.yield_pct) || 0;
        totalOliveKg += kg;
        totalProducedOilKg += (kg * yPct) / 100;
        totalProducedLiters += Number(tx.oil_liters) || 0;
        totalOutflow += amt;
        if (tx.paid) cashPaidOut += amt;
        else payablesPending += amt;
      } else if (tx.type === 'expense') {
        totalOutflow += amt;
        if (tx.paid) cashPaidOut += amt;
        else payablesPending += amt;
      } else if (tx.type === 'sale') {
        totalSoldLiters += Number(tx.oil_liters) || 0;
        totalInflow += amt;
        if (tx.paid) cashCollected += amt;
        else receivablesPending += amt;
      }
    });

    const netSeasonBalance = Number((totalInflow - totalOutflow).toFixed(2));
    const netCashInHand = Number((cashCollected - cashPaidOut).toFixed(2));
    const stockLiters = Number((totalProducedLiters - totalSoldLiters).toFixed(2));
    const stockKg = Number((stockLiters * OLIVE_OIL_DENSITY).toFixed(2));
    const avgYieldPct = totalOliveKg > 0 ? (totalProducedOilKg / totalOliveKg) * 100 : 0;
    const avgCostPerLiter = totalProducedLiters > 0 ? totalOutflow / totalProducedLiters : 0;

    return {
      totalOliveKg,
      totalProducedOilKg,
      totalProducedLiters,
      totalSoldLiters,
      stockLiters,
      stockKg,
      avgYieldPct,
      avgCostPerLiter,
      totalOutflow,
      totalInflow,
      netSeasonBalance,
      netCashInHand,
      receivablesPending,
      payablesPending
    };
  }, [normalizedTransactions]);

  const filteredTransactions = useMemo(() => {
    return normalizedTransactions.filter((tx) => {
      if (filterTab === 'purchase' && tx.type !== 'purchase') return false;
      if (filterTab === 'sale' && tx.type !== 'sale') return false;
      if (filterTab === 'expense' && tx.type !== 'expense') return false;
      if (filterTab === 'unpaid' && tx.paid) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${tx.party || ''} ${tx.origin || ''} ${tx.lot || ''} ${tx.notes || ''} ${tx.acidity || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [normalizedTransactions, filterTab, searchQuery]);

  // ==========================================================================
  // 6. DIŞA AKTARMA, YEDEKLEME & WHATSAPP FİŞİ
  // ==========================================================================
  const handleExportJSON = () => {
    if (normalizedTransactions.length === 0) {
      showToast('Yedeklenecek kayıt bulunmuyor.', 'error');
      return;
    }

    const blob = new Blob([JSON.stringify(normalizedTransactions, null, 2)], {
      type: 'application/json;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `fedem-2026-2027-yedek-${todayStr}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('JSON veri yedeği indirildi!');
  };

  const handleClearAllCloudRecords = async () => {
    setIsSyncing(true);
    try {
      const res = await authorizedFetch('/rest/v1/fedem_transactions?id=neq.NULL_PLACEHOLDER', {
        method: 'DELETE'
      });
      if (!res.ok) {
        throw new Error('Kayıtlar temizlenemedi.');
      }
      setClearConfirmOpen(false);
      setActiveModal(null);
      showToast('Tüm bulut kayıtları temizlendi.', 'info');
      await fetchTransactions(true);
    } catch (err) {
      showToast(err.message, 'error');
      setIsSyncing(false);
    }
  };

  const handleExportCSV = () => {
    if (normalizedTransactions.length === 0) {
      showToast('Dışa aktarılacak kayıt bulunmuyor.', 'error');
      return;
    }

    const headers = [
      'Tarih',
      'İşlem Tipi',
      'Üretici / Müşteri / Açıklama',
      'Bölge',
      'Parti (Lot)',
      'Asit (Dizem)',
      'Zeytin (KG)',
      'Randıman (%)',
      'Çıkan Yağ (KG)',
      'Yağ Hacmi (Litre - 0.916)',
      'Birim Fiyat (TL)',
      'Tutar (-/+ TL)',
      'Ödeme Durumu',
      'Notlar'
    ];

    const rows = normalizedTransactions.map((tx) => {
      const typeLabel =
        tx.type === 'purchase' ? 'Zeytin Alımı (-)' : tx.type === 'sale' ? 'Yağ Satışı (+)' : 'Masraf (-)';
      const signedAmount = tx.type === 'sale' ? Number(tx.total_amount) : -Number(tx.total_amount);
      const extractedOilKg =
        tx.type === 'purchase'
          ? Number((((Number(tx.olive_kg) || 0) * (Number(tx.yield_pct) || 0)) / 100).toFixed(2))
          : 0;
      return [
        tx.date,
        typeLabel,
        `"${(tx.party || '').replace(/"/g, '""')}"`,
        tx.origin || '',
        tx.lot || '',
        tx.acidity || '',
        tx.olive_kg || 0,
        tx.yield_pct || 0,
        extractedOilKg,
        tx.oil_liters || 0,
        tx.unit_price || 0,
        signedAmount,
        tx.paid ? 'Ödendi' : 'Bekliyor',
        `"${(tx.notes || '').replace(/"/g, '""')}"`
      ].join(';');
    });

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `fedem-2026-2027-rapor-${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Excel uyumlu CSV raporu indirildi!');
  };

  const handleShareWhatsApp = (tx) => {
    let text = `*FEDEM ZEYTİNYAĞI (2026/2027)*\n`;
    text += `📅 Tarih: ${tx.date}\n`;

    if (tx.type === 'purchase') {
      const extractedKg = ((Number(tx.olive_kg) || 0) * (Number(tx.yield_pct) || 0)) / 100;
      text += `🫒 *Zeytin Alım & Sıkım Fişi*\n`;
      text += `👤 Üretici: ${tx.party}\n`;
      if (tx.origin) text += `📍 Bölge: ${tx.origin} (${tx.lot || '-'})\n`;
      text += `⚖️ Alınan Zeytin: ${formatNumber(tx.olive_kg, 2)} kg\n`;
      text += `📊 Randıman: %${formatNumber(tx.yield_pct, 2)} (${formatNumber(extractedKg, 2)} kg yağ)\n`;
      text += `🛢️ Net Hacim (0,916): *${formatNumber(tx.oil_liters, 2)} Litre Yağ*\n`;
      text += `💰 Toplam Tutar: ${formatCurrency(tx.total_amount)}\n`;
      text += `📌 Durum: ${tx.paid ? '✅ ÖDENDİ' : '⏳ ÖDEME BEKLİYOR'}`;
    } else if (tx.type === 'sale') {
      text += `🍾 *Zeytinyağı Satış Fişi*\n`;
      text += `👤 Müşteri: ${tx.party}\n`;
      text += `🛢️ Miktar: *${formatNumber(tx.oil_liters, 2)} Litre* (${formatCurrency(tx.unit_price)}/L)\n`;
      text += `💰 Toplam Tutar: ${formatCurrency(tx.total_amount)}\n`;
      text += `📌 Tahsilat: ${tx.paid ? '✅ TAHSİL EDİLDİ' : '⏳ ÖDEME BEKLİYOR'}`;
    } else {
      text += `🧾 *Gider Kaydı*\n`;
      text += `📝 Açıklama: ${tx.party}\n`;
      text += `💰 Tutar: ${formatCurrency(tx.total_amount)}\n`;
      text += `📌 Durum: ${tx.paid ? '✅ ÖDENDİ' : '⏳ ÖDEME BEKLİYOR'}`;
    }

    if (tx.notes) {
      text += `\n🗒️ Not: ${tx.notes}`;
    }

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  // ==========================================================================
  // 7. KAYIT AÇMA / DÜZENLEME & FORM GÖNDERME İŞLEYİCİLERİ
  // ==========================================================================
  const openNewModal = (modalType) => {
    setEditingId(null);
    if (modalType === 'purchase') {
      setPurchaseForm({
        date: todayStr,
        party: '',
        origin: 'Erdek',
        lot: '2026-P01',
        acidity: '0.3 dizem',
        olive_kg: '',
        unit_price: '',
        pressing_fee: '',
        yield_pct: '',
        paid: true,
        notes: ''
      });
    } else if (modalType === 'sale') {
      setSaleForm({
        date: todayStr,
        party: '',
        packaging: '5L Teneke',
        lot: '2026-P01',
        oil_liters: '',
        unit_price: '440',
        paid: true,
        notes: ''
      });
    } else if (modalType === 'expense') {
      setExpenseForm({
        date: todayStr,
        party: '',
        category: 'Sıkım Ücreti',
        total_amount: '',
        paid: true,
        notes: ''
      });
    }
    setActiveModal(modalType);
  };

  const openEditModal = (tx) => {
    setEditingId(tx.id);

    if (tx.type === 'purchase') {
      const kg = Number(tx.olive_kg) || 0;
      const uPrice = Number(tx.unit_price) || 0;
      const total = Number(tx.total_amount) || 0;
      const inferredPressing = Math.max(0, Number((total - kg * uPrice).toFixed(2)));
      const cleanNote = (tx.notes || '').replace(/^Sıkım Ücreti:\s*[^•]+(•\s*)?/i, '');

      setPurchaseForm({
        date: tx.date || todayStr,
        party: tx.party || '',
        origin: tx.origin || 'Erdek',
        lot: tx.lot || '2026-P01',
        acidity: tx.acidity || '',
        olive_kg: kg ? String(kg).replace('.', ',') : '',
        unit_price: uPrice ? String(uPrice).replace('.', ',') : '',
        pressing_fee: inferredPressing > 0 ? String(inferredPressing).replace('.', ',') : '',
        yield_pct: tx.yield_pct ? String(tx.yield_pct).replace('.', ',') : '',
        paid: Boolean(tx.paid),
        notes: cleanNote
      });
      setActiveModal('purchase');
    } else if (tx.type === 'sale') {
      const noteParts = (tx.notes || '').split('•').map((s) => s.trim());
      const knownPackages = [
        '5L Teneke',
        '1L Cam Şişe',
        '2L Teneke',
        '18L Büyük Teneke',
        'Dökme (Litre)'
      ];
      let pkg = '5L Teneke';
      let restNotes = tx.notes || '';
      if (noteParts.length > 0 && knownPackages.includes(noteParts[0])) {
        pkg = noteParts[0];
        restNotes = noteParts.slice(1).join(' • ');
      }

      setSaleForm({
        date: tx.date || todayStr,
        party: tx.party || '',
        packaging: pkg,
        lot: tx.lot || '2026-P01',
        oil_liters: tx.oil_liters ? String(tx.oil_liters).replace('.', ',') : '',
        unit_price: tx.unit_price ? String(tx.unit_price).replace('.', ',') : '',
        paid: Boolean(tx.paid),
        notes: restNotes
      });
      setActiveModal('sale');
    } else {
      const colonIdx = (tx.party || '').indexOf(':');
      let cat = 'Diğer Gider';
      let desc = tx.party || '';
      if (colonIdx > -1) {
        cat = tx.party.slice(0, colonIdx).trim();
        desc = tx.party.slice(colonIdx + 1).trim();
      }

      setExpenseForm({
        date: tx.date || todayStr,
        party: desc,
        category: cat,
        total_amount: tx.total_amount ? String(tx.total_amount).replace('.', ',') : '',
        paid: Boolean(tx.paid),
        notes: tx.notes || ''
      });
      setActiveModal('expense');
    }
  };

  const handlePurchaseSubmit = async (e) => {
    e.preventDefault();
    const kg = parseDecimal(purchaseForm.olive_kg);
    const price = parseDecimal(purchaseForm.unit_price);
    const pressingFee = parseDecimal(purchaseForm.pressing_fee);
    const yieldPct = parseDecimal(purchaseForm.yield_pct);

    if (!purchaseForm.party.trim() || kg <= 0 || price <= 0) {
      showToast('Lütfen üretici adı, zeytin miktarı (kg) ve kg fiyatını girin.', 'error');
      return;
    }

    // Kantardan çıkan yağ (KG) = Zeytin (KG) * Randıman %
    const extractedOilKg = (kg * yieldPct) / 100;
    // Gerçek Hacim (Litre) = Çıkan Yağ (KG) / 0.916
    const oilLiters = Number((extractedOilKg / OLIVE_OIL_DENSITY).toFixed(2));

    const oliveCost = kg * price;
    const totalAmount = Number((oliveCost + pressingFee).toFixed(2));

    const feeNote = pressingFee > 0 ? `Sıkım Ücreti: ${formatCurrency(pressingFee)}` : '';
    const combinedNotes = [feeNote, purchaseForm.notes.trim()].filter(Boolean).join(' • ');

    const payload = {
      type: 'purchase',
      date: purchaseForm.date,
      party: purchaseForm.party.trim(),
      origin: purchaseForm.origin,
      lot: purchaseForm.lot.trim() || '2026-P01',
      acidity: purchaseForm.acidity.trim(),
      olive_kg: kg,
      yield_pct: yieldPct,
      oil_liters: oilLiters,
      unit_price: price,
      total_amount: totalAmount,
      paid: purchaseForm.paid,
      notes: combinedNotes
    };

    if (editingId) {
      const ok = await updateTransaction(editingId, payload);
      if (ok) {
        setActiveModal(null);
        setEditingId(null);
        showToast(
          `Kayıt güncellendi: ${formatNumber(extractedOilKg, 2)} kg yağ = ${formatNumber(oilLiters, 2)} Litre!`
        );
      }
      return;
    }

    const newRecord = {
      id: `TX-${Date.now()}`,
      ...payload
    };

    const ok = await insertTransaction(newRecord);
    if (ok) {
      setActiveModal(null);
      showToast(
        `${formatNumber(extractedOilKg, 2)} kg yağ (${formatNumber(oilLiters, 2)} Litre) ve -${formatCurrency(totalAmount)} kaydedildi!`
      );
    }
  };

  const handleSaleSubmit = async (e) => {
    e.preventDefault();
    const liters = parseDecimal(saleForm.oil_liters);
    const price = parseDecimal(saleForm.unit_price);

    if (!saleForm.party.trim() || liters <= 0 || price <= 0) {
      showToast('Lütfen müşteri adı, satılan litre ve litre satış fiyatını girin.', 'error');
      return;
    }

    const totalAmount = Number((liters * price).toFixed(2));
    const combinedNotes = [saleForm.packaging, saleForm.notes.trim()].filter(Boolean).join(' • ');

    const payload = {
      type: 'sale',
      date: saleForm.date,
      party: saleForm.party.trim(),
      origin: '',
      lot: saleForm.lot.trim() || '2026-P01',
      acidity: '',
      olive_kg: 0,
      yield_pct: 0,
      oil_liters: liters,
      unit_price: price,
      total_amount: totalAmount,
      paid: saleForm.paid,
      notes: combinedNotes
    };

    if (editingId) {
      const ok = await updateTransaction(editingId, payload);
      if (ok) {
        setActiveModal(null);
        setEditingId(null);
        showToast(`Satış kaydı güncellendi (+${formatCurrency(totalAmount)})!`);
      }
      return;
    }

    const newRecord = {
      id: `TX-${Date.now()}`,
      ...payload
    };

    const ok = await insertTransaction(newRecord);
    if (ok) {
      setActiveModal(null);
      showToast(`${formatNumber(liters, 2)}L yağ satışı (+${formatCurrency(totalAmount)}) buluta kaydedildi!`);
    }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    const amount = parseDecimal(expenseForm.total_amount);

    if (!expenseForm.party.trim() || amount <= 0) {
      showToast('Lütfen masraf açıklaması ve tutarını girin.', 'error');
      return;
    }

    const payload = {
      type: 'expense',
      date: expenseForm.date,
      party: `${expenseForm.category}: ${expenseForm.party.trim()}`,
      origin: '',
      lot: '',
      acidity: '',
      olive_kg: 0,
      yield_pct: 0,
      oil_liters: 0,
      unit_price: 0,
      total_amount: Number(amount.toFixed(2)),
      paid: expenseForm.paid,
      notes: expenseForm.notes.trim()
    };

    if (editingId) {
      const ok = await updateTransaction(editingId, payload);
      if (ok) {
        setActiveModal(null);
        setEditingId(null);
        showToast(`Masraf kaydı güncellendi (-${formatCurrency(amount)})!`);
      }
      return;
    }

    const newRecord = {
      id: `TX-${Date.now()}`,
      ...payload
    };

    const ok = await insertTransaction(newRecord);
    if (ok) {
      setActiveModal(null);
      showToast(`Masraf kaydı (-${formatCurrency(amount)}) buluta işlendi.`);
    }
  };

  // Canlı form önizleme hesapları (0.916 özgül ağırlık dönüşümlü)
  const previewKg = parseDecimal(purchaseForm.olive_kg);
  const previewUnitPrice = parseDecimal(purchaseForm.unit_price);
  const previewPressingFee = parseDecimal(purchaseForm.pressing_fee);
  const previewYield = parseDecimal(purchaseForm.yield_pct);

  const previewExtractedOilKg = (previewKg * previewYield) / 100;
  const previewPurchaseLiters = previewExtractedOilKg / OLIVE_OIL_DENSITY;
  const previewPurchaseTotal = previewKg * previewUnitPrice + previewPressingFee;
  const previewPurchaseCostPerL =
    previewPurchaseLiters > 0 ? previewPurchaseTotal / previewPurchaseLiters : 0;

  const previewSaleLiters = parseDecimal(saleForm.oil_liters);
  const previewSalePrice = parseDecimal(saleForm.unit_price);
  const previewSaleTotal = previewSaleLiters * previewSalePrice;
  const previewSaleProfit = previewSaleLiters * (previewSalePrice - stats.avgCostPerLiter);

  // ==========================================================================
  // EKRAN 1: SUPABASE AUTH GİRİŞ EKRANI
  // ==========================================================================
  if (!session?.access_token) {
    return (
      <div className="min-h-screen bg-[#f8f8f5] flex flex-col justify-center items-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#e6e4dd] overflow-hidden">
          <div className="bg-gradient-to-b from-[#142e18] to-[#1d3f22] px-6 pt-8 pb-7 text-center relative">
            <div className="flex justify-center mb-3">
              <FedemLogo className="w-60 sm:w-64 h-auto" />
            </div>
            <p className="text-[#e8d574] text-xs sm:text-sm font-medium tracking-wide mt-2">
              2026/2027 Hasat Sezonu • Bulut Yönetim Paneli
            </p>
            <div className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1 rounded-full bg-white/10 text-white/90 text-[11px]">
              <Cloud className="w-3.5 h-3.5 text-[#d4b12a]" />
              <span>Supabase Canlı Senkronizasyon Aktif</span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-4">
            {authError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{authError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
                Yönetici E-Posta
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-posta adresiniz"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#dcd9cf] bg-[#fbfbf9] text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#142e18] focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
                Şifre
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#dcd9cf] bg-[#fbfbf9] text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#142e18] focus:border-transparent"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#142e18] hover:bg-[#1e4324] text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {authLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Bulut Hesabına Bağlanılıyor...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-[#d4b12a]" />
                  <span>Yönetim Paneline Giriş Yap</span>
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-xs text-stone-400 mt-5 text-center">
          Fedem Zeytinyağı • Tüm verileriniz Supabase bulut sunucusunda şifreli saklanır.
        </p>
      </div>
    );
  }

  // ==========================================================================
  // EKRAN 2: ANA BULUT YÖNETİM PANELİ
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#f8f8f5] text-stone-800 pb-24 sm:pb-12">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl shadow-lg border text-xs sm:text-sm font-medium flex items-center gap-2.5 ${
              toast.type === 'error'
                ? 'bg-red-600 text-white border-red-700'
                : toast.type === 'info'
                ? 'bg-stone-800 text-white border-stone-700'
                : 'bg-[#142e18] text-white border-[#27522e]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#d4b12a]" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <header className="bg-white border-b border-[#e6e4dd] sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <FedemLogo compact className="w-28 sm:w-32 h-auto" />
            <div className="hidden md:block border-l border-stone-200 pl-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#142e18]">Üretim & Finans Takibi</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#f4f2e6] text-[#857e10] border border-[#e3deba]">
                  2026/2027 Sezonu
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">{session?.user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
                !isOnline || cloudStatus === 'offline'
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : cloudStatus === 'error'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
              title={
                !isOnline || cloudStatus === 'offline'
                  ? 'Çevrimdışı Mod: Kayıtlar telefonda saklanır, internet gelince otomatik yedeklenir.'
                  : lastSyncTime
                  ? `Son eşitleme: ${lastSyncTime.toLocaleTimeString('tr-TR')}`
                  : 'Supabase Bulut Bağlı'
              }
            >
              {!isOnline || cloudStatus === 'offline' ? (
                <>
                  <CloudOff className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    Çevrimdışı Mod
                    {offlineQueue.length > 0 ? ` (${offlineQueue.length} Bekliyor)` : ''}
                  </span>
                </>
              ) : cloudStatus === 'error' ? (
                <>
                  <CloudOff className="w-3.5 h-3.5 text-red-600" />
                  <span>Bağlantı Hatası</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="hidden sm:inline">Bulut Bağlı • Senkronize</span>
                  <span className="sm:hidden">Çevrimiçi</span>
                </>
              )}
            </div>

            <button
              onClick={() => (offlineQueue.length > 0 ? flushOfflineQueue() : fetchTransactions())}
              disabled={isSyncing}
              className="p-2 sm:px-3 sm:py-2 rounded-xl border border-[#e6e4dd] bg-[#fbfbf9] hover:bg-stone-100 text-stone-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              title="Buluttan Verileri Yenile / Bekleyenleri Gönder"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#142e18]' : ''}`} />
              <span className="hidden sm:inline">
                {offlineQueue.length > 0 ? `Yedekle (${offlineQueue.length})` : 'Yenile'}
              </span>
            </button>

            <button
              onClick={() => setActiveModal('dataTools')}
              className="p-2 sm:px-3 sm:py-2 rounded-xl border border-[#e6e4dd] bg-[#fbfbf9] hover:bg-stone-100 text-stone-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              title="Veri Yönetimi ve Excel Raporu"
            >
              <Database className="w-3.5 h-3.5 text-[#142e18]" />
              <span className="hidden sm:inline">Veri Yönetimi</span>
            </button>

            <button
              onClick={handleLogout}
              className="p-2 sm:px-3 sm:py-2 rounded-xl border border-red-100 bg-red-50/70 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              title="Güvenli Çıkış"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-[#e6e4dd] shadow-2xs relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Net Sezon Bakiyesi (-/+)
              </span>
              <div
                className={`p-2 rounded-xl ${
                  stats.netSeasonBalance >= 0
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-red-50 text-red-600'
                }`}
              >
                {stats.netSeasonBalance >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
              </div>
            </div>
            <div
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                stats.netSeasonBalance >= 0 ? 'text-emerald-600' : 'text-red-600'
              }`}
            >
              {stats.netSeasonBalance > 0 ? '+' : ''}
              {formatCurrency(stats.netSeasonBalance)}
            </div>
            <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-xs">
              <span className="text-stone-500">Kasaya Giren Nakit:</span>
              <span
                className={`font-bold ${
                  stats.netCashInHand >= 0 ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {stats.netCashInHand > 0 ? '+' : ''}
                {formatCurrency(stats.netCashInHand)}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#e6e4dd] shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Depodaki Net Yağ Stoğu
              </span>
              <div className="p-2 rounded-xl bg-[#f4f2e6] text-[#857e10]">
                <Droplets className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#142e18] tracking-tight">
                {formatNumber(stats.stockLiters, 2)}{' '}
                <span className="text-base font-semibold text-stone-500">Litre</span>
              </span>
              <span className="text-xs font-semibold text-stone-400">
                (~{formatNumber(stats.stockKg, 1)} kg)
              </span>
            </div>
            <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
              <span>
                Ort. Randıman:{' '}
                <strong className="text-[#142e18]">%{formatNumber(stats.avgYieldPct, 2)}</strong>
              </span>
              <span>
                Maliyet:{' '}
                <strong className="text-stone-800">{formatCurrency(stats.avgCostPerLiter)}/L</strong>
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#e6e4dd] shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Alınan Zeytin & Sıkım
              </span>
              <div className="p-2 rounded-xl bg-stone-100 text-[#142e18]">
                <Scale className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
              {formatNumber(stats.totalOliveKg, 2)}{' '}
              <span className="text-base font-semibold text-stone-500">kg</span>
            </div>
            <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
              <span>
                Çıkan:{' '}
                <strong className="text-emerald-700">
                  {formatNumber(stats.totalProducedOilKg, 1)} kg ({formatNumber(stats.totalProducedLiters, 1)} L)
                </strong>
              </span>
              <span>
                Satılan:{' '}
                <strong className="text-stone-800">{formatNumber(stats.totalSoldLiters, 1)} L</strong>
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#e6e4dd] shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Açık Hesap (Bekleyen)
              </span>
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="space-y-1.5 mt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500">Müşteriden Alınacak:</span>
                <span className="text-sm font-extrabold text-emerald-600">
                  +{formatCurrency(stats.receivablesPending)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500">Üreticiye Ödenecek:</span>
                <span className="text-sm font-extrabold text-red-600">
                  -{formatCurrency(stats.payablesPending)}
                </span>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400">
              <span>Toplam Alım: -{formatCurrency(stats.totalOutflow)}</span>
              <span>Satış: +{formatCurrency(stats.totalInflow)}</span>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => openNewModal('purchase')}
            className="p-4 rounded-2xl bg-[#142e18] hover:bg-[#1d4223] text-white shadow-sm transition-all flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Plus className="w-5 h-5 text-[#d4b12a]" />
              </div>
              <div>
                <div className="font-bold text-sm sm:text-base">Zeytin Alımı & Sıkım Ekle</div>
                <div className="text-xs text-stone-300">KG yağı 0,916 ile Litreye çevirir</div>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-red-500/20 text-red-200 border border-red-400/30">
              - Gider
            </span>
          </button>

          <button
            onClick={() => openNewModal('sale')}
            className="p-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm transition-all flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold text-sm sm:text-base">Yağ Satışı Ekle</div>
                <div className="text-xs text-emerald-100">Litre stoktan düşer, kasaya (+) geçer</div>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white/20 text-white">
              + Gelir
            </span>
          </button>

          <button
            onClick={() => openNewModal('expense')}
            className="p-4 rounded-2xl bg-white hover:bg-stone-50 text-stone-800 border border-[#e6e4dd] shadow-2xs transition-all flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Package className="w-5 h-5 text-stone-700" />
              </div>
              <div>
                <div className="font-bold text-sm sm:text-base">Masraf / Ambalaj Ekle</div>
                <div className="text-xs text-stone-500">Teneke, şişe, sıkım ücreti, nakliye</div>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-red-50 text-red-600 border border-red-100">
              - Masraf
            </span>
          </button>
        </section>

        <section className="bg-white rounded-3xl border border-[#e6e4dd] shadow-2xs overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-[#e6e4dd] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#142e18]">
                  Sezon Hareketleri & Kasa Ekstresi
                </h2>
                <p className="text-xs text-stone-500">
                  Zeytin alımları eksi (-), yağ satışları artı (+) olarak anlık hesaplanır. Çıkan
                  yağ kantar ağırlığı 0,916 özgül ağırlığa bölünerek net Litreye çevrilir.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Üretici, müşteri, parti veya bölge ara..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#dcd9cf] bg-[#fbfbf9] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#142e18]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {[
                { id: 'all', label: `Tümü (${normalizedTransactions.length})` },
                {
                  id: 'purchase',
                  label: `Zeytin Alımları (${normalizedTransactions.filter((t) => t.type === 'purchase').length})`
                },
                {
                  id: 'sale',
                  label: `Yağ Satışları (${normalizedTransactions.filter((t) => t.type === 'sale').length})`
                },
                {
                  id: 'expense',
                  label: `Masraflar (${normalizedTransactions.filter((t) => t.type === 'expense').length})`
                },
                {
                  id: 'unpaid',
                  label: `Ödeme Bekleyenler (${normalizedTransactions.filter((t) => !t.paid).length})`
                }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    filterTab === tab.id
                      ? 'bg-[#142e18] text-white shadow-2xs'
                      : 'bg-[#f4f3ee] text-stone-600 hover:bg-[#e9e7df]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {isSyncing && transactions.length === 0 ? (
            <div className="p-12 text-center text-stone-500 flex flex-col items-center gap-3">
              <RefreshCw className="w-7 h-7 animate-spin text-[#142e18]" />
              <p className="text-sm font-medium">Bulut veritabanından kayıtlar yükleniyor...</p>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#f4f2e6] text-[#857e10] flex items-center justify-center mx-auto">
                <Droplets className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-stone-800">Henüz kayıt bulunamadı</h3>
              <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto">
                Yukarıdaki hızlı işlem butonlarını kullanarak ilk zeytin alımınızı, masrafınızı
                veya yağ satışınızı ekleyebilirsiniz.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {filteredTransactions.map((tx) => {
                const isSale = tx.type === 'sale';
                const isPurchase = tx.type === 'purchase';
                const extractedKg = isPurchase
                  ? ((Number(tx.olive_kg) || 0) * (Number(tx.yield_pct) || 0)) / 100
                  : 0;

                return (
                  <div
                    key={tx.id}
                    className="p-4 sm:p-5 hover:bg-[#fcfcfa] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 ${
                          isSale
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                            : isPurchase
                            ? 'bg-red-50 text-red-600 border border-red-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {isSale ? (
                          <ArrowUpRight className="w-5 h-5" />
                        ) : (
                          <ArrowDownRight className="w-5 h-5" />
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-stone-900 text-sm sm:text-base">
                            {tx.party}
                          </span>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-stone-100 text-stone-600">
                            {tx.date}
                          </span>
                          {tx.origin && (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#f4f2e6] text-[#142e18]">
                              {tx.origin}
                            </span>
                          )}
                          {tx.lot && (
                            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-stone-100 text-stone-600">
                              {tx.lot}
                            </span>
                          )}
                          {tx.acidity && (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                              {tx.acidity}
                            </span>
                          )}
                          {tx._offlinePending && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Bulut Bekliyor
                            </span>
                          )}
                        </div>

                        {isPurchase && (
                          <p className="text-xs sm:text-sm text-stone-600">
                            <span className="font-semibold text-stone-800">
                              {formatNumber(tx.olive_kg, 2)} kg
                            </span>{' '}
                            zeytin ({formatCurrency(tx.unit_price)}/kg) • Randıman:{' '}
                            <span className="font-semibold text-[#142e18]">
                              %{formatNumber(tx.yield_pct, 2)} ({formatNumber(extractedKg, 2)} kg)
                            </span>{' '}
                            ➔{' '}
                            <span className="font-bold text-emerald-700">
                              +{formatNumber(tx.oil_liters, 2)} Litre Yağ
                            </span>
                          </p>
                        )}

                        {isSale && (
                          <p className="text-xs sm:text-sm text-stone-600">
                            Satılan Miktar:{' '}
                            <span className="font-bold text-stone-800">
                              -{formatNumber(tx.oil_liters, 2)} Litre
                            </span>{' '}
                            • Birim Fiyat:{' '}
                            <span className="font-semibold text-stone-800">
                              {formatCurrency(tx.unit_price)}/L
                            </span>
                          </p>
                        )}

                        {tx.notes && <p className="text-xs text-stone-500 italic">“{tx.notes}”</p>}
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-2.5 pt-2 lg:pt-0 border-t lg:border-t-0 border-stone-100">
                      <div className="text-left lg:text-right mr-2">
                        <div
                          className={`text-base sm:text-lg font-extrabold ${
                            isSale ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {isSale ? '+' : '-'}
                          {formatCurrency(tx.total_amount)}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          {isSale ? 'Kasa Girişi (+)' : 'Kasa Çıkışı (-)'}
                        </div>
                      </div>

                      <button
                        onClick={() => togglePaymentStatus(tx)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                          tx.paid
                            ? 'bg-emerald-100/80 text-emerald-800 hover:bg-emerald-200 border border-emerald-200'
                            : 'bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300'
                        }`}
                        title="Ödeme durumunu değiştirmek için tıklayın"
                      >
                        {tx.paid ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>{isSale ? 'Tahsil Edildi' : 'Ödendi'}</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5 text-amber-700" />
                            <span>Ödeme Bekliyor</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => openEditModal(tx)}
                        className="p-2 rounded-xl border border-stone-200 hover:bg-amber-50 hover:border-amber-300 text-stone-600 hover:text-amber-800 transition cursor-pointer"
                        title="Kaydı Düzenle"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleShareWhatsApp(tx)}
                        className="p-2 rounded-xl border border-stone-200 hover:bg-emerald-50 hover:border-emerald-200 text-stone-600 hover:text-emerald-700 transition cursor-pointer"
                        title="WhatsApp ile Bilgi Fişi Gönder"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      {deleteConfirmId === tx.id ? (
                        <div className="flex items-center gap-1 bg-red-50 px-2 py-1 rounded-xl border border-red-200">
                          <button
                            onClick={() => handleDeleteRecord(tx.id)}
                            className="text-xs font-bold text-red-700 hover:underline px-1 cursor-pointer"
                          >
                            Sil
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="text-xs text-stone-500 px-1 cursor-pointer"
                          >
                            İptal
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(tx.id)}
                          className="p-2 rounded-xl border border-stone-200 hover:bg-red-50 hover:border-red-200 text-stone-400 hover:text-red-600 transition cursor-pointer"
                          title="Kaydı Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* ==================================================================== */}
      {/* MODAL 1: ZEYTİN ALIMI & SIKIM KAYDI (- GİDER) / DÜZENLE              */}
      {/* ==================================================================== */}
      {activeModal === 'purchase' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-[#e6e4dd] overflow-hidden my-auto">
            <div className="bg-[#142e18] px-6 py-4 flex items-center justify-between text-white">
              <div>
                <h3 className="font-bold text-base sm:text-lg">
                  {editingId
                    ? 'Zeytin Alım & Sıkım Kaydını Düzenle'
                    : 'Zeytin Alımı & Sıkım Kaydı (-)'}
                </h3>
                <p className="text-xs text-[#e8d574]">
                  Çıkan yağ (KG) 0,916 özgül ağırlığa bölünerek gerçek Litre stoğuna eklenir.
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveModal(null);
                  setEditingId(null);
                }}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePurchaseSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Üretici / Bahçe Adı *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Ahmet Yılmaz"
                    value={purchaseForm.party}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, party: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-[#142e18] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Tarih</label>
                  <input
                    type="date"
                    required
                    value={purchaseForm.date}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-[#142e18] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Bölge</label>
                  <select
                    value={purchaseForm.origin}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, origin: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-[#142e18] focus:outline-none"
                  >
                    <option value="Erdek">Erdek</option>
                    <option value="Karacabey">Karacabey</option>
                    <option value="Mudanya">Mudanya</option>
                    <option value="Gemlik">Gemlik</option>
                    <option value="Diğer">Diğer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Parti (Lot)
                  </label>
                  <input
                    type="text"
                    placeholder="2026-P01"
                    value={purchaseForm.lot}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, lot: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-[#142e18] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Asit / Dizem
                  </label>
                  <input
                    type="text"
                    placeholder="0.3 dizem"
                    value={purchaseForm.acidity}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, acidity: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-[#142e18] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Zeytin (KG) *
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder="1000"
                    value={purchaseForm.olive_kg}
                    onChange={(e) =>
                      setPurchaseForm({
                        ...purchaseForm,
                        olive_kg: sanitizeDecimalInput(e.target.value)
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm font-bold focus:ring-2 focus:ring-[#142e18] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    KG Fiyatı (₺) *
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder="58,5"
                    value={purchaseForm.unit_price}
                    onChange={(e) =>
                      setPurchaseForm({
                        ...purchaseForm,
                        unit_price: sanitizeDecimalInput(e.target.value)
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm font-bold focus:ring-2 focus:ring-[#142e18] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Sıkım Ücreti (₺)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0"
                    value={purchaseForm.pressing_fee}
                    onChange={(e) =>
                      setPurchaseForm({
                        ...purchaseForm,
                        pressing_fee: sanitizeDecimalInput(e.target.value)
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm font-bold text-red-700 focus:ring-2 focus:ring-[#142e18] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Randıman (%) *
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder="21,5"
                    value={purchaseForm.yield_pct}
                    onChange={(e) =>
                      setPurchaseForm({
                        ...purchaseForm,
                        yield_pct: sanitizeDecimalInput(e.target.value)
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm font-bold focus:ring-2 focus:ring-[#142e18] focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#f8f8f4] border border-[#e3e0d3] grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-[11px] text-stone-500">
                    Çıkan Yağ ({formatNumber(previewExtractedOilKg, 1)} kg)
                  </div>
                  <div className="text-sm sm:text-base font-extrabold text-emerald-700">
                    +{formatNumber(previewPurchaseLiters, 2)} L
                  </div>
                  <div className="text-[10px] text-stone-400">÷ 0,916 yoğunluk</div>
                </div>
                <div className="border-x border-stone-200">
                  <div className="text-[11px] text-stone-500">Toplam Maliyet (-)</div>
                  <div className="text-sm sm:text-base font-extrabold text-red-600">
                    -{formatCurrency(previewPurchaseTotal)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-stone-500">1L Gerçek Maliyet</div>
                  <div className="text-sm sm:text-base font-extrabold text-[#142e18]">
                    {formatCurrency(previewPurchaseCostPerL)}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Üreticiye Ödeme Durumu
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPurchaseForm({ ...purchaseForm, paid: true })}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      purchaseForm.paid
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-stone-600 border-stone-300'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Ödendi (Peşin / Havale)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPurchaseForm({ ...purchaseForm, paid: false })}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      !purchaseForm.paid
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-stone-600 border-stone-300'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span>Ödeme Bekliyor (Borç)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Notlar</label>
                <input
                  type="text"
                  placeholder="Örn: Soğuk sıkım 24 derece, Gemlik cinsi..."
                  value={purchaseForm.notes}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-[#142e18] focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    setEditingId(null);
                  }}
                  className="flex-1 py-3 rounded-xl border border-stone-300 text-stone-700 font-semibold text-sm hover:bg-stone-50 cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isSyncing}
                  className="flex-2 py-3 px-6 rounded-xl bg-[#142e18] hover:bg-[#1e4324] text-white font-bold text-sm shadow-md transition cursor-pointer"
                >
                  {isSyncing
                    ? 'Kaydediliyor...'
                    : editingId
                    ? 'Değişiklikleri Kaydet'
                    : 'Buluta Kaydet (-)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: YAĞ SATIŞI EKLE (+ GELİR) / DÜZENLE                         */}
      {/* ==================================================================== */}
      {activeModal === 'sale' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-[#e6e4dd] overflow-hidden my-auto">
            <div className="bg-emerald-700 px-6 py-4 flex items-center justify-between text-white">
              <div>
                <h3 className="font-bold text-base sm:text-lg">
                  {editingId ? 'Yağ Satışı Kaydını Düzenle' : 'Zeytinyağı Satışı Ekle (+)'}
                </h3>
                <p className="text-xs text-emerald-100">
                  Mevcut Stok: <strong>{formatNumber(stats.stockLiters, 2)} Litre</strong> (~{formatNumber(stats.stockKg, 1)} kg)
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveModal(null);
                  setEditingId(null);
                }}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Müşteri / Firma Adı *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Bursa Gurme Şarküteri"
                    value={saleForm.party}
                    onChange={(e) => setSaleForm({ ...saleForm, party: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Tarih</label>
                  <input
                    type="date"
                    required
                    value={saleForm.date}
                    onChange={(e) => setSaleForm({ ...saleForm, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Ambalaj Tipi
                  </label>
                  <select
                    value={saleForm.packaging}
                    onChange={(e) => setSaleForm({ ...saleForm, packaging: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    <option value="5L Teneke">5L Teneke</option>
                    <option value="1L Cam Şişe">1L Cam Şişe</option>
                    <option value="2L Teneke">2L Teneke</option>
                    <option value="18L Büyük Teneke">18L Büyük Teneke</option>
                    <option value="Dökme (Litre)">Dökme (Litre)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Parti (Lot)
                  </label>
                  <input
                    type="text"
                    placeholder="2026-P01"
                    value={saleForm.lot}
                    onChange={(e) => setSaleForm({ ...saleForm, lot: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Satılan Yağ (Litre) *
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder="50"
                    value={saleForm.oil_liters}
                    onChange={(e) =>
                      setSaleForm({
                        ...saleForm,
                        oil_liters: sanitizeDecimalInput(e.target.value)
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-bold focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Litre Satış Fiyatı (₺) *
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder="440"
                    value={saleForm.unit_price}
                    onChange={(e) =>
                      setSaleForm({
                        ...saleForm,
                        unit_price: sanitizeDecimalInput(e.target.value)
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-bold focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              {!editingId && previewSaleLiters > stats.stockLiters && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>
                    Uyarı: Girilen miktar depodaki mevcut stoktan ({formatNumber(stats.stockLiters, 2)}{' '}
                    L) fazla görünüyor.
                  </span>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 grid grid-cols-2 gap-3 text-center">
                <div>
                  <div className="text-[11px] text-emerald-800">Kasaya Eklenecek (+)</div>
                  <div className="text-lg font-extrabold text-emerald-700">
                    +{formatCurrency(previewSaleTotal)}
                  </div>
                </div>
                <div className="border-l border-emerald-200">
                  <div className="text-[11px] text-emerald-800">Tahmini Brüt Kâr</div>
                  <div
                    className={`text-lg font-extrabold ${
                      previewSaleProfit >= 0 ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {previewSaleProfit >= 0 ? '+' : ''}
                    {formatCurrency(previewSaleProfit)}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Tahsilat Durumu
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSaleForm({ ...saleForm, paid: true })}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      saleForm.paid
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-stone-600 border-stone-300'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Tahsil Edildi (Alındı)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSaleForm({ ...saleForm, paid: false })}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      !saleForm.paid
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-stone-600 border-stone-300'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span>Ödeme Bekliyor (Veresiye)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Notlar</label>
                <input
                  type="text"
                  placeholder="Örn: 10 adet 5L teneke teslim edildi..."
                  value={saleForm.notes}
                  onChange={(e) => setSaleForm({ ...saleForm, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    setEditingId(null);
                  }}
                  className="flex-1 py-3 rounded-xl border border-stone-300 text-stone-700 font-semibold text-sm hover:bg-stone-50 cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isSyncing}
                  className="flex-2 py-3 px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition cursor-pointer"
                >
                  {isSyncing
                    ? 'Kaydediliyor...'
                    : editingId
                    ? 'Değişiklikleri Kaydet'
                    : 'Satışı Buluta Kaydet (+)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: MASRAF / AMBALAJ EKLE (- GİDER) / DÜZENLE                   */}
      {/* ==================================================================== */}
      {activeModal === 'expense' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-[#e6e4dd] overflow-hidden my-auto">
            <div className="bg-stone-800 px-6 py-4 flex items-center justify-between text-white">
              <div>
                <h3 className="font-bold text-base sm:text-lg">
                  {editingId ? 'Masraf Kaydını Düzenle' : 'Masraf / Gider Kaydı (-)'}
                </h3>
                <p className="text-xs text-stone-300">
                  Sıkım ücreti, teneke/şişe, etiket ve nakliye giderleri
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveModal(null);
                  setEditingId(null);
                }}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExpenseSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Kategori
                  </label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-stone-800 focus:outline-none"
                  >
                    <option value="Sıkım Ücreti">Sıkım Ücreti</option>
                    <option value="Teneke & Şişe">Teneke & Şişe</option>
                    <option value="Etiket & Baskı">Etiket & Baskı</option>
                    <option value="Nakliye & Kargo">Nakliye & Kargo</option>
                    <option value="Diğer Gider">Diğer Gider</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Tarih</label>
                  <input
                    type="date"
                    required
                    value={expenseForm.date}
                    onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-stone-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Masraf Açıklaması *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Örn: 100 adet 5L gold teneke alımı"
                  value={expenseForm.party}
                  onChange={(e) => setExpenseForm({ ...expenseForm, party: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-stone-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Toplam Tutar (₺) *
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  placeholder="5000"
                  value={expenseForm.total_amount}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      total_amount: sanitizeDecimalInput(e.target.value)
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-bold text-red-600 focus:ring-2 focus:ring-stone-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Ödeme Durumu
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setExpenseForm({ ...expenseForm, paid: true })}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      expenseForm.paid
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-stone-600 border-stone-300'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Ödendi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpenseForm({ ...expenseForm, paid: false })}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      !expenseForm.paid
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-stone-600 border-stone-300'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span>Ödeme Bekliyor</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Notlar</label>
                <input
                  type="text"
                  placeholder="İsteğe bağlı ek açıklama..."
                  value={expenseForm.notes}
                  onChange={(e) => setExpenseForm({ ...expenseForm, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-stone-800 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    setEditingId(null);
                  }}
                  className="flex-1 py-3 rounded-xl border border-stone-300 text-stone-700 font-semibold text-sm hover:bg-stone-50 cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isSyncing}
                  className="flex-2 py-3 px-6 rounded-xl bg-stone-800 hover:bg-stone-900 text-white font-bold text-sm shadow-md transition cursor-pointer"
                >
                  {isSyncing
                    ? 'Kaydediliyor...'
                    : editingId
                    ? 'Değişiklikleri Kaydet'
                    : 'Masrafı Kaydet (-)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 4: VERİ YÖNETİMİ & EXCEL RAPORU                                */}
      {/* ==================================================================== */}
      {activeModal === 'dataTools' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-[#e6e4dd] overflow-hidden">
            <div className="bg-[#142e18] px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-[#d4b12a]" />
                <h3 className="font-bold text-base">Bulut Veri Yönetimi</h3>
              </div>
              <button
                onClick={() => {
                  setActiveModal(null);
                  setClearConfirmOpen(false);
                }}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3.5">
              <div className="p-3.5 rounded-2xl bg-[#f8f8f5] border border-[#e6e4dd] text-xs text-stone-600 flex items-start gap-2.5">
                <Info className="w-4 h-4 shrink-0 text-[#142e18] mt-0.5" />
                <span>
                  Verileriniz doğrudan <strong>Supabase Bulut</strong> sunucusunda saklanır. Telefon
                  ve bilgisayardan giriş yaptığınızda otomatik eşitlenir.
                </span>
              </div>

              <button
                onClick={handleExportCSV}
                className="w-full p-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-semibold text-sm flex items-center justify-between transition cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
                  <span>Excel / CSV Raporu İndir</span>
                </span>
                <span className="text-xs bg-emerald-200/70 px-2 py-0.5 rounded-md">
                  {normalizedTransactions.length} Kayıt
                </span>
              </button>

              <button
                onClick={handleExportJSON}
                className="w-full p-3.5 rounded-2xl bg-[#f4f2e6] hover:bg-[#ebe7d3] border border-[#dfd9b9] text-[#142e18] font-semibold text-sm flex items-center justify-between transition cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Download className="w-5 h-5 text-[#9c9414]" />
                  <span>Tam Veri Yedeği İndir (JSON)</span>
                </span>
                <span className="text-xs text-stone-500">Yedekleme</span>
              </button>

              {!clearConfirmOpen ? (
                <button
                  onClick={() => setClearConfirmOpen(true)}
                  className="w-full p-3.5 rounded-2xl bg-red-50/70 hover:bg-red-50 border border-red-200 text-red-700 font-semibold text-sm flex items-center justify-between transition cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Trash2 className="w-5 h-5 text-red-600" />
                    <span>Tüm Kayıtları Sıfırla</span>
                  </span>
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-300 space-y-2.5">
                  <p className="text-xs font-bold text-red-800">
                    Dikkat! Buluttaki tüm alım, satış ve masraf kayıtları kalıcı olarak silinecek.
                    Emin misiniz?
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setClearConfirmOpen(false)}
                      className="flex-1 py-2 rounded-xl bg-white border border-stone-300 text-xs font-semibold text-stone-700 cursor-pointer"
                    >
                      Vazgeç
                    </button>
                    <button
                      onClick={handleClearAllCloudRecords}
                      className="flex-1 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                    >
                      Evet, Hepsini Sil
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
