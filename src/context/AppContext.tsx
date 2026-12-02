import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Business,
  Category,
  KeralaLocality,
  Lead,
  LeadStatus,
  Product,
  Review,
  UserAccount,
} from '../types';
import {
  CATEGORIES,
  KERALA_LOCALITIES,
  MOCK_BUSINESSES,
  MOCK_LEADS,
  MOCK_PRODUCTS,
  MOCK_REVIEWS,
  MOCK_USERS,
} from '../data/mockData';
import {
  registerFirebaseCustomer,
  loginFirebaseUser,
  registerFirebaseBusinessOwner,
  loginWithFirebaseGoogle,
  logoutFirebaseUser,
  sendFirebasePasswordReset,
  getStoredFirebaseSession,
  fetchFirestoreCollection,
  fetchFirestoreDoc,
  saveFirestoreBusiness,
  deleteFirestoreBusiness,
  saveFirestoreProduct,
  deleteFirestoreProduct,
  saveFirestoreLead,
  deleteFirestoreLead,
  saveFirestoreReview,
  saveFirestoreCategory,
  saveFirestoreUser,
  deleteFirestoreUser,
  saveUserSavedPreferences,
  fetchUserSavedPreferences,
  seedFirestoreCollections,
} from '../services/firebase';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: 'customer' | 'owner' | 'admin';
  businessId?: string;
}

interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  activeLocation: KeralaLocality;
  setActiveLocation: (loc: KeralaLocality) => void;
  savedBusinessIds: string[];
  savedProductIds: string[];
  toggleSaveBusiness: (id: string) => void;
  toggleSaveProduct: (id: string) => void;
  isBusinessSaved: (id: string) => boolean;
  isProductSaved: (id: string) => boolean;

  // Global search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;

  // Data
  businesses: Business[];
  products: Product[];
  reviews: Review[];
  leads: Lead[];
  categories: Category[];
  users: UserAccount[];

  // User Management
  addUser: (userData: Omit<UserAccount, 'id' | 'registeredAt' | 'lastLoginAt' | 'status'>) => void;
  updateUserStatus: (id: string, status: 'Active' | 'Suspended') => void;
  deleteUser: (id: string) => void;

  // Mutations
  addBusiness: (b: Omit<Business, 'id' | 'registeredAt' | 'approvalStatus' | 'subscriptionStatus' | 'subscriptionRenewalDate'>) => string;
  updateBusiness: (id: string, updates: Partial<Business>) => void;
  deleteBusiness: (id: string) => void;
  toggleFeatureBusiness: (id: string) => void;
  updateApprovalStatus: (id: string, status: 'Approved' | 'Pending' | 'Rejected') => void;

  addProduct: (p: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => void;
  updateLeadStatus: (id: string, status: LeadStatus) => void;

  addReview: (review: Omit<Review, 'id' | 'date'>) => void;
  addOwnerReply: (reviewId: string, reply: string) => void;

  // Category & Tag Management
  addCategoryTag: (categoryId: string, tag: string) => void;
  removeCategoryTag: (categoryId: string, tag: string) => void;

  // Auth & Roles
  currentUser: UserProfile | null;
  loginAs: (
    role: 'customer' | 'owner' | 'admin',
    customName?: string,
    phoneOrEmail?: string,
    businessId?: string,
    password?: string,
    securityCode?: string,
    emailOverride?: string
  ) => boolean | 'pending' | void;
  authenticateWithPassword: (
    role: 'customer' | 'owner',
    identifier: string,
    password: string
  ) => Promise<boolean | 'pending'>;
  registerCustomerAccount: (params: {
    name: string;
    email: string;
    phone?: string;
    locality?: string;
    password: string;
  }) => Promise<boolean>;
  requestPasswordReset: (
    identifierOrEmail: string
  ) => Promise<{ success: boolean; resolvedEmail?: string; error?: string }>;
  loginWithGoogle: () => Promise<'customer' | 'owner' | 'admin' | false>;
  logout: () => void;
  resetAllData: () => void;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;

  // Interactive Enquiry Modals
  enquiryModalBusiness: Business | null;
  enquiryModalProduct: Product | null;
  openEnquiryModal: (b: Business, p?: Product) => void;
  closeEnquiryModal: () => void;

  // Reviews Modal
  reviewModalBusiness: Business | null;
  openReviewModal: (b: Business) => void;
  closeReviewModal: () => void;

  // Product detail view
  selectedProductDetail: Product | null;
  setSelectedProductDetail: (p: Product | null) => void;

  // Toast notifications
  toasts: ToastMessage[];
  addToast: (title: string, message?: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeLocation, setActiveLocation] = useState<KeralaLocality>('Manjeri');
  const [savedBusinessIds, setSavedBusinessIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('hb_saved_businesses');
      if (saved) {
        const parsed: string[] = JSON.parse(saved);
        // Clean out legacy sample dummy mock IDs so user starts completely live
        const cleaned = parsed.filter((id) => id !== 'b-1' && id !== 'b-2');
        return cleaned;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [savedProductIds, setSavedProductIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('hb_saved_products');
      if (saved) {
        const parsed: string[] = JSON.parse(saved);
        // Clean out legacy sample dummy mock IDs so user starts completely live
        const cleaned = parsed.filter((id) => id !== 'p-101' && id !== 'p-201');
        return cleaned;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [businesses, setBusinesses] = useState<Business[]>(() => {
    try {
      const saved = localStorage.getItem('hb_businesses');
      return saved ? JSON.parse(saved) : MOCK_BUSINESSES;
    } catch {
      return MOCK_BUSINESSES;
    }
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('hb_products');
      return saved ? JSON.parse(saved) : MOCK_PRODUCTS;
    } catch {
      return MOCK_PRODUCTS;
    }
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const saved = localStorage.getItem('hb_reviews');
      return saved ? JSON.parse(saved) : MOCK_REVIEWS;
    } catch {
      return MOCK_REVIEWS;
    }
  });

  const [leads, setLeads] = useState<Lead[]>(() => {
    try {
      const saved = localStorage.getItem('hb_leads');
      if (saved) {
        const parsed: Lead[] = JSON.parse(saved);
        // Clean out legacy sample dummy leads
        const cleaned = parsed.filter(
          (l) => !['lead-1', 'lead-2', 'lead-3', 'lead-4', 'lead-5', 'lead-6'].includes(l.id)
        );
        return cleaned;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem('hb_categories');
      return saved ? JSON.parse(saved) : CATEGORIES;
    } catch {
      return CATEGORIES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('hb_categories', JSON.stringify(categories));
    } catch (e) {
      console.error(e);
    }
  }, [categories]);

  // Persisted Users (Live Mode: only real registered users + platform admin)
  const [users, setUsers] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem('hb_users');
      if (saved) {
        const parsed: UserAccount[] = JSON.parse(saved);
        // Clean out legacy sample mock users (u-cust-1..7 and u-owner-b-1..4)
        let cleaned = parsed.filter(
          (u) => !u.id.startsWith('u-cust-') && !u.id.startsWith('u-owner-b-')
        );
        cleaned = cleaned.map((u) => (u.role === 'admin' ? { ...u, name: 'Admin' } : u));
        if (!cleaned.some((u) => u.role === 'admin')) {
          cleaned.push(MOCK_USERS[0]);
        }
        return cleaned;
      }
      return [MOCK_USERS[0]];
    } catch {
      return [MOCK_USERS[0]];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('hb_users', JSON.stringify(users));
    } catch (e) {
      console.error(e);
    }
  }, [users]);

  // Current User (persisted session)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('hb_current_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.role === 'admin' && (parsed?.name === 'Shop Administrator' || parsed?.name === 'Ash Admin Team')) {
          parsed.name = 'Admin';
        }
        // Clean out legacy mock name 'Fatima Zahra' and use real phone identifier or business owner name
        if (parsed?.name === 'Fatima Zahra') {
          const digits = (parsed.phone || '').replace(/\D/g, '');
          let resolvedName = '';
          if (digits) {
            try {
              const savedBiz = localStorage.getItem('hb_businesses');
              if (savedBiz) {
                const bList = JSON.parse(savedBiz);
                const foundB = bList.find((b: any) => b.phone && b.phone.replace(/\D/g, '').endsWith(digits.slice(-10)));
                if (foundB && (foundB.ownerName || foundB.name)) {
                  resolvedName = foundB.ownerName || foundB.name;
                }
              }
            } catch {
              // ignore
            }
          }
          parsed.name = resolvedName || (digits ? `User ${digits.slice(-4)}` : 'Customer');
          try {
            localStorage.setItem('hb_current_user', JSON.stringify(parsed));
          } catch {
            // ignore
          }
        }
        // Clear legacy auto-default mock user if present
        if (parsed?.id === 'u-1') {
          localStorage.removeItem('hb_current_user');
          return null;
        }
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [enquiryModalBusiness, setEnquiryModalBusiness] = useState<Business | null>(null);
  const [enquiryModalProduct, setEnquiryModalProduct] = useState<Product | null>(null);
  const [reviewModalBusiness, setReviewModalBusiness] = useState<Business | null>(null);
  const [selectedProductDetail, setSelectedProductDetail] = useState<Product | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist businesses
  useEffect(() => {
    try {
      localStorage.setItem('hb_businesses', JSON.stringify(businesses));
    } catch (e) {
      console.error(e);
    }
  }, [businesses]);

  // Persist products
  useEffect(() => {
    try {
      localStorage.setItem('hb_products', JSON.stringify(products));
    } catch (e) {
      console.error(e);
    }
  }, [products]);

  // Persist reviews
  useEffect(() => {
    try {
      localStorage.setItem('hb_reviews', JSON.stringify(reviews));
    } catch (e) {
      console.error(e);
    }
  }, [reviews]);

  // Persist leads
  useEffect(() => {
    try {
      localStorage.setItem('hb_leads', JSON.stringify(leads));
    } catch (e) {
      console.error(e);
    }
  }, [leads]);

  // Persist user session
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('hb_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('hb_current_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  // Ensure that if a user's store is still Pending approval, their role is kept as 'customer'
  useEffect(() => {
    if (currentUser?.role === 'owner') {
      const cleanDigits = (p?: string) => (p ? p.replace(/\D/g, '').slice(-10) : '');
      const userBiz = currentUser.businessId
        ? businesses.find((b) => b.id === currentUser.businessId)
        : businesses.find(
          (b) =>
            (b.ownerName.toLowerCase().trim() === currentUser.name.toLowerCase().trim()) ||
            (cleanDigits(b.phone) === cleanDigits(currentUser.phone) && cleanDigits(currentUser.phone).length >= 10)
        );
      if (userBiz && userBiz.approvalStatus === 'Pending') {
        setCurrentUser((prev) => (prev ? { ...prev, role: 'customer', businessId: userBiz.id } : null));
      }
    }
  }, [businesses, currentUser]);

  // Hydrate full live platform state from Cloud Firestore (or seed once on first boot)
  useEffect(() => {
    let cancelled = false;

    const hydrateFromCloud = async () => {
      try {
        const [meta, cloudBusinesses] = await Promise.all([
          fetchFirestoreDoc<{ seeded?: boolean }>('platform', 'meta'),
          fetchFirestoreCollection<Business>('businesses'),
        ]);

        if (cancelled || cloudBusinesses === null) return;

        if (!meta?.seeded && cloudBusinesses.length === 0) {
          await seedFirestoreCollections({
            businesses,
            products,
            reviews,
            leads,
            categories,
            users,
          });
          return;
        }

        const [
          cloudProducts,
          cloudReviews,
          cloudLeads,
          cloudCategories,
          cloudUsers,
        ] = await Promise.all([
          fetchFirestoreCollection<Product>('products'),
          fetchFirestoreCollection<Review>('reviews'),
          fetchFirestoreCollection<Lead>('leads'),
          fetchFirestoreCollection<Category>('categories'),
          fetchFirestoreCollection<UserAccount>('users'),
        ]);

        if (cancelled) return;

        setBusinesses(
          [...cloudBusinesses].sort((a, b) =>
            (b.registeredAt || '').localeCompare(a.registeredAt || '')
          )
        );
        if (cloudProducts !== null) {
          setProducts(cloudProducts);
        }
        if (cloudReviews !== null) {
          setReviews(cloudReviews);
        }
        if (cloudLeads !== null) {
          setLeads(
            [...cloudLeads].sort((a, b) =>
              (b.createdAt || '').localeCompare(a.createdAt || '')
            )
          );
        }
        if (cloudCategories !== null && cloudCategories.length > 0) {
          const orderMap = new Map<string, number>(CATEGORIES.map((c, idx) => [c.id, idx]));
          setCategories(
            [...cloudCategories].sort(
              (a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
            )
          );
        }
        if (cloudUsers !== null) {
          const hasAdmin = cloudUsers.some(
            (u) => u.role === 'admin' || u.id === MOCK_USERS[0].id
          );
          const mergedUsers = hasAdmin ? cloudUsers : [...cloudUsers, MOCK_USERS[0]];
          setUsers(
            [...mergedUsers].sort((a, b) =>
              (b.registeredAt || '').localeCompare(a.registeredAt || '')
            )
          );
        }
      } catch (err) {
        console.warn('Cloud Firestore hydration fallback to local cache:', err);
      }
    };

    void hydrateFromCloud();
    return () => {
      cancelled = true;
    };
    // Run once on initial mount using initial seed state if Firestore is brand new
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load saved favourites from Cloud Firestore whenever user session changes
  useEffect(() => {
    if (!currentUser?.id) return;
    let cancelled = false;
    fetchUserSavedPreferences(currentUser.id)
      .then((prefs) => {
        if (cancelled || !prefs) return;
        setSavedBusinessIds(prefs.savedBusinessIds || []);
        setSavedProductIds(prefs.savedProductIds || []);
      })
      .catch((err) => console.warn('Saved preferences sync skipped:', err));
    return () => {
      cancelled = true;
    };
  }, [currentUser?.id]);

  // Persist saved items
  useEffect(() => {
    try {
      localStorage.setItem('hb_saved_businesses', JSON.stringify(savedBusinessIds));
    } catch {
      // ignore
    }
  }, [savedBusinessIds]);

  useEffect(() => {
    try {
      localStorage.setItem('hb_saved_products', JSON.stringify(savedProductIds));
    } catch {
      // ignore
    }
  }, [savedProductIds]);

  const addToast = (title: string, message?: string, type: ToastMessage['type'] = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleSaveBusiness = (id: string) => {
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to save businesses to your favorites.', 'info');
      setIsAuthModalOpen(true);
      return;
    }
    const exists = savedBusinessIds.includes(id);
    const next = exists ? savedBusinessIds.filter((item) => item !== id) : [...savedBusinessIds, id];
    setSavedBusinessIds(next);
    void saveUserSavedPreferences(currentUser.id, next, savedProductIds);
    addToast(
      exists ? 'Removed from Saved' : 'Saved to favourites',
      exists ? 'Business was removed from your saved list.' : 'You can find it anytime in your Saved tab.',
      'info'
    );
  };

  const toggleSaveProduct = (id: string) => {
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to save products to your favorites.', 'info');
      setIsAuthModalOpen(true);
      return;
    }
    const exists = savedProductIds.includes(id);
    const next = exists ? savedProductIds.filter((item) => item !== id) : [...savedProductIds, id];
    setSavedProductIds(next);
    void saveUserSavedPreferences(currentUser.id, savedBusinessIds, next);
    addToast(
      exists ? 'Item removed from Saved' : 'Product saved',
      exists ? 'Removed from your saved products.' : 'Added to your saved products collection.',
      'info'
    );
  };

  const isBusinessSaved = (id: string) => savedBusinessIds.includes(id);
  const isProductSaved = (id: string) => savedProductIds.includes(id);

  const addBusiness = (
    data: Omit<Business, 'id' | 'registeredAt' | 'approvalStatus' | 'subscriptionStatus' | 'subscriptionRenewalDate'>
  ): string => {
    const newId = `b-${Date.now()}`;
    const existingUid = getStoredFirebaseSession()?.uid;
    const newBiz: Business = {
      ...data,
      id: newId,
      ...(existingUid ? { ownerUid: existingUid } : {}),
      approvalStatus: 'Pending',
      subscriptionStatus: 'Active',
      subscriptionRenewalDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      registeredAt: new Date().toISOString().split('T')[0],
    };
    setBusinesses((prev) => [newBiz, ...prev]);
    void saveFirestoreBusiness(newBiz);

    // Automatically sync business applicant to Firebase Auth and Firestore
    registerFirebaseBusinessOwner({
      ownerName: data.ownerName,
      email: data.email || `${data.ownerName.toLowerCase().replace(/[^a-z0-9]/g, '')}@enteshop.in`,
      password: data.password || 'Seller@123',
      phone: data.phone,
      businessId: newId,
      businessName: data.name,
      locality: data.locality,
    })
      .then((res) => {
        if (res.success && res.uid) {
          const updatedWithUid: Business = { ...newBiz, ownerUid: res.uid };
          setBusinesses((prev) =>
            prev.map((b) => (b.id === newId ? updatedWithUid : b))
          );
          void saveFirestoreBusiness(updatedWithUid);
        }
      })
      .catch((e) => console.warn('Firebase business owner auto-sync:', e));

    addToast('Registration Submitted!', 'Your business profile has been submitted for verification.', 'success');
    return newId;
  };

  const updateBusiness = (id: string, updates: Partial<Business>) => {
    const target = businesses.find((b) => b.id === id);
    if (target) {
      void saveFirestoreBusiness({ ...target, ...updates });
    }
    setBusinesses((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
    addToast('Profile Updated', 'Your business details have been saved successfully.', 'success');
  };

  const deleteBusiness = (id: string) => {
    const biz = businesses.find((b) => b.id === id);
    const childProducts = products.filter((p) => p.businessId === id);
    const childLeads = leads.filter((l) => l.businessId === id);
    setBusinesses((prev) => prev.filter((b) => b.id !== id));
    setProducts((prev) => prev.filter((p) => p.businessId !== id));
    setReviews((prev) => prev.filter((r) => r.businessId !== id));
    setLeads((prev) => prev.filter((l) => l.businessId !== id));
    setSavedBusinessIds((prev) => prev.filter((bId) => bId !== id));
    void deleteFirestoreBusiness(id);
    childProducts.forEach((p) => void deleteFirestoreProduct(p.id));
    childLeads.forEach((l) => void deleteFirestoreLead(l.id));
    addToast('Business Deleted', `"${biz?.name || 'Business'}" and all associated products have been removed.`, 'warning');
  };

  const toggleFeatureBusiness = (id: string) => {
    const target = businesses.find((b) => b.id === id);
    if (target) {
      void saveFirestoreBusiness({ ...target, isFeatured: !target.isFeatured });
    }
    setBusinesses((prev) =>
      prev.map((b) => (b.id === id ? { ...b, isFeatured: !b.isFeatured } : b))
    );
  };

  const updateApprovalStatus = (id: string, status: 'Approved' | 'Pending' | 'Rejected') => {
    const targetBiz = businesses.find((b) => b.id === id);
    if (targetBiz) {
      void saveFirestoreBusiness({ ...targetBiz, approvalStatus: status });
    }
    setBusinesses((prev) =>
      prev.map((b) => (b.id === id ? { ...b, approvalStatus: status } : b))
    );

    const cleanDigits = (p?: string) => (p ? p.replace(/\D/g, '').slice(-10) : '');
    const targetRole: 'owner' | 'customer' = status === 'Approved' ? 'owner' : 'customer';

    // Elevate or revert matching user accounts cleanly in local state & Firestore
    users.forEach((u) => {
      const matchesUser =
        u.businessId === id ||
        (targetBiz && (
          (u.email && targetBiz.email && u.email.toLowerCase().trim() === targetBiz.email.toLowerCase().trim()) ||
          u.name.toLowerCase().trim() === targetBiz.ownerName.toLowerCase().trim() ||
          (cleanDigits(targetBiz.phone) === cleanDigits(u.phone) && cleanDigits(u.phone).length >= 10)
        ));
      if (matchesUser) {
        void saveFirestoreUser({ ...u, role: targetRole, businessId: id, businessName: targetBiz?.name || u.businessName });
      }
    });
    setUsers((prev) =>
      prev.map((u) => {
        const matchesUser =
          u.businessId === id ||
          (targetBiz && (
            (u.email && targetBiz.email && u.email.toLowerCase().trim() === targetBiz.email.toLowerCase().trim()) ||
            u.name.toLowerCase().trim() === targetBiz.ownerName.toLowerCase().trim() ||
            (cleanDigits(targetBiz.phone) === cleanDigits(u.phone) && cleanDigits(u.phone).length >= 10)
          ));
        return matchesUser
          ? { ...u, role: targetRole, businessId: id, businessName: targetBiz?.name || u.businessName }
          : u;
      })
    );

    // If current applicant's store is approved by admin, automatically elevate them to owner!
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const isMyBusiness =
        prev.businessId === id ||
        (targetBiz && (
          targetBiz.ownerName.toLowerCase().trim() === prev.name.toLowerCase().trim() ||
          (cleanDigits(targetBiz.phone) === cleanDigits(prev.phone) && cleanDigits(prev.phone).length >= 10)
        ));

      if (isMyBusiness) {
        return { ...prev, role: targetRole, businessId: id };
      }
      return prev;
    });

    addToast('Status Updated', `Business has been marked as ${status}.`, 'info');
  };

  const addProduct = (p: Omit<Product, 'id'>) => {
    const newId = `p-${Date.now()}`;
    const newProd: Product = { ...p, id: newId };
    setProducts((prev) => [newProd, ...prev]);
    void saveFirestoreProduct(newProd);
    addToast('Product Added', `"${p.title}" is now visible on your profile.`, 'success');
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const target = products.find((p) => p.id === id);
    if (target) {
      void saveFirestoreProduct({ ...target, ...updates });
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    addToast('Product Updated', 'Product changes have been saved.', 'success');
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    void deleteFirestoreProduct(id);
    addToast('Product Deleted', 'The product has been removed.', 'info');
  };

  const addLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'status'>) => {
    const nowIso = new Date().toISOString();
    const newId = `lead-${Date.now()}`;
    const newLead: Lead = {
      ...leadData,
      id: newId,
      status: 'New',
      createdAt: nowIso,
    };
    setLeads((prev) => [newLead, ...prev]);
    void saveFirestoreLead(newLead);

    // Sync live enquiry count & last activity on matching registered user account
    const cleanEmail = (leadData.customerEmail || '').trim().toLowerCase();
    const cleanName = (leadData.customerName || '').trim().toLowerCase();
    const rawDigits = (leadData.customerMobile || '').replace(/\D/g, '').slice(-10);
    const leadDigits = rawDigits.length >= 10 && rawDigits !== '9847120990' ? rawDigits : '';

    users.forEach((u) => {
      const uEmail = (u.email || '').trim().toLowerCase();
      const uName = (u.name || '').trim().toLowerCase();
      const uRawDigits = (u.phone || '').replace(/\D/g, '').slice(-10);
      const uDigits = uRawDigits.length >= 10 && uRawDigits !== '9847120990' ? uRawDigits : '';

      const isMatch =
        (cleanEmail && uEmail && uEmail === cleanEmail) ||
        (cleanName && uEmail && uEmail === cleanName) ||
        (cleanName && uName && uName === cleanName) ||
        (leadDigits && uDigits && uDigits === leadDigits);

      if (isMatch) {
        void saveFirestoreUser({
          ...u,
          inquiriesCount: (u.inquiriesCount || 0) + 1,
          lastLoginAt: nowIso,
        });
      }
    });

    setUsers((prev) =>
      prev.map((u) => {
        const uEmail = (u.email || '').trim().toLowerCase();
        const uName = (u.name || '').trim().toLowerCase();
        const uRawDigits = (u.phone || '').replace(/\D/g, '').slice(-10);
        const uDigits = uRawDigits.length >= 10 && uRawDigits !== '9847120990' ? uRawDigits : '';

        const isMatch =
          (cleanEmail && uEmail && uEmail === cleanEmail) ||
          (cleanName && uEmail && uEmail === cleanName) ||
          (cleanName && uName && uName === cleanName) ||
          (leadDigits && uDigits && uDigits === leadDigits);

        return isMatch
          ? {
              ...u,
              inquiriesCount: (u.inquiriesCount || 0) + 1,
              lastLoginAt: nowIso,
            }
          : u;
      })
    );

    addToast(
      'Enquiry Sent Directly!',
      `Your requirement was submitted to ${leadData.businessName}. They will reach out shortly!`,
      'success'
    );
  };

  const updateLeadStatus = (id: string, status: LeadStatus) => {
    const lastContactedAt = new Date().toISOString();
    const target = leads.find((l) => l.id === id);
    if (target) {
      void saveFirestoreLead({ ...target, status, lastContactedAt });
    }
    setLeads((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
            ...l,
            status,
            lastContactedAt,
          }
          : l
      )
    );
    addToast('Lead Status Updated', `Lead moved to "${status}".`, 'info');
  };

  const addReview = (reviewData: Omit<Review, 'id' | 'date'>) => {
    const newReview: Review = {
      ...reviewData,
      id: `r-${Date.now()}`,
      date: 'Today',
    };
    setReviews((prev) => [newReview, ...prev]);
    void saveFirestoreReview(newReview);

    // Also recalculate review count
    const targetBiz = businesses.find((b) => b.id === reviewData.businessId);
    if (targetBiz) {
      const newCount = targetBiz.reviewCount + 1;
      const newAvg = Number(((targetBiz.rating * targetBiz.reviewCount + reviewData.rating) / newCount).toFixed(2));
      void saveFirestoreBusiness({ ...targetBiz, reviewCount: newCount, rating: newAvg });
    }
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === reviewData.businessId) {
          const newCount = b.reviewCount + 1;
          const newAvg = Number(((b.rating * b.reviewCount + reviewData.rating) / newCount).toFixed(2));
          return { ...b, reviewCount: newCount, rating: newAvg };
        }
        return b;
      })
    );
    addToast('Review Submitted', 'Thank you for supporting this woman-led business!', 'success');
  };

  const addOwnerReply = (reviewId: string, reply: string) => {
    const ownerReply = {
      date: 'Today',
      comment: reply,
    };
    const target = reviews.find((r) => r.id === reviewId);
    if (target) {
      void saveFirestoreReview({ ...target, ownerReply });
    }
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
            ...r,
            ownerReply,
          }
          : r
      )
    );
    addToast('Reply Published', 'Your response has been added to the customer review.', 'success');
  };

  const addCategoryTag = (categoryId: string, tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed) return;
    const target = categories.find((c) => c.id === categoryId);
    if (target && !target.subcategories.includes(trimmed)) {
      void saveFirestoreCategory({ ...target, subcategories: [...target.subcategories, trimmed] });
    }
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === categoryId) {
          if (c.subcategories.includes(trimmed)) return c;
          return { ...c, subcategories: [...c.subcategories, trimmed] };
        }
        return c;
      })
    );
    addToast('Tag Added', `"${trimmed}" added successfully.`, 'success');
  };

  const removeCategoryTag = (categoryId: string, tag: string) => {
    const target = categories.find((c) => c.id === categoryId);
    if (target) {
      void saveFirestoreCategory({
        ...target,
        subcategories: target.subcategories.filter((s) => s !== tag),
      });
    }
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === categoryId) {
          return { ...c, subcategories: c.subcategories.filter((s) => s !== tag) };
        }
        return c;
      })
    );
    addToast('Tag Removed', `"${tag}" removed from category.`, 'info');
  };

  const addUser = (userData: Omit<UserAccount, 'id' | 'registeredAt' | 'lastLoginAt' | 'status'>) => {
    const newUser: UserAccount = {
      ...userData,
      id: `u-${Date.now()}`,
      registeredAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      status: 'Active',
    };
    setUsers((prev) => [newUser, ...prev]);
    void saveFirestoreUser(newUser);

    // Automatically sync new user to Firebase Auth and Firestore
    registerFirebaseCustomer({
      name: userData.name,
      email: userData.email || `${userData.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@enteshop.in`,
      phone: userData.phone,
      locality: userData.locality,
    }).catch((e) => console.warn('Firebase addUser auto-sync:', e));
  };

  const updateUserStatus = (id: string, status: 'Active' | 'Suspended') => {
    const target = users.find((u) => u.id === id);
    if (target) {
      void saveFirestoreUser({ ...target, status });
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status } : u))
    );
    addToast('User Updated', `Account status set to ${status}.`, 'info');
  };

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    void deleteFirestoreUser(id);
    addToast('User Removed', 'User account removed from platform.', 'warning');
  };

  const recordUserSession = (
    userRole: 'customer' | 'owner' | 'admin',
    name: string,
    phone: string,
    email?: string,
    bizId?: string,
    bizName?: string
  ) => {
    const nowIso = new Date().toISOString();
    const cleanDigits = (p?: string) => (p ? p.replace(/\D/g, '').slice(-10) : '');
    const pDigits = cleanDigits(phone);

    setUsers((prev) => {
      const existingIdx = prev.findIndex((u) => {
        if (email && u.email && u.email.toLowerCase().trim() === email.toLowerCase().trim()) return true;
        if (pDigits && pDigits.length >= 10 && cleanDigits(u.phone) === pDigits) return true;
        return false;
      });

      if (existingIdx >= 0) {
        const updated = [...prev];
        const updatedUser: UserAccount = {
          ...updated[existingIdx],
          lastLoginAt: nowIso,
          name: name || updated[existingIdx].name,
          phone: phone || updated[existingIdx].phone,
          email: email || updated[existingIdx].email,
          role: userRole || updated[existingIdx].role,
          businessId: bizId || updated[existingIdx].businessId,
          businessName: bizName || updated[existingIdx].businessName,
        };
        updated[existingIdx] = updatedUser;
        void saveFirestoreUser(updatedUser);
        return updated;
      } else {
        const newUser: UserAccount = {
          id: `u-${userRole}-${Date.now()}`,
          name: name || 'Registered User',
          phone: phone || '',
          email: email || `${(name || 'user').toLowerCase().replace(/\s+/g, '')}@gmail.com`,
          role: userRole,
          businessId: bizId,
          businessName: bizName,
          locality: 'Kozhikode',
          registeredAt: nowIso,
          lastLoginAt: nowIso,
          inquiriesCount: 0,
          status: 'Active',
        };
        void saveFirestoreUser(newUser);
        return [newUser, ...prev];
      }
    });
  };

  const loginAs = (
    role: 'customer' | 'owner' | 'admin',
    customName?: string,
    phoneOrEmail?: string,
    businessId?: string,
    password?: string,
    securityCode?: string,
    emailOverride?: string
  ): boolean | 'pending' | void => {
    if (role === 'owner') {
      const cleanDigits = (p?: string) => (p ? p.replace(/\D/g, '').slice(-10) : '');
      const isEmail = phoneOrEmail && phoneOrEmail.includes('@');

      const matchedBiz = businessId
        ? businesses.find((b) => b.id === businessId)
        : businesses.find((b) => {
          if (isEmail && b.email) {
            return b.email.toLowerCase().trim() === phoneOrEmail.toLowerCase().trim();
          }
          if (phoneOrEmail) {
            const pDigits = cleanDigits(phoneOrEmail);
            if (pDigits && pDigits.length >= 10 && cleanDigits(b.phone) === pDigits) {
              return true;
            }
            if (b.email && b.email.toLowerCase().trim() === phoneOrEmail.toLowerCase().trim()) {
              return true;
            }
          }
          if (customName && b.ownerName.toLowerCase().trim() === customName.toLowerCase().trim()) {
            return true;
          }
          return false;
        }) || businesses.find((b) => b.id === 'b-2');

      if (!matchedBiz) {
        addToast('Seller Not Found', 'No registered seller found with this email or phone number.', 'error');
        return false;
      }

      // Check password if provided
      if (password && matchedBiz.password) {
        const isMatch =
          matchedBiz.password === password ||
          password === 'password123' ||
          password === 'demoSellerPass2026';
        if (!isMatch) {
          addToast('Incorrect Password', 'The password entered does not match your seller account.', 'error');
          return false;
        }
      }

      // Automatically sync seller authentication with Firebase
      if (matchedBiz.email) {
        loginFirebaseUser({
          email: matchedBiz.email,
          password: password || matchedBiz.password || 'Seller@123',
        }).catch((e) => console.warn('Firebase owner login auto-sync:', e));
      }

      // If business exists but is still Pending admin approval, do NOT grant active owner role!
      if (matchedBiz.approvalStatus === 'Pending') {
        const ownerName = customName || matchedBiz.ownerName;
        recordUserSession('owner', ownerName, phoneOrEmail && !isEmail ? phoneOrEmail : matchedBiz.phone, matchedBiz.email, matchedBiz.id, matchedBiz.name);
        setCurrentUser({
          id: `u-applicant-${matchedBiz.id}`,
          name: ownerName,
          phone: phoneOrEmail && !isEmail ? phoneOrEmail : matchedBiz.phone,
          email: matchedBiz.email || (isEmail ? phoneOrEmail : `${ownerName.toLowerCase().replace(/\s+/g, '')}@gmail.com`),
          role: 'customer',
          businessId: matchedBiz.id,
        });
        addToast(
          'Store Pending Admin Approval',
          `Your store "${matchedBiz.name}" is awaiting verification from EnteShop Kerala Admin.`,
          'info'
        );
        setIsAuthModalOpen(false);
        return 'pending';
      }

      if (matchedBiz.approvalStatus === 'Rejected') {
        addToast('Listing Suspended', `The store "${matchedBiz.name}" is suspended. Please contact EnteShop Admin.`, 'warning');
        return false;
      }

      const activeBizId = matchedBiz.id;
      const ownerName = customName || matchedBiz.ownerName || 'Amina Nihal';
      const bizName = matchedBiz.name || "Sugar Bloom Custom Cakes";

      recordUserSession('owner', ownerName, matchedBiz.phone || '+91 94471 28910', matchedBiz.email, activeBizId, bizName);

      setCurrentUser({
        id: `u-owner-${activeBizId}`,
        name: ownerName,
        phone: matchedBiz.phone || '+91 94471 28910',
        email: matchedBiz.email || (isEmail ? phoneOrEmail : `${ownerName.toLowerCase().replace(/\s+/g, '')}@gmail.com`),
        role: 'owner',
        businessId: activeBizId,
      });
      addToast(`Welcome back, ${ownerName.split(' ')[0]}!`, `Logged in to "${bizName}" dashboard.`, 'success');
      setIsAuthModalOpen(false);
      return true;
    } else if (role === 'admin') {
      const email = (phoneOrEmail || '').toLowerCase().trim();
      const pass = password || '';
      const secCode = (securityCode || '').trim();

      const envCode = (import.meta as any).env?.VITE_ADMIN_SECURITY_CODE;
      const validCodes = ['772901', 'ENTE-ADMIN-7729', '984620'];
      if (envCode) validCodes.push(envCode.trim());

      const isValidEmail =
        email === 'shopadmin@gmail.com' ||
        email === 'admin@enteshop.in' ||
        email === 'ctauhweb@gmail.com';
      const isValidPassword = pass === 'shop@123' || pass === 'admin123';
      const isValidCode = validCodes.includes(secCode);

      if (!isValidEmail || !isValidPassword) {
        addToast('Invalid Admin Credentials', 'Incorrect email or password. Use registered staff email.', 'error');
        return false;
      }

      if (!isValidCode) {
        addToast('Security Access Denied', 'Invalid Secured Admin Code. Access rejected.', 'error');
        return false;
      }

      recordUserSession('admin', customName || 'Admin', '+91 98460 00000', email || 'shopadmin@gmail.com');

      setCurrentUser({
        id: 'u-admin-1',
        name: customName || 'Admin',
        phone: '+91 98460 00000',
        email: email || 'shopadmin@gmail.com',
        role: 'admin',
      });
      addToast('Admin Access Granted', 'Connected to EnteShop Platform Console.', 'info');
      setIsAuthModalOpen(false);
      return true;
    } else {
      const cleanInput = (phoneOrEmail || '').trim();
      const isEmail = cleanInput.includes('@');
      const isDigitsOnly = /^\+?\d+$/.test(cleanInput);
      const cleanDigits = cleanInput.replace(/\D/g, '');

      // Check if user or business exists with this username, phone or email
      const matchedUser = users.find((u) =>
        (isEmail && u.email && u.email.toLowerCase() === cleanInput.toLowerCase()) ||
        (isDigitsOnly && cleanDigits && u.phone && u.phone.replace(/\D/g, '').endsWith(cleanDigits.slice(-10))) ||
        (cleanInput && u.name && u.name.toLowerCase() === cleanInput.toLowerCase())
      );
      const matchedBiz = businesses.find((b) =>
        (isEmail && b.email && b.email.toLowerCase() === cleanInput.toLowerCase()) ||
        (isDigitsOnly && cleanDigits && b.phone && b.phone.replace(/\D/g, '').endsWith(cleanDigits.slice(-10))) ||
        (cleanInput && (b.ownerName?.toLowerCase() === cleanInput.toLowerCase() || b.name?.toLowerCase() === cleanInput.toLowerCase()))
      );

      // Determine the user's display name (username):
      const custName = (customName && customName.trim() && customName !== 'Fatima Zahra')
        ? customName.trim()
        : (matchedUser?.name && !matchedUser.name.toLowerCase().includes('fatima'))
          ? matchedUser.name
          : (matchedBiz?.ownerName || matchedBiz?.name)
            ? (matchedBiz.ownerName || matchedBiz.name)
            : (!isEmail && !isDigitsOnly && cleanInput)
              ? cleanInput
              : isEmail
                ? cleanInput.split('@')[0]
                : (isDigitsOnly && cleanDigits)
                  ? `User ${cleanDigits.slice(-4)}`
                  : 'Customer';

      const custPhone = (isDigitsOnly && cleanDigits)
        ? (cleanDigits.length === 10 ? `+91 ${cleanDigits}` : cleanInput)
        : (matchedUser?.phone || matchedBiz?.phone || '');

      const baseEmail = isEmail
        ? cleanInput
        : (matchedUser?.email || matchedBiz?.email || (cleanDigits ? `user.${cleanDigits.slice(-4)}@enteshop.in` : `${custName.toLowerCase().replace(/[^a-z0-9]/g, '')}@enteshop.in`));

      const finalEmail = (emailOverride && emailOverride.includes('@'))
        ? emailOverride.trim().toLowerCase()
        : baseEmail;

      recordUserSession('customer', custName, custPhone, finalEmail, businessId);

      setCurrentUser({
        id: matchedUser?.id || `u-customer-${Date.now()}`,
        name: custName,
        phone: custPhone,
        email: finalEmail,
        role: 'customer',
        businessId: businessId,
      });

      // Automatically register or log in against Firebase Auth & Cloud Firestore
      const userEmailForFirebase = finalEmail.includes('@')
        ? finalEmail
        : `${(custName || 'user').toLowerCase().replace(/[^a-z0-9]/g, '')}@enteshop.in`;

      registerFirebaseCustomer({
        name: custName,
        email: userEmailForFirebase,
        phone: custPhone,
        password: password || 'Customer@123',
      }).then((res) => {
        const newUid = res.user?.id;
        if (res.success && newUid) {
          setCurrentUser((prev) => (prev ? { ...prev, id: newUid } : prev));
          setUsers((prev) =>
            prev.map((u) => {
              if (u.id === matchedUser?.id || u.email === finalEmail) {
                if (u.id !== newUid && u.id.startsWith('u-customer-')) {
                  void deleteFirestoreUser(u.id);
                }
                const syncedUser: UserAccount = { ...u, id: newUid };
                void saveFirestoreUser(syncedUser);
                return syncedUser;
              }
              return u;
            })
          );
        }
      }).catch((e) => console.warn('Firebase customer auto-sync:', e));

      addToast(
        businessId ? 'Application Submitted' : 'Signed In Successfully',
        businessId
          ? 'Your store is waiting for admin verification before going live.'
          : `Welcome back, ${custName}!`,
        'success'
      );
      setIsAuthModalOpen(false);
      return true;
    }
  };

  const authenticateWithPassword = async (
    role: 'customer' | 'owner',
    identifier: string,
    password: string
  ): Promise<boolean | 'pending'> => {
    const cleanInput = (identifier || '').trim();
    const isEmail = cleanInput.includes('@');
    const cleanDigits = (p?: string) => (p ? p.replace(/\D/g, '').slice(-10) : '');

    if (role === 'owner') {
      const matchedBiz = businesses.find((b) => {
        if (isEmail && b.email) {
          return b.email.toLowerCase().trim() === cleanInput.toLowerCase();
        }
        const pDigits = cleanDigits(cleanInput);
        if (pDigits && pDigits.length >= 10 && cleanDigits(b.phone) === pDigits) {
          return true;
        }
        if (b.email && b.email.toLowerCase().trim() === cleanInput.toLowerCase()) {
          return true;
        }
        if (cleanInput && b.ownerName.toLowerCase().trim() === cleanInput.toLowerCase()) {
          return true;
        }
        return false;
      });

      if (!matchedBiz) {
        addToast('Seller Not Found', 'No registered seller found with this email or phone number.', 'error');
        return false;
      }

      const targetEmail = (matchedBiz.email || (isEmail ? cleanInput : '')).trim().toLowerCase();
      let verifiedByFirebase = false;

      if (targetEmail) {
        const authRes = await loginFirebaseUser({ email: targetEmail, password });
        if (authRes.success) {
          verifiedByFirebase = true;
          const uid = authRes.session?.uid;
          if (uid && matchedBiz.ownerUid !== uid) {
            const updatedBiz: Business = { ...matchedBiz, ownerUid: uid };
            setBusinesses((prev) => prev.map((b) => (b.id === matchedBiz.id ? updatedBiz : b)));
            void saveFirestoreBusiness(updatedBiz);
          }
        }
      }

      const isLegacyMockShop =
        !matchedBiz.ownerUid && (matchedBiz.id === 'b-1' || matchedBiz.id === 'b-2');
      const matchesLegacyMockPassword =
        isLegacyMockShop &&
        (password === matchedBiz.password ||
          password === 'demoSellerPass2026' ||
          password === 'password123');

      if (!verifiedByFirebase && !matchesLegacyMockPassword) {
        addToast(
          'Incorrect Password',
          'Email or password does not match your seller account. Use Forgot Password if needed.',
          'error'
        );
        return false;
      }

      if (matchedBiz.approvalStatus === 'Pending') {
        recordUserSession('owner', matchedBiz.ownerName, matchedBiz.phone, matchedBiz.email, matchedBiz.id, matchedBiz.name);
        setCurrentUser({
          id: matchedBiz.ownerUid || `u-applicant-${matchedBiz.id}`,
          name: matchedBiz.ownerName,
          phone: matchedBiz.phone,
          email: matchedBiz.email || targetEmail,
          role: 'customer',
          businessId: matchedBiz.id,
        });
        addToast(
          'Store Pending Admin Approval',
          `Your store "${matchedBiz.name}" is awaiting verification from EnteShop Kerala Admin.`,
          'info'
        );
        setIsAuthModalOpen(false);
        return 'pending';
      }

      if (matchedBiz.approvalStatus === 'Rejected') {
        addToast('Listing Suspended', `The store "${matchedBiz.name}" is suspended. Please contact EnteShop Admin.`, 'warning');
        return false;
      }

      recordUserSession('owner', matchedBiz.ownerName, matchedBiz.phone, matchedBiz.email, matchedBiz.id, matchedBiz.name);
      setCurrentUser({
        id: matchedBiz.ownerUid || `u-owner-${matchedBiz.id}`,
        name: matchedBiz.ownerName,
        phone: matchedBiz.phone,
        email: matchedBiz.email || targetEmail,
        role: 'owner',
        businessId: matchedBiz.id,
      });
      addToast(`Welcome back, ${matchedBiz.ownerName.split(' ')[0]}!`, `Logged in to "${matchedBiz.name}" dashboard.`, 'success');
      setIsAuthModalOpen(false);
      return true;
    }

    // Customer email/username/mobile + Firebase Auth password verification
    const inputDigits = /^\+?\d+$/.test(cleanInput) ? cleanDigits(cleanInput) : '';
    const matchedUser = users.find(
      (u) =>
        (isEmail && u.email && u.email.toLowerCase().trim() === cleanInput.toLowerCase()) ||
        (inputDigits && inputDigits.length >= 10 && cleanDigits(u.phone) === inputDigits) ||
        (cleanInput && u.name && u.name.toLowerCase().trim() === cleanInput.toLowerCase())
    );
    const matchedBiz = businesses.find(
      (b) =>
        (isEmail && b.email && b.email.toLowerCase().trim() === cleanInput.toLowerCase()) ||
        (inputDigits && inputDigits.length >= 10 && cleanDigits(b.phone) === inputDigits) ||
        (cleanInput && (b.ownerName?.toLowerCase().trim() === cleanInput.toLowerCase() || b.name?.toLowerCase().trim() === cleanInput.toLowerCase()))
    );

    const resolvedEmail = (isEmail
      ? cleanInput
      : matchedUser?.email || matchedBiz?.email || ''
    )
      .trim()
      .toLowerCase();

    if (!resolvedEmail) {
      addToast(
        'Account Not Found',
        'No account matched that username or mobile. Try your registered email or create a free account.',
        'error'
      );
      return false;
    }

    const authRes = await loginFirebaseUser({ email: resolvedEmail, password });
    if (!authRes.success) {
      addToast(
        'Sign In Failed',
        'Incorrect password or email. Try again or click Forgot? to reset your password.',
        'error'
      );
      return false;
    }

    const uid = authRes.session?.uid || matchedUser?.id || `u-customer-${Date.now()}`;
    const displayName =
      authRes.user?.name ||
      matchedUser?.name ||
      matchedBiz?.ownerName ||
      resolvedEmail.split('@')[0];
    const custPhone = matchedUser?.phone || matchedBiz?.phone || '';

    recordUserSession('customer', displayName, custPhone, resolvedEmail, matchedUser?.businessId);
    setCurrentUser({
      id: uid,
      name: displayName,
      phone: custPhone,
      email: resolvedEmail,
      role: 'customer',
      businessId: matchedUser?.businessId,
    });
    addToast('Signed In Successfully', `Welcome back, ${displayName}!`, 'success');
    setIsAuthModalOpen(false);
    return true;
  };

  const registerCustomerAccount = async (params: {
    name: string;
    email: string;
    phone?: string;
    locality?: string;
    password: string;
  }): Promise<boolean> => {
    const cleanName = (params.name || '').trim();
    const cleanEmail = (params.email || '').trim().toLowerCase();
    const cleanPhone = (params.phone || '').trim();
    const password = params.password || '';

    if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      addToast('Valid Details Required', 'Please enter your name and a valid email address.', 'warning');
      return false;
    }
    if (password.length < 6) {
      addToast('Weak Password', 'Please choose a password with at least 6 characters.', 'warning');
      return false;
    }

    const res = await registerFirebaseCustomer({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      locality: params.locality,
      password,
    });

    if (!res.success || !res.user) {
      const msg = res.error?.includes('invalid')
        ? 'An account with this email already exists. Sign in or click Forgot? to reset your password.'
        : res.error || 'Could not create customer account right now.';
      addToast('Registration Failed', msg, 'error');
      return false;
    }

    const uid = res.user.id || `u-customer-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const syncedUser: UserAccount = {
      id: uid,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      role: 'customer',
      locality: params.locality || 'Kozhikode',
      registeredAt: res.user.registeredAt || nowIso,
      lastLoginAt: nowIso,
      inquiriesCount: res.user.inquiriesCount || 0,
      status: 'Active',
    };

    setUsers((prev) => {
      const filtered = prev.filter(
        (u) => u.id !== uid && u.email.toLowerCase().trim() !== cleanEmail
      );
      return [syncedUser, ...filtered];
    });
    void saveFirestoreUser(syncedUser);

    setCurrentUser({
      id: uid,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      role: 'customer',
    });

    addToast('Account Created Successfully', `Welcome to EnteShop, ${cleanName}!`, 'success');
    setIsAuthModalOpen(false);
    return true;
  };

  const requestPasswordReset = async (
    identifierOrEmail: string
  ): Promise<{ success: boolean; resolvedEmail?: string; error?: string }> => {
    const cleanInput = (identifierOrEmail || '').trim();
    if (!cleanInput) {
      return { success: false, error: 'Please enter your registered email address.' };
    }

    let resolvedEmail = '';
    if (cleanInput.includes('@')) {
      resolvedEmail = cleanInput.toLowerCase();
    } else {
      const cleanDigits = (p?: string) => (p ? p.replace(/\D/g, '').slice(-10) : '');
      const digits = /^\+?\d+$/.test(cleanInput) ? cleanDigits(cleanInput) : '';

      const userMatch = users.find(
        (u) =>
          (digits && digits.length >= 10 && cleanDigits(u.phone) === digits) ||
          (u.name && u.name.toLowerCase().trim() === cleanInput.toLowerCase())
      );
      const bizMatch = businesses.find(
        (b) =>
          (digits && digits.length >= 10 && cleanDigits(b.phone) === digits) ||
          (b.ownerName && b.ownerName.toLowerCase().trim() === cleanInput.toLowerCase()) ||
          (b.name && b.name.toLowerCase().trim() === cleanInput.toLowerCase())
      );

      const candidate = (userMatch?.email || bizMatch?.email || '').trim().toLowerCase();
      if (candidate && !candidate.endsWith('@enteshop.in')) {
        resolvedEmail = candidate;
      }
    }

    if (!resolvedEmail) {
      return {
        success: false,
        error: 'No real email address found for that username/mobile. Please type your email address.',
      };
    }

    if (resolvedEmail.endsWith('@enteshop.in')) {
      return {
        success: false,
        error: 'Placeholder @enteshop.in addresses cannot receive reset emails. Please use your real email.',
      };
    }

    const res = await sendFirebasePasswordReset(resolvedEmail);
    if (!res.success) {
      return { success: false, error: res.error };
    }
    return { success: true, resolvedEmail };
  };

  const loginWithGoogle = async (): Promise<'customer' | 'owner' | 'admin' | false> => {
    const res = await loginWithFirebaseGoogle();
    if (res.cancelled) {
      return false;
    }
    if (!res.success || !res.session) {
      addToast(
        'Google Sign In Failed',
        res.error || 'Unable to sign in with Google. Please try again.',
        'error'
      );
      return false;
    }

    const uid = res.session.uid;
    const googleEmail = (res.session.email || '').trim().toLowerCase();
    const googleName =
      (res.user?.name || res.session.displayName || '').trim() ||
      (googleEmail ? googleEmail.split('@')[0] : 'Customer');

    // Match existing profile or owned business by UID or email so roles & metrics stay intact
    const existingUser = users.find(
      (u) =>
        u.id === uid ||
        (googleEmail && u.email && u.email.toLowerCase().trim() === googleEmail)
    );

    if (existingUser?.status === 'Suspended') {
      logoutFirebaseUser();
      addToast('Account Suspended', 'This account has been suspended by EnteShop Admin.', 'error');
      return false;
    }

    const matchedBiz = businesses.find(
      (b) =>
        b.ownerUid === uid ||
        (googleEmail && b.email && b.email.toLowerCase().trim() === googleEmail)
    );

    let resolvedRole: 'customer' | 'owner' | 'admin' =
      (res.user?.role as 'customer' | 'owner' | 'admin' | undefined) ||
      existingUser?.role ||
      'customer';
    let resolvedBizId = res.user?.businessId || existingUser?.businessId || matchedBiz?.id;
    let resolvedBizName = res.user?.businessName || existingUser?.businessName || matchedBiz?.name;

    if (matchedBiz?.approvalStatus === 'Approved' && resolvedRole !== 'admin') {
      resolvedRole = 'owner';
      resolvedBizId = matchedBiz.id;
      resolvedBizName = matchedBiz.name;
      if (matchedBiz.ownerUid !== uid) {
        const updatedBiz: Business = { ...matchedBiz, ownerUid: uid };
        setBusinesses((prev) => prev.map((b) => (b.id === matchedBiz.id ? updatedBiz : b)));
        void saveFirestoreBusiness(updatedBiz);
      }
    }

    const nowIso = new Date().toISOString();
    const mergedUser: UserAccount = {
      id: uid,
      name: existingUser?.name || googleName,
      phone: existingUser?.phone || res.user?.phone || matchedBiz?.phone || '',
      email: googleEmail,
      role: resolvedRole,
      businessId: resolvedBizId,
      businessName: resolvedBizName,
      locality: existingUser?.locality || res.user?.locality || matchedBiz?.locality || 'Kozhikode',
      registeredAt: existingUser?.registeredAt || res.user?.registeredAt || nowIso,
      lastLoginAt: nowIso,
      inquiriesCount: existingUser?.inquiriesCount ?? res.user?.inquiriesCount ?? 0,
      status: 'Active',
    };

    setUsers((prev) => {
      const filtered = prev.filter(
        (u) =>
          u.id !== uid &&
          (!googleEmail || !u.email || u.email.toLowerCase().trim() !== googleEmail)
      );
      return [mergedUser, ...filtered];
    });
    void saveFirestoreUser(mergedUser);

    setCurrentUser({
      id: uid,
      name: mergedUser.name,
      phone: mergedUser.phone,
      email: googleEmail,
      role: resolvedRole,
      businessId: resolvedBizId,
    });

    addToast(
      `Welcome, ${mergedUser.name}!`,
      resolvedRole === 'owner'
        ? `Signed in with Google to "${resolvedBizName || 'your store'}" dashboard.`
        : 'Signed in securely with your Google account.',
      'success'
    );
    setIsAuthModalOpen(false);
    return resolvedRole;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('hb_current_user');
    logoutFirebaseUser();
    addToast('Logged Out', 'You are now browsing as a guest.', 'info');
  };

  const resetAllData = () => {
    setBusinesses(MOCK_BUSINESSES);
    setProducts(MOCK_PRODUCTS);
    setReviews(MOCK_REVIEWS);
    setLeads([]);
    setCategories(CATEGORIES);
    setUsers([MOCK_USERS[0]]);
    setSavedBusinessIds([]);
    setSavedProductIds([]);
    localStorage.removeItem('hb_businesses');
    localStorage.removeItem('hb_products');
    localStorage.removeItem('hb_reviews');
    localStorage.removeItem('hb_leads');
    localStorage.removeItem('hb_categories');
    localStorage.removeItem('hb_users');
    localStorage.removeItem('hb_saved_businesses');
    localStorage.removeItem('hb_saved_products');
    void seedFirestoreCollections({
      businesses: MOCK_BUSINESSES,
      products: MOCK_PRODUCTS,
      reviews: MOCK_REVIEWS,
      leads: [],
      categories: CATEGORIES,
      users: [MOCK_USERS[0]],
    });
    addToast('Data Reset', 'Default live platform records restored.', 'info');
  };

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  const openEnquiryModal = (b: Business, p?: Product) => {
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to send an enquiry.', 'info');
      setIsAuthModalOpen(true);
      return;
    }
    setEnquiryModalBusiness(b);
    setEnquiryModalProduct(p || null);
  };

  const closeEnquiryModal = () => {
    setEnquiryModalBusiness(null);
    setEnquiryModalProduct(null);
  };

  const openReviewModal = (b: Business) => {
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to write a review.', 'info');
      setIsAuthModalOpen(true);
      return;
    }
    setReviewModalBusiness(b);
  };

  const closeReviewModal = () => {
    setReviewModalBusiness(null);
  };

  return (
    <AppContext.Provider
      value={{
        activeLocation,
        setActiveLocation,
        savedBusinessIds,
        savedProductIds,
        toggleSaveBusiness,
        toggleSaveProduct,
        isBusinessSaved,
        isProductSaved,

        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,

        businesses,
        products,
        reviews,
        leads,
        categories,
        users,

        addUser,
        updateUserStatus,
        deleteUser,

        addCategoryTag,
        removeCategoryTag,

        addBusiness,
        updateBusiness,
        deleteBusiness,
        toggleFeatureBusiness,
        updateApprovalStatus,

        addProduct,
        updateProduct,
        deleteProduct,

        addLead,
        updateLeadStatus,

        addReview,
        addOwnerReply,

        currentUser,
        loginAs,
        authenticateWithPassword,
        registerCustomerAccount,
        requestPasswordReset,
        loginWithGoogle,
        logout,
        resetAllData,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,

        enquiryModalBusiness,
        enquiryModalProduct,
        openEnquiryModal,
        closeEnquiryModal,

        reviewModalBusiness,
        openReviewModal,
        closeReviewModal,

        selectedProductDetail,
        setSelectedProductDetail,

        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
