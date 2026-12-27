import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseConfigured,
} from '../lib/firebase';
import { localStore } from '../lib/storage';
import {
  NoticePriority,
  ServiceRequest,
  ServiceRequestStatus,
  Technician,
  UnionNotice,
} from '../types/akdtu';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'error' | 'info';
  text: string;
}

interface NewBookingInput {
  customerName: string;
  phone: string;
  district: string;
  townLandmark: string;
  serviceCategory: string;
  issueDetails: string;
}

interface TechnicianFormInput {
  id?: string;
  userId?: string;
  unionId: string;
  name: string;
  district: string;
  town: string;
  pincode: string;
  serviceArea: string;
  phone: string;
  whatsapp: string;
  primarySkill: string;
  categories: string[];
  available: boolean;
  verified: boolean;
  photoKey: string;
  experienceYears: number;
}

interface NoticeFormInput {
  title: string;
  body: string;
  scope: string;
  priority: NoticePriority;
  published?: boolean;
}

interface AkdtuContextValue {
  firebaseReady: boolean;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  demoMemberActive: boolean;
  demoAdminActive: boolean;
  setDemoMemberActive: (val: boolean) => void;
  setDemoAdminActive: (val: boolean) => void;
  usingFallbackData: boolean;
  loadingDirectory: boolean;
  directoryRequiresSignIn: boolean;
  directoryError: string | null;
  authError: string | null;

  publicTechnicians: Technician[];
  allTechnicians: Technician[];
  memberProfile: Technician | null;
  notices: UnionNotice[];
  serviceRequests: ServiceRequest[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (text: string, tone?: ToastMessage['tone']) => void;

  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  createServiceRequest: (input: NewBookingInput) => Promise<{ savedLive: boolean }>;
  toggleMemberAvailability: (tech: Technician, available: boolean) => Promise<void>;
  saveMemberProfile: (input: Omit<TechnicianFormInput, 'verified'>) => Promise<void>;
  adminSaveTechnician: (input: TechnicianFormInput) => Promise<void>;
  adminToggleVerify: (tech: Technician) => Promise<void>;
  adminDeleteTechnician: (techId: string) => Promise<void>;
  adminUpdateRequestStatus: (
    requestId: string,
    status: ServiceRequestStatus
  ) => Promise<void>;
  adminPublishNotice: (input: NoticeFormInput) => Promise<void>;
  adminDeleteNotice: (noticeId: string) => Promise<void>;
  resetDemoData: () => void;
}

const AkdtuContext = createContext<AkdtuContextValue | null>(null);

function sortByCreatedDesc<T extends { createdAt?: unknown }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const toMs = (val: unknown): number => {
      if (!val) return 0;
      if (
        typeof val === 'object' &&
        val !== null &&
        'toMillis' in val &&
        typeof (val as { toMillis: () => number }).toMillis === 'function'
      ) {
        return (val as { toMillis: () => number }).toMillis();
      }
      const parsed = new Date(String(val)).getTime();
      return Number.isNaN(parsed) ? 0 : parsed;
    };
    return toMs(b.createdAt) - toMs(a.createdAt);
  });
}

export function AkdtuProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [isAdminClaimDoc, setIsAdminClaimDoc] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [demoMemberActive, setDemoMemberActive] = useState(false);
  const [demoAdminActive, setDemoAdminActive] = useState(false);

  const [localTechs, setLocalTechs] = useState<Technician[]>(() =>
    localStore.getTechnicians()
  );
  const [localNotices, setLocalNotices] = useState<UnionNotice[]>(() =>
    localStore.getNotices()
  );
  const [localRequests, setLocalRequests] = useState<ServiceRequest[]>(() =>
    localStore.getRequests()
  );

  const [livePublicTechs, setLivePublicTechs] = useState<Technician[] | null>(null);
  const [liveAllTechs, setLiveAllTechs] = useState<Technician[] | null>(null);
  const [liveMemberProfile, setLiveMemberProfile] = useState<Technician | null>(null);
  const [liveNotices, setLiveNotices] = useState<UnionNotice[] | null>(null);
  const [liveRequests, setLiveRequests] = useState<ServiceRequest[] | null>(null);
  const [loadingDirectory, setLoadingDirectory] = useState(isFirebaseConfigured);
  const [directoryError, setDirectoryError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, tone, text }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const isBootstrappedAdmin = useMemo(() => {
    if (!user?.email) return false;
    return (
      user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
      user.emailVerified
    );
  }, [user]);

  const isAdmin = isBootstrappedAdmin || isAdminClaimDoc;

  // Startup connection check & Auth state listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setAuthReady(true);
      setLoadingDirectory(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      setAuthReady(true);

      if (!nextUser || !db) {
        setIsAdminClaimDoc(false);
        return;
      }

      setDemoMemberActive(false);
      setDemoAdminActive(false);

      // Check admins collection membership
      let hasAdminDoc = false;
      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        hasAdminDoc = adminSnap.exists();
        setIsAdminClaimDoc(hasAdminDoc);
      } catch {
        setIsAdminClaimDoc(false);
      }

      // Sync user profile record (exact Android schema)
      const userRef = doc(db, 'users', nextUser.uid);
      const isUserAdmin =
        hasAdminDoc ||
        (Boolean(nextUser.emailVerified) &&
          nextUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase());
      try {
        const existing = await getDoc(userRef);
        await setDoc(
          userRef,
          {
            userId: nextUser.uid,
            displayName: nextUser.displayName || 'AKDTU Member',
            email: nextUser.email || '',
            photoUrl: nextUser.photoURL || '',
            role: isUserAdmin ? 'ADMIN' : 'MEMBER',
            ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${nextUser.uid}`);
      }
    });

    return () => unsubscribe();
  }, []);

  // Verified technicians directory listener (gated on auth to align with Android firestore.rules)
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !authReady) return;
    if (!user) {
      setLivePublicTechs(null);
      setDirectoryError(null);
      setLoadingDirectory(false);
      return;
    }
    setLoadingDirectory(true);
    setDirectoryError(null);
    const q = query(
      collection(db, 'technicians'),
      where('verified', '==', true),
      limit(100)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Technician, 'id'>),
        }));
        setLivePublicTechs(rows);
        setLoadingDirectory(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'technicians');
        setDirectoryError(
          'Your account does not currently have permission to read the technicians directory.'
        );
        setLivePublicTechs(null);
        setLoadingDirectory(false);
      }
    );
    return () => unsubscribe();
  }, [authReady, user]);

  // Published notices listener (gated on auth to align with Android firestore.rules)
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !authReady) return;
    if (!user) {
      setLiveNotices(null);
      return;
    }
    const q = query(
      collection(db, 'notices'),
      where('published', '==', true),
      limit(50)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<UnionNotice, 'id'>),
        }));
        setLiveNotices(sortByCreatedDesc(rows));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notices');
        setLiveNotices(null);
      }
    );
    return () => unsubscribe();
  }, [authReady, user]);

  // Member own profile listener
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !authReady || !user) {
      setLiveMemberProfile(null);
      return;
    }
    const q = query(
      collection(db, 'technicians'),
      where('userId', '==', user.uid),
      limit(5)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setLiveMemberProfile(null);
          return;
        }
        const first = snapshot.docs[0];
        setLiveMemberProfile({
          id: first.id,
          ...(first.data() as Omit<Technician, 'id'>),
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'technicians');
      }
    );
    return () => unsubscribe();
  }, [authReady, user]);

  // Admin full collections listeners
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !authReady || !user || !isAdmin) {
      setLiveAllTechs(null);
      return;
    }
    const techQ = query(collection(db, 'technicians'), limit(200));
    const reqQ = query(collection(db, 'service_requests'), limit(200));

    const unsubTechs = onSnapshot(
      techQ,
      (snapshot) => {
        const rows = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Technician, 'id'>),
        }));
        setLiveAllTechs(rows);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'technicians');
      }
    );

    const unsubReqs = onSnapshot(
      reqQ,
      (snapshot) => {
        const rows = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ServiceRequest, 'id'>),
        }));
        setLiveRequests(sortByCreatedDesc(rows));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'service_requests');
      }
    );

    return () => {
      unsubTechs();
      unsubReqs();
    };
  }, [authReady, user, isAdmin]);

  // Customer own service requests listener (non-admin authenticated user)
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !authReady || !user || isAdmin) {
      if (!isAdmin) setLiveRequests(null);
      return;
    }
    const q = query(
      collection(db, 'service_requests'),
      where('userId', '==', user.uid),
      limit(50)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ServiceRequest, 'id'>),
        }));
        setLiveRequests(sortByCreatedDesc(rows));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'service_requests');
      }
    );
    return () => unsubscribe();
  }, [authReady, user, isAdmin]);

  const usingFallbackData = !isFirebaseConfigured || livePublicTechs === null;

  const publicTechnicians = useMemo(() => {
    if (livePublicTechs && livePublicTechs.length > 0) {
      return livePublicTechs;
    }
    if (isFirebaseConfigured && livePublicTechs !== null && user) {
      return livePublicTechs;
    }
    return localTechs.filter((t) => t.verified);
  }, [livePublicTechs, localTechs, user]);

  const allTechnicians = useMemo(() => {
    if (liveAllTechs && isAdmin) return liveAllTechs;
    return localTechs;
  }, [liveAllTechs, isAdmin, localTechs]);

  const memberProfile = useMemo(() => {
    if (user && isFirebaseConfigured) return liveMemberProfile;
    if (demoMemberActive) {
      return (
        localTechs.find((t) => t.userId === 'demo-member-uid') ||
        localTechs[0] ||
        null
      );
    }
    return null;
  }, [user, liveMemberProfile, demoMemberActive, localTechs]);

  const notices = useMemo(() => {
    if (isFirebaseConfigured) {
      return liveNotices ?? [];
    }
    return sortByCreatedDesc(localNotices.filter((n) => n.published));
  }, [liveNotices, localNotices]);

  const serviceRequests = useMemo(() => {
    if (liveRequests && (isAdmin || user)) return liveRequests;
    return sortByCreatedDesc(localRequests);
  }, [liveRequests, isAdmin, user, localRequests]);

  const updateLocalTechs = useCallback((updater: (prev: Technician[]) => Technician[]) => {
    setLocalTechs((prev) => {
      const next = updater(prev);
      localStore.setTechnicians(next);
      return next;
    });
  }, []);

  const updateLocalNotices = useCallback((updater: (prev: UnionNotice[]) => UnionNotice[]) => {
    setLocalNotices((prev) => {
      const next = updater(prev);
      localStore.setNotices(next);
      return next;
    });
  }, []);

  const updateLocalRequests = useCallback(
    (updater: (prev: ServiceRequest[]) => ServiceRequest[]) => {
      setLocalRequests((prev) => {
        const next = updater(prev);
        localStore.setRequests(next);
        return next;
      });
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      notify(
        'Paste your Firebase Web App keys in firebaseConfig.js to enable live Google Sign-In. You can use Preview Demo meanwhile.',
        'info'
      );
      return;
    }
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Signed in with Google.', 'success');
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unable to complete Google Sign-In.';
      setAuthError(msg);
      notify('Google Sign-In was cancelled or blocked.', 'error');
    }
  }, [notify]);

  const signOutUser = useCallback(async () => {
    setDemoMemberActive(false);
    setDemoAdminActive(false);
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth);
      notify('Signed out.', 'info');
    }
  }, [notify]);

  const createServiceRequest = useCallback(
    async (input: NewBookingInput): Promise<{ savedLive: boolean }> => {
      const cleanPayload = {
        userId: user?.uid || 'guest-preview',
        customerName: input.customerName.trim().slice(0, 120),
        phone: input.phone.trim().slice(0, 20),
        district: input.district.trim(),
        townLandmark: input.townLandmark.trim().slice(0, 180),
        serviceCategory: input.serviceCategory,
        issueDetails: input.issueDetails.trim().slice(0, 600),
        status: 'PENDING' as ServiceRequestStatus,
      };

      if (isFirebaseConfigured && db && user) {
        try {
          await addDoc(collection(db, 'service_requests'), {
            ...cleanPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          notify('Service request sent to AKDTU.', 'success');
          return { savedLive: true };
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, 'service_requests');
          notify('Could not submit to Firestore. Saved locally for preview.', 'info');
        }
      }

      const nowIso = new Date().toISOString();
      updateLocalRequests((prev) => [
        {
          id: `req-${Date.now()}`,
          ...cleanPayload,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        ...prev,
      ]);
      notify('Booking request saved in local preview.', 'success');
      return { savedLive: false };
    },
    [user, notify, updateLocalRequests]
  );

  const toggleMemberAvailability = useCallback(
    async (tech: Technician, available: boolean) => {
      if (isFirebaseConfigured && db && user && !demoMemberActive) {
        try {
          await updateDoc(doc(db, 'technicians', tech.id), {
            available,
            updatedAt: serverTimestamp(),
          });
          notify(
            available ? 'Status set to Available.' : 'Status set to Busy.',
            'success'
          );
          return;
        } catch (error) {
          throw handleFirestoreError(
            error,
            OperationType.UPDATE,
            `technicians/${tech.id}`
          );
        }
      }

      updateLocalTechs((prev) =>
        prev.map((item) =>
          item.id === tech.id
            ? { ...item, available, updatedAt: new Date().toISOString() }
            : item
        )
      );
      notify(
        available ? 'Preview status: Available.' : 'Preview status: Busy.',
        'success'
      );
    },
    [user, demoMemberActive, notify, updateLocalTechs]
  );

  const saveMemberProfile = useCallback(
    async (input: Omit<TechnicianFormInput, 'verified'>) => {
      const payload = {
        userId: user?.uid || 'demo-member-uid',
        unionId: input.unionId.trim(),
        name: input.name.trim().slice(0, 100),
        district: input.district,
        town: input.town.trim().slice(0, 80),
        pincode: input.pincode.trim().slice(0, 10),
        serviceArea: input.serviceArea.trim().slice(0, 240),
        phone: input.phone.trim().slice(0, 20),
        whatsapp: input.whatsapp.trim().slice(0, 20),
        primarySkill: input.primarySkill.trim().slice(0, 120),
        categories: input.categories.length > 0 ? input.categories : ['DTH'],
        available: input.available,
        photoKey: input.photoKey || '',
        experienceYears: Number(input.experienceYears) || 0,
      };

      if (isFirebaseConfigured && db && user && !demoMemberActive) {
        try {
          if (input.id) {
            await updateDoc(doc(db, 'technicians', input.id), {
              ...payload,
              updatedAt: serverTimestamp(),
            });
          } else {
            await addDoc(collection(db, 'technicians'), {
              ...payload,
              verified: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          notify('Member profile updated.', 'success');
          return;
        } catch (error) {
          throw handleFirestoreError(
            error,
            input.id ? OperationType.UPDATE : OperationType.CREATE,
            input.id ? `technicians/${input.id}` : 'technicians'
          );
        }
      }

      const nowIso = new Date().toISOString();
      updateLocalTechs((prev) =>
        prev.map((item) =>
          item.id === input.id
            ? { ...item, ...payload, updatedAt: nowIso }
            : item
        )
      );
      notify('Profile updated in preview mode.', 'success');
    },
    [user, demoMemberActive, notify, updateLocalTechs]
  );

  const adminSaveTechnician = useCallback(
    async (input: TechnicianFormInput) => {
      const payload = {
        userId: input.userId?.trim() || `member-${Date.now()}`,
        unionId: input.unionId.trim(),
        name: input.name.trim().slice(0, 100),
        district: input.district,
        town: input.town.trim().slice(0, 80),
        pincode: input.pincode.trim().slice(0, 10),
        serviceArea: input.serviceArea.trim().slice(0, 240),
        phone: input.phone.trim().slice(0, 20),
        whatsapp: input.whatsapp.trim().slice(0, 20),
        primarySkill: input.primarySkill.trim().slice(0, 120),
        categories: input.categories.length > 0 ? input.categories : ['DTH'],
        available: input.available,
        verified: input.verified,
        photoKey: input.photoKey || '',
        experienceYears: Number(input.experienceYears) || 0,
      };

      if (isFirebaseConfigured && db && user && isAdmin && !demoAdminActive) {
        try {
          if (input.id) {
            await updateDoc(doc(db, 'technicians', input.id), {
              ...payload,
              updatedAt: serverTimestamp(),
            });
          } else {
            await addDoc(collection(db, 'technicians'), {
              ...payload,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          notify(input.id ? 'Member record updated.' : 'New member added.', 'success');
          return;
        } catch (error) {
          throw handleFirestoreError(
            error,
            input.id ? OperationType.UPDATE : OperationType.CREATE,
            input.id ? `technicians/${input.id}` : 'technicians'
          );
        }
      }

      const nowIso = new Date().toISOString();
      if (input.id) {
        updateLocalTechs((prev) =>
          prev.map((t) =>
            t.id === input.id ? { ...t, ...payload, updatedAt: nowIso } : t
          )
        );
        notify('Member updated in preview mode.', 'success');
      } else {
        updateLocalTechs((prev) => [
          {
            id: `local-tech-${Date.now()}`,
            ...payload,
            createdAt: nowIso,
            updatedAt: nowIso,
          },
          ...prev,
        ]);
        notify('New member added in preview mode.', 'success');
      }
    },
    [user, isAdmin, demoAdminActive, notify, updateLocalTechs]
  );

  const adminToggleVerify = useCallback(
    async (tech: Technician) => {
      const nextVerified = !tech.verified;
      if (isFirebaseConfigured && db && user && isAdmin && !demoAdminActive) {
        try {
          await updateDoc(doc(db, 'technicians', tech.id), {
            verified: nextVerified,
            updatedAt: serverTimestamp(),
          });
          notify(
            nextVerified ? `${tech.name} verified.` : `${tech.name} set to pending.`,
            'success'
          );
          return;
        } catch (error) {
          throw handleFirestoreError(
            error,
            OperationType.UPDATE,
            `technicians/${tech.id}`
          );
        }
      }

      updateLocalTechs((prev) =>
        prev.map((t) =>
          t.id === tech.id
            ? { ...t, verified: nextVerified, updatedAt: new Date().toISOString() }
            : t
        )
      );
      notify(
        nextVerified
          ? `${tech.name} approved for public directory.`
          : `${tech.name} marked unverified.`,
        'success'
      );
    },
    [user, isAdmin, demoAdminActive, notify, updateLocalTechs]
  );

  const adminDeleteTechnician = useCallback(
    async (techId: string) => {
      if (isFirebaseConfigured && db && user && isAdmin && !demoAdminActive) {
        try {
          await deleteDoc(doc(db, 'technicians', techId));
          notify('Member removed.', 'success');
          return;
        } catch (error) {
          throw handleFirestoreError(
            error,
            OperationType.DELETE,
            `technicians/${techId}`
          );
        }
      }

      updateLocalTechs((prev) => prev.filter((t) => t.id !== techId));
      notify('Member removed in preview mode.', 'success');
    },
    [user, isAdmin, demoAdminActive, notify, updateLocalTechs]
  );

  const adminUpdateRequestStatus = useCallback(
    async (requestId: string, status: ServiceRequestStatus) => {
      if (isFirebaseConfigured && db && user && isAdmin && !demoAdminActive) {
        try {
          await updateDoc(doc(db, 'service_requests', requestId), {
            status,
            updatedAt: serverTimestamp(),
          });
          notify(`Request marked ${status}.`, 'success');
          return;
        } catch (error) {
          throw handleFirestoreError(
            error,
            OperationType.UPDATE,
            `service_requests/${requestId}`
          );
        }
      }

      updateLocalRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? { ...r, status, updatedAt: new Date().toISOString() }
            : r
        )
      );
      notify(`Request marked ${status}.`, 'success');
    },
    [user, isAdmin, demoAdminActive, notify, updateLocalRequests]
  );

  const adminPublishNotice = useCallback(
    async (input: NoticeFormInput) => {
      const payload = {
        title: input.title.trim().slice(0, 140),
        body: input.body.trim().slice(0, 1200),
        scope: input.scope.trim().slice(0, 80) || 'Statewide',
        priority: input.priority,
        authorUid: user?.uid || 'demo-admin-uid',
        published: input.published ?? true,
      };

      if (isFirebaseConfigured && db && user && isAdmin && !demoAdminActive) {
        try {
          await addDoc(collection(db, 'notices'), {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          notify('Official notice published.', 'success');
          return;
        } catch (error) {
          throw handleFirestoreError(error, OperationType.CREATE, 'notices');
        }
      }

      const nowIso = new Date().toISOString();
      updateLocalNotices((prev) => [
        {
          id: `notice-${Date.now()}`,
          ...payload,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        ...prev,
      ]);
      notify('Notice published in preview mode.', 'success');
    },
    [user, isAdmin, demoAdminActive, notify, updateLocalNotices]
  );

  const adminDeleteNotice = useCallback(
    async (noticeId: string) => {
      if (isFirebaseConfigured && db && user && isAdmin && !demoAdminActive) {
        try {
          await deleteDoc(doc(db, 'notices', noticeId));
          notify('Notice deleted.', 'success');
          return;
        } catch (error) {
          throw handleFirestoreError(error, OperationType.DELETE, `notices/${noticeId}`);
        }
      }

      updateLocalNotices((prev) => prev.filter((n) => n.id !== noticeId));
      notify('Notice deleted in preview mode.', 'success');
    },
    [user, isAdmin, demoAdminActive, notify, updateLocalNotices]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem('akdtu_demo_technicians_v1');
    localStorage.removeItem('akdtu_demo_requests_v1');
    localStorage.removeItem('akdtu_demo_notices_v1');
    localStorage.removeItem('akdtu_demo_technicians_v2');
    localStorage.removeItem('akdtu_demo_requests_v2');
    localStorage.removeItem('akdtu_demo_notices_v2');
    setLocalTechs(localStore.getTechnicians());
    setLocalRequests(localStore.getRequests());
    setLocalNotices(localStore.getNotices());
    notify('Local preview data cleared.', 'info');
  }, [notify]);

  const value = useMemo<AkdtuContextValue>(
    () => ({
      firebaseReady: isFirebaseConfigured,
      authReady,
      user,
      isAdmin,
      demoMemberActive,
      demoAdminActive,
      setDemoMemberActive,
      setDemoAdminActive,
      usingFallbackData,
      loadingDirectory,
      directoryRequiresSignIn: isFirebaseConfigured && authReady && !user,
      directoryError,
      authError,
      publicTechnicians,
      allTechnicians,
      memberProfile,
      notices,
      serviceRequests,
      toasts,
      dismissToast,
      notify,
      signInWithGoogle,
      signOutUser,
      createServiceRequest,
      toggleMemberAvailability,
      saveMemberProfile,
      adminSaveTechnician,
      adminToggleVerify,
      adminDeleteTechnician,
      adminUpdateRequestStatus,
      adminPublishNotice,
      adminDeleteNotice,
      resetDemoData,
    }),
    [
      authReady,
      user,
      isAdmin,
      demoMemberActive,
      demoAdminActive,
      usingFallbackData,
      loadingDirectory,
      directoryError,
      authError,
      publicTechnicians,
      allTechnicians,
      memberProfile,
      notices,
      serviceRequests,
      toasts,
      dismissToast,
      notify,
      signInWithGoogle,
      signOutUser,
      createServiceRequest,
      toggleMemberAvailability,
      saveMemberProfile,
      adminSaveTechnician,
      adminToggleVerify,
      adminDeleteTechnician,
      adminUpdateRequestStatus,
      adminPublishNotice,
      adminDeleteNotice,
      resetDemoData,
    ]
  );

  return <AkdtuContext.Provider value={value}>{children}</AkdtuContext.Provider>;
}

export function useAkdtu() {
  const ctx = useContext(AkdtuContext);
  if (!ctx) {
    throw new Error('useAkdtu must be used inside AkdtuProvider');
  }
  return ctx;
}
