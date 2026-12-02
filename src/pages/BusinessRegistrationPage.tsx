import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Store,
  MapPin,
  Camera,
  Package,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Search,
  Plus,
  X,
  Home,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Upload,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Category, CategoryId, KeralaLocality } from '../types';
import { KERALA_LOCALITIES } from '../data/mockData';
import { getCategoryIconComponent } from '../components/common/CategoryDropdown';
import { sanitizeMobileInput, validateIndianMobile } from '../utils/filterLogic';

export interface LocalityOption {
  name: string;
  district: string;
  popular?: boolean;
}

export const KERALA_TOWNS: LocalityOption[] = [
  // Malappuram
  { name: 'Manjeri', district: 'Malappuram', popular: true },
  { name: 'Malappuram', district: 'Malappuram', popular: true },
  { name: 'Perinthalmanna', district: 'Malappuram', popular: true },
  { name: 'Kottakkal', district: 'Malappuram', popular: true },
  { name: 'Tirur', district: 'Malappuram', popular: true },
  { name: 'Ponnani', district: 'Malappuram' },
  { name: 'Nilambur', district: 'Malappuram' },
  { name: 'Kondotty', district: 'Malappuram' },
  { name: 'Edappal', district: 'Malappuram' },
  { name: 'Tanur', district: 'Malappuram' },
  // Kozhikode
  { name: 'Kozhikode', district: 'Kozhikode', popular: true },
  { name: 'Vadakara', district: 'Kozhikode' },
  { name: 'Koyilandy', district: 'Kozhikode' },
  { name: 'Ramanattukara', district: 'Kozhikode' },
  { name: 'Thamarassery', district: 'Kozhikode' },
  // Ernakulam / Kochi
  { name: 'Kochi', district: 'Ernakulam', popular: true },
  { name: 'Aluva', district: 'Ernakulam' },
  { name: 'Angamaly', district: 'Ernakulam' },
  { name: 'Kakkanad', district: 'Ernakulam' },
  { name: 'Tripunithura', district: 'Ernakulam' },
  { name: 'Perumbavoor', district: 'Ernakulam' },
  { name: 'Muvattupuzha', district: 'Ernakulam' },
  // Thrissur
  { name: 'Thrissur', district: 'Thrissur', popular: true },
  { name: 'Guruvayur', district: 'Thrissur' },
  { name: 'Chalakudy', district: 'Thrissur' },
  { name: 'Kunnamkulam', district: 'Thrissur' },
  { name: 'Kodungallur', district: 'Thrissur' },
  { name: 'Irinjalakuda', district: 'Thrissur' },
  // Thiruvananthapuram
  { name: 'Thiruvananthapuram', district: 'Thiruvananthapuram', popular: true },
  { name: 'Neyyattinkara', district: 'Thiruvananthapuram' },
  { name: 'Attingal', district: 'Thiruvananthapuram' },
  { name: 'Varkala', district: 'Thiruvananthapuram' },
  { name: 'Nedumangad', district: 'Thiruvananthapuram' },
  // Kannur
  { name: 'Kannur', district: 'Kannur', popular: true },
  { name: 'Thalassery', district: 'Kannur' },
  { name: 'Payyanur', district: 'Kannur' },
  { name: 'Taliparamba', district: 'Kannur' },
  // Palakkad
  { name: 'Palakkad', district: 'Palakkad', popular: true },
  { name: 'Ottapalam', district: 'Palakkad' },
  { name: 'Shornur', district: 'Palakkad' },
  { name: 'Mannarkkad', district: 'Palakkad' },
  { name: 'Chittur', district: 'Palakkad' },
  // Kollam
  { name: 'Kollam', district: 'Kollam', popular: true },
  { name: 'Karunagappalli', district: 'Kollam' },
  { name: 'Punalur', district: 'Kollam' },
  { name: 'Kottarakkara', district: 'Kollam' },
  // Alappuzha
  { name: 'Alappuzha', district: 'Alappuzha', popular: true },
  { name: 'Cherthala', district: 'Alappuzha' },
  { name: 'Kayamkulam', district: 'Alappuzha' },
  { name: 'Mavelikkara', district: 'Alappuzha' },
  // Kottayam
  { name: 'Kottayam', district: 'Kottayam', popular: true },
  { name: 'Changanassery', district: 'Kottayam' },
  { name: 'Pala', district: 'Kottayam' },
  { name: 'Vaikom', district: 'Kottayam' },
  // Wayanad
  { name: 'Kalpetta', district: 'Wayanad' },
  { name: 'Sulthan Bathery', district: 'Wayanad' },
  { name: 'Mananthavady', district: 'Wayanad' },
  // Kasaragod
  { name: 'Kasaragod', district: 'Kasaragod' },
  { name: 'Kanhangad', district: 'Kasaragod' },
  { name: 'Nileshwar', district: 'Kasaragod' },
  // Pathanamthitta
  { name: 'Pathanamthitta', district: 'Pathanamthitta' },
  { name: 'Thiruvalla', district: 'Pathanamthitta' },
  { name: 'Adoor', district: 'Pathanamthitta' },
  // Idukki
  { name: 'Thodupuzha', district: 'Idukki' },
  { name: 'Munnar', district: 'Idukki' },
  { name: 'Kattappana', district: 'Idukki' },
];

export const getTaglineSuggestions = (catId: CategoryId): string[] => {
  switch (catId) {
    case 'bakery-cakes':
      return [
        'Artisanal celebration cakes made with pure couverture Belgian chocolate.',
        'Fresh bento cakes & tea-time snacks baked daily to order.',
      ];
    case 'food-catering':
      return [
        'Authentic Malabar dum biryani & festive Sadhyas in traditional copper chembu.',
        'Traditional Kerala podis, evening snacks & pickles with zero preservatives.',
      ];
    case 'clothing-tailoring':
      return [
        'Custom designer bridal blouses, intricate Aari embroidery & doorstep alterations.',
        'Handcrafted Kerala cotton kurtis with bespoke doorstep sizing.',
      ];
    case 'beauty-cosmetics':
      return [
        '100% natural organic stain bridal henna & festive mehendi care.',
        'Handcrafted chemical-free herbal skincare & cold-processed soaps.',
      ];
    case 'handicrafts':
    case 'home-decor':
      return [
        'Authentic handcrafted Kerala mural art, resin souvenirs & festive gifts.',
        'Handmade eco-friendly home decor & curated gift hampers.',
      ];
    default:
      return [
        'Handmade with love and authentic ingredients in Kerala.',
        'Customized orders crafted with personal care & premium quality.',
      ];
  }
};

export const CATEGORY_GALLERY_SAMPLES: Record<string, string[]> = {
  'digital-services': [
    'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
  ],
  'bakery-cakes': [
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=800&q=80',
  ],
  'food-catering': [
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
  ],
  'clothing-tailoring': [
    'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=800&q=80',
  ],
  'beauty-cosmetics': [
    'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=80',
  ],
  'jewellery': [
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
  ],
};

export const DEFAULT_GALLERY_SAMPLES = [
  'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
];

export const BusinessRegistrationPage: React.FC = () => {
  const { categories, addBusiness, addProduct, loginAs, addToast } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [createdBusinessId, setCreatedBusinessId] = useState('');

  // Step 1: Basics
  const [name, setName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CategoryId>('bakery-cakes');
  const [subcategory, setSubcategory] = useState('Custom Celebration Cakes');
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>(['Custom Celebration Cakes']);
  const [customSubcategoryInput, setCustomSubcategoryInput] = useState('');

  // Custom Category & Dropdown State
  const [customCategories, setCustomCategories] = useState<Category[]>([]);
  const allCategories = useMemo(() => [...categories, ...customCategories], [categories, customCategories]);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatSub, setNewCatSub] = useState('');
  const categoryDropdownRef = useRef<HTMLDivElement>(null);

  // Custom Locality & Dropdown State
  const [customLocalities, setCustomLocalities] = useState<LocalityOption[]>([]);
  const allLocalities = useMemo(() => [...KERALA_TOWNS, ...customLocalities], [customLocalities]);
  const [isLocalityOpen, setIsLocalityOpen] = useState(false);
  const [localitySearch, setLocalitySearch] = useState('');
  const [isAddingNewLocality, setIsAddingNewLocality] = useState(false);
  const [newLocName, setNewLocName] = useState('');
  const [newLocDistrict, setNewLocDistrict] = useState('');
  const localityDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target as Node)) {
        setIsCategoryOpen(false);
        setIsAddingNewCategory(false);
      }
      if (localityDropdownRef.current && !localityDropdownRef.current.contains(e.target as Node)) {
        setIsLocalityOpen(false);
        setIsAddingNewLocality(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleSubcategory = (sub: string) => {
    setSelectedSubcategories((prev) => {
      let next: string[];
      if (prev.includes(sub)) {
        next = prev.filter((item) => item !== sub);
        if (next.length === 0) next = [sub]; // keep at least 1
      } else {
        next = [...prev, sub];
      }
      setSubcategory(next.join(', '));
      return next;
    });
  };

  const handleAddCustomSubcategory = (e?: React.FormEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    const trimmed = customSubcategoryInput.trim();
    if (!trimmed) return;
    if (!selectedSubcategories.includes(trimmed)) {
      const next = [...selectedSubcategories, trimmed];
      setSelectedSubcategories(next);
      setSubcategory(next.join(', '));
    }
    setCustomSubcategoryInput('');
  };

  const handleRemoveSubcategory = (sub: string) => {
    setSelectedSubcategories((prev) => {
      const next = prev.filter((item) => item !== sub);
      const fallback = next.length > 0 ? next : [sub];
      setSubcategory(fallback.join(', '));
      return fallback;
    });
  };

  const handleCreateCustomCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newCatName.trim();
    if (!trimmedName) return;

    // Generate slug from name
    const catSlug =
      trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') ||
      `custom-${Date.now()}`;

    // Parse comma-separated or single subcategory
    const parsedSubs = newCatSub
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const initialSubs = parsedSubs.length > 0 ? parsedSubs : ['Custom Offerings'];

    // Check if category already exists
    const existing = allCategories.find(
      (c) =>
        c.id === catSlug ||
        c.name.toLowerCase().trim() === trimmedName.toLowerCase()
    );

    if (existing) {
      setCategory(existing.id);
      const combinedSubs = Array.from(
        new Set([...(existing.subcategories || []), ...initialSubs])
      );
      setSelectedSubcategories(initialSubs);
      setSubcategory(initialSubs.join(', '));
      setCustomCategories((prev) =>
        prev.map((c) =>
          c.id === existing.id ? { ...c, subcategories: combinedSubs } : c
        )
      );
    } else {
      const newCategoryObj: Category = {
        id: catSlug as CategoryId,
        name: trimmedName,
        shortName: trimmedName,
        iconName: 'Sparkles',
        image:
          'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
        subcategories: initialSubs,
        businessCount: 1,
      };
      setCustomCategories((prev) => [...prev, newCategoryObj]);
      setCategory(newCategoryObj.id);
      setSelectedSubcategories(initialSubs);
      setSubcategory(initialSubs.join(', '));
    }

    setIsAddingNewCategory(false);
    setIsCategoryOpen(false);
    setNewCatName('');
    setNewCatSub('');
  };

  const filteredCategories = useMemo(() => {
    const query = categorySearch.trim().toLowerCase();
    if (!query) return allCategories;
    return allCategories.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        (c.shortName && c.shortName.toLowerCase().includes(query)) ||
        (Array.isArray(c.subcategories) &&
          c.subcategories.some((s) => s.toLowerCase().includes(query)))
    );
  }, [allCategories, categorySearch]);

  const selectedCategoryObj = allCategories.find((c) => c.id === category) || {
    id: category,
    name: category,
    shortName: category,
    iconName: 'Sparkles',
    image: '',
    subcategories: [subcategory],
    businessCount: 1,
  };
  const SelectedIcon = getCategoryIconComponent(selectedCategoryObj.id) || Sparkles;

  // Step 2: Location, Contact & Account Login Credentials
  const [locality, setLocality] = useState<KeralaLocality>('Manjeri');
  const [district, setDistrict] = useState('Malappuram');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [whatsapp, setWhatsapp] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [whatsappError, setWhatsappError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [workingHours, setWorkingHours] = useState('9:00 AM - 8:00 PM');
  const [serviceAreaInput, setServiceAreaInput] = useState('Manjeri, Malappuram, Anakkayam');

  const filteredLocalities = useMemo(() => {
    const q = localitySearch.trim().toLowerCase();
    if (!q) return allLocalities;
    return allLocalities.filter(
      (loc) => loc.name.toLowerCase().includes(q) || loc.district.toLowerCase().includes(q)
    );
  }, [allLocalities, localitySearch]);

  const handleSelectLocality = (loc: LocalityOption) => {
    setLocality(loc.name);
    setDistrict(loc.district);
    setIsLocalityOpen(false);
    setLocalitySearch('');
    setIsAddingNewLocality(false);
  };

  const handleCreateCustomLocality = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedLoc = newLocName.trim();
    if (!trimmedLoc) return;
    const trimmedDist = newLocDistrict.trim() || 'Kerala';
    const newOption: LocalityOption = {
      name: trimmedLoc,
      district: trimmedDist,
    };
    setCustomLocalities((prev) => [newOption, ...prev]);
    setLocality(trimmedLoc);
    setDistrict(trimmedDist);
    setIsAddingNewLocality(false);
    setIsLocalityOpen(false);
    setNewLocName('');
    setNewLocDistrict('');
    setLocalitySearch('');
  };

  // Step 3: Photos (Cover Banner + 4 Gallery Showcase Images + Logo)
  const [coverImage, setCoverImage] = useState('');
  const [galleryImage1, setGalleryImage1] = useState('');
  const [galleryImage2, setGalleryImage2] = useState('');
  const [galleryImage3, setGalleryImage3] = useState('');
  const [galleryImage4, setGalleryImage4] = useState('');
  const [logo, setLogo] = useState('');
  const [productImage, setProductImage] = useState('');

  const coverFileInputRef = useRef<HTMLInputElement>(null);
  const gallery1FileInputRef = useRef<HTMLInputElement>(null);
  const gallery2FileInputRef = useRef<HTMLInputElement>(null);
  const gallery3FileInputRef = useRef<HTMLInputElement>(null);
  const gallery4FileInputRef = useRef<HTMLInputElement>(null);
  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const productFileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (
    file: File,
    onSuccess: (dataUrl: string) => void
  ) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      alert('Photo size is too large. Please select an image under 8MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        onSuccess(e.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAutoFillCategorySamples = () => {
    const samples = CATEGORY_GALLERY_SAMPLES[category] || DEFAULT_GALLERY_SAMPLES;
    if (!coverImage) setCoverImage(samples[0]);
    setGalleryImage1(samples[0]);
    setGalleryImage2(samples[1]);
    setGalleryImage3(samples[2]);
    setGalleryImage4(samples[3]);
  };

  // Step 4: Sample Product
  const [productTitle, setProductTitle] = useState('Signature Homemade Specialty');
  const [productPrice, setProductPrice] = useState('650');
  const [productDesc, setProductDesc] = useState('Freshly made with authentic local ingredients.');

  const steps = [
    { number: 1, title: 'Basics', icon: Store },
    { number: 2, title: 'Contact & Login', icon: MapPin },
    { number: 3, title: 'Photos & Branding', icon: Camera },
    { number: 4, title: 'Products & Services', icon: Package },
    { number: 5, title: 'Review & Submit', icon: CheckCircle2 },
  ];

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();

    // Step 2 Validation: Check phone, WhatsApp, email, password, and confirmation
    if (step === 2) {
      const phoneCheck = validateIndianMobile(phone);
      const whatsappCheck = validateIndianMobile(whatsapp);

      if (!phoneCheck.isValid) {
        setPhoneError(phoneCheck.error || 'Enter a valid 10-digit Indian mobile number.');
        addToast('Invalid Phone Number', phoneCheck.error || 'Please enter a valid 10-digit Indian mobile number.', 'warning');
        return;
      }
      setPhoneError('');

      if (!whatsappCheck.isValid) {
        setWhatsappError(whatsappCheck.error || 'Enter a valid 10-digit WhatsApp mobile number.');
        addToast('Invalid WhatsApp Number', whatsappCheck.error || 'Please enter a valid 10-digit WhatsApp mobile number.', 'warning');
        return;
      }
      setWhatsappError('');

      if (!email.trim() || !email.includes('@')) {
        setAuthError('Please enter a valid email address for your seller account.');
        return;
      }
      if (password.length < 6) {
        setAuthError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match. Please ensure both passwords are identical.');
        return;
      }
      setAuthError('');
    }

    if (step < 5) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Submit registration
      const catSamples = CATEGORY_GALLERY_SAMPLES[category] || DEFAULT_GALLERY_SAMPLES;
      const finalCover =
        coverImage ||
        galleryImage1 ||
        catSamples[0];

      // Guarantee exactly 4 showcase photos are saved for the profile header 2x2 grid
      const finalGallery = [
        galleryImage1 || catSamples[0],
        galleryImage2 || catSamples[1],
        galleryImage3 || catSamples[2],
        galleryImage4 || catSamples[3],
      ];

      const phoneCheck = validateIndianMobile(phone);
      const whatsappCheck = validateIndianMobile(whatsapp);
      const normalizedPhone = phoneCheck.isValid ? phoneCheck.formattedPhone : phone.trim();
      const normalizedWhatsapp = whatsappCheck.isValid
        ? whatsappCheck.whatsappDigits
        : whatsapp.replace(/\D/g, '') || '919447128910';

      const newId = addBusiness({
        name,
        ownerName,
        email: email.trim().toLowerCase(),
        password,
        tagline,
        description,
        category,
        subcategory,
        rating: 5.0,
        reviewCount: 1,
        locality,
        district,
        address,
        distanceKm: 1.5,
        phone: normalizedPhone,
        whatsapp: normalizedWhatsapp,
        workingHours,
        isOpenNow: true,
        isVerified: true,
        isFeatured: false,
        logo: logo || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80',
        coverImage: finalCover,
        galleryImages: finalGallery,
        serviceArea: serviceAreaInput.split(',').map((s) => s.trim()),
        establishedYear: new Date().getFullYear(),
        priceRange: '₹₹',
        avgResponseTime: 'Within 30 mins',
        tags: ['New Entrepreneur', 'Home Kitchen', 'Custom Orders'],
      });

      if (productTitle) {
        addProduct({
          businessId: newId,
          title: productTitle,
          description: productDesc,
          price: Number(productPrice) || 500,
          priceDisplay: `₹${productPrice || 500}`,
          unit: 'per item',
          isAvailable: true,
          availabilityTag: 'In Stock',
          image: productImage || coverImage || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=80',
          category,
        });
      }

      // Keep the user as customer with their pending store application
      loginAs('customer', ownerName, phone, newId, password);

      setCreatedBusinessId(newId);
      setIsSubmitted(true);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-white py-16 px-4">
        <div className="max-w-lg mx-auto bg-surface-soft border border-surface-border rounded-3xl p-8 sm:p-10 text-center shadow-soft-lg animate-in fade-in zoom-in-95 duration-200">
          
          {/* Animated Tick Mark with Drawing Stroke & Pulsing Rings */}
          <div className="relative w-20 h-20 mx-auto mb-5 flex items-center justify-center animate-checkmark-pop">
            <div className="absolute inset-0 rounded-full bg-emerald-200/50 animate-ping opacity-30" />
            <div className="absolute inset-0 rounded-full bg-emerald-50 border-2 border-emerald-100 shadow-inner" />
            
            <svg
              className="w-20 h-20 relative z-10"
              viewBox="0 0 80 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="40"
                cy="40"
                r="34"
                stroke="#10B981"
                strokeWidth="4"
                strokeLinecap="round"
                className="animate-checkmark-circle"
              />
              <path
                d="M25 41L35 51L55 30"
                stroke="#059669"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-checkmark-check"
              />
            </svg>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200/70 uppercase tracking-wider mb-2">
            <Sparkles className="w-3 h-3 text-emerald-600 fill-emerald-600" />
            <span>Registration Completed · Kerala Desk</span>
          </span>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading mt-2 mb-3">
            Registration Completed!
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
            Congratulations <strong>{ownerName}</strong>! Your business <strong>"{name}"</strong> has been queued for standard verification by our team in {locality}.
          </p>

          <div className="p-4 bg-white rounded-2xl border border-surface-border text-xs text-left space-y-2 mb-8">
            <div className="flex justify-between">
              <span className="text-slate-500">Application Reference:</span>
              <span className="font-mono font-bold text-slate-900">{createdBusinessId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Initial Category:</span>
              <span className="font-semibold text-slate-900">{subcategory}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Review Window:</span>
              <span className="font-semibold text-emerald-700">Under 24 hours</span>
            </div>
          </div>

          <div>
            <Link
              to="/"
              className="w-full py-3.5 px-6 rounded-2xl bg-plum-700 hover:bg-plum-800 text-white font-bold text-sm transition-all flex items-center justify-center gap-2.5 shadow-soft hover:shadow-md cursor-pointer group"
            >
              <Home className="w-4 h-4 text-plum-200 group-hover:scale-110 transition-transform" />
              <span>Return to Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-soft py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Back navigation */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                navigate(-1);
              } else {
                navigate('/');
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-semibold text-xs rounded-xl border border-slate-300 transition-all shadow-2xs cursor-pointer"
            title="Go back"
          >
            <ChevronLeft className="w-4 h-4 text-slate-600" />
            <span>Back</span>
          </button>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-plum-100 text-plum-900 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-marigold-500 fill-marigold-500" />
            <span>Join 500+ Kerala Women Makers</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 font-heading">
            Register Your Home Business
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Reach thousands of local buyers in your town. Direct WhatsApp leads, zero commissions.
          </p>
        </div>

        {/* Multi-Step Wizard Progress Bar */}
        <div className="bg-white rounded-2xl border border-surface-border p-4 mb-6 shadow-soft">
          <div className="flex items-center justify-between">
            {steps.map((s, idx) => {
              const isPassed = step > s.number;
              const isCurrent = step === s.number;
              return (
                <div key={s.number} className="flex-1 flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(s.number);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex flex-col items-center flex-1 cursor-pointer group focus:outline-none"
                    title={`Click to go to Step ${s.number}: ${s.title}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all group-hover:scale-105 ${
                        isPassed
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : isCurrent
                            ? 'bg-plum-700 text-white ring-4 ring-plum-100 shadow-sm'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {isPassed ? <Check className="w-4 h-4" /> : s.number}
                    </div>
                    <span
                      className={`text-[10px] sm:text-xs font-semibold mt-1 hidden sm:block ${
                        isCurrent ? 'text-plum-900 font-bold' : 'text-slate-500 group-hover:text-slate-800'
                      }`}
                    >
                      {s.title}
                    </span>
                  </button>
                  {idx < steps.length - 1 && (
                    <div
                      className={`h-0.5 flex-1 transition-colors ${
                        step > s.number ? 'bg-emerald-600' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Wizard Form Card */}
        <div className="bg-white rounded-3xl border border-surface-border p-6 sm:p-8 shadow-soft-lg">
          <form onSubmit={handleNext}>
            {/* STEP 1: BASICS */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-surface-border">
                  <h2 className="text-lg font-bold text-slate-900 font-heading">
                    Step 1: Business Basics
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(3);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-xs font-bold text-plum-700 hover:text-plum-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Jump to Step 3 (Photos) →</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sugar Blossom Cakes by Amina"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Full Name (Founder / Maker) *
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Amina Nihal"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  {/* Category Custom Dropdown with + New */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Category *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCategoryOpen(true);
                          setIsAddingNewCategory(true);
                        }}
                        className="text-[11px] font-bold text-plum-700 hover:text-plum-900 flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add New</span>
                      </button>
                    </div>

                    {/* Trigger Button & Dropdown Anchor Wrapper */}
                    <div className="relative" ref={categoryDropdownRef}>
                      <button
                        type="button"
                        onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-surface-border bg-white hover:border-slate-300 transition-all flex items-center justify-between shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-plum-700"
                      >
                      <div className="flex items-center gap-2 truncate">
                        <div className="w-6 h-6 rounded-lg bg-plum-50 text-plum-700 flex items-center justify-center shrink-0">
                          <SelectedIcon className="w-3.5 h-3.5 text-plum-700" />
                        </div>
                        <span className="font-bold text-slate-900 truncate">
                          {selectedCategoryObj.name}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                          isCategoryOpen ? 'rotate-180 text-plum-700' : ''
                        }`}
                      />
                    </button>

                    {/* Dropdown Menu */}
                    {isCategoryOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white rounded-2xl shadow-2xl ring-1 ring-black/5 border border-slate-200 p-2.5 animate-in fade-in zoom-in-95 duration-150">
                        {!isAddingNewCategory ? (
                          <>
                            {/* Search Filter */}
                            <div className="relative mb-2">
                              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                              <input
                                type="text"
                                value={categorySearch}
                                onChange={(e) => setCategorySearch(e.target.value)}
                                placeholder="Search category (e.g. cakes, tailoring)..."
                                className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-plum-700 text-slate-900"
                                autoFocus
                              />
                              {categorySearch && (
                                <button
                                  type="button"
                                  onClick={() => setCategorySearch('')}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                            </div>

                            {/* Category Count */}
                            <div className="flex items-center justify-between px-1 mb-1 text-[10px] text-slate-400 font-medium">
                              <span>{filteredCategories.length} categories</span>
                              <span className="text-plum-700 font-semibold">Scroll down ↓</span>
                            </div>

                            {/* Categories List with sleek custom scrollbar */}
                            <div className="max-h-56 overflow-y-auto space-y-1 pr-2 custom-scrollbar overscroll-contain">
                              {filteredCategories.length === 0 ? (
                                <div className="p-3 text-center text-xs text-slate-500">
                                  No category found matching "{categorySearch}".
                                </div>
                              ) : (
                                filteredCategories.map((c) => {
                                  const IconComponent = getCategoryIconComponent(c.id) || Sparkles;
                                  const isSelected = category === c.id;
                                  return (
                                    <button
                                      key={c.id}
                                      type="button"
                                      onClick={() => {
                                        setCategory(c.id);
                                        const defaultSub =
                                          c.subcategories && c.subcategories[0]
                                            ? c.subcategories[0]
                                            : 'Custom Offering';
                                        setSelectedSubcategories([defaultSub]);
                                        setSubcategory(defaultSub);
                                        setIsCategoryOpen(false);
                                      }}
                                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-colors cursor-pointer ${
                                        isSelected
                                          ? 'bg-plum-50 text-plum-950 font-bold border border-plum-200/60'
                                          : 'hover:bg-slate-50 text-slate-700'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <div
                                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                            isSelected
                                              ? 'bg-plum-700 text-white'
                                              : 'bg-slate-100 text-slate-600'
                                          }`}
                                        >
                                          <IconComponent className="w-3.5 h-3.5" />
                                        </div>
                                        <div className="min-w-0">
                                          <p className="text-xs truncate font-semibold">
                                            {c.name}
                                          </p>
                                          <p className="text-[10px] text-slate-400 truncate">
                                            {c.subcategories.slice(0, 2).join(', ')}
                                          </p>
                                        </div>
                                      </div>
                                      {isSelected && (
                                        <Check className="w-4 h-4 text-plum-700 shrink-0 ml-2" />
                                      )}
                                    </button>
                                  );
                                })
                              )}
                            </div>

                            {/* + Add New Category Action */}
                            <div className="pt-2 mt-1.5 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => setIsAddingNewCategory(true)}
                                className="w-full py-2 px-3 rounded-xl bg-plum-50 hover:bg-plum-100 text-plum-900 border border-plum-200/80 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5 text-plum-700" />
                                <span>Add Custom Business Category</span>
                              </button>
                            </div>
                          </>
                        ) : (
                          /* Inline Category Creator */
                          <div className="p-2 space-y-2.5">
                            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                              <span className="text-xs font-bold text-slate-900">
                                Add Custom Business Category
                              </span>
                              <button
                                type="button"
                                onClick={() => setIsAddingNewCategory(false)}
                                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                Category Name *
                              </label>
                              <input
                                type="text"
                                value={newCatName}
                                onChange={(e) => setNewCatName(e.target.value)}
                                placeholder="e.g. Clay Cookware, Organic Soaps..."
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700"
                                autoFocus
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                Primary Subcategory / Specialization
                              </label>
                              <input
                                type="text"
                                value={newCatSub}
                                onChange={(e) => setNewCatSub(e.target.value)}
                                placeholder="e.g. Traditional Hand-Made Pots"
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700"
                              />
                            </div>

                            <div className="flex gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setIsAddingNewCategory(false)}
                                className="flex-1 py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={handleCreateCustomCategory}
                                className="flex-1 py-1.5 px-3 rounded-xl bg-plum-700 hover:bg-plum-800 text-white text-xs font-bold shadow-xs cursor-pointer"
                              >
                                ✓ Save & Select
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    </div>
                  </div>

                  {/* Dynamic Sub-Category / Specializations Multi-Tag Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Sub-Category / Specialization *
                      </label>
                      <span className="text-[10px] text-slate-400">
                        Select multiple or add custom
                      </span>
                    </div>

                    {/* Interactive Tag Box */}
                    <div className="min-h-[42px] p-1.5 rounded-xl border border-surface-border bg-white focus-within:ring-2 focus-within:ring-plum-700 transition-all flex flex-wrap items-center gap-1.5 shadow-xs">
                      {selectedSubcategories.map((sub, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-plum-100 text-plum-950 font-bold text-xs border border-plum-200/80 shadow-xs animate-in fade-in"
                        >
                          <span>{sub}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubcategory(sub)}
                            className="text-plum-700 hover:text-plum-950 p-0.5 hover:bg-plum-200 rounded transition-colors cursor-pointer"
                            title={`Remove ${sub}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}

                      {/* Inline Input to add custom specialization */}
                      <div className="flex-1 min-w-[140px] flex items-center">
                        <input
                          type="text"
                          value={customSubcategoryInput}
                          onChange={(e) => setCustomSubcategoryInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddCustomSubcategory();
                            }
                          }}
                          placeholder={
                            selectedSubcategories.length === 0
                              ? 'Type specialty & press Enter...'
                              : '+ Add custom tag...'
                          }
                          className="w-full text-xs text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none py-1 px-1"
                        />
                        {customSubcategoryInput.trim() && (
                          <button
                            type="button"
                            onClick={handleAddCustomSubcategory}
                            className="text-[10px] px-2 py-0.5 rounded-md bg-plum-700 text-white font-bold cursor-pointer shrink-0 ml-1"
                          >
                            Add
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Clickable Suggestion Pills */}
                    {selectedCategoryObj.subcategories && selectedCategoryObj.subcategories.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <span className="text-[10px] font-semibold text-slate-500">
                          Click to toggle specializations:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedCategoryObj.subcategories.map((sub, idx) => {
                            const isSelected = selectedSubcategories.includes(sub);
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleToggleSubcategory(sub)}
                                className={`text-xs px-2.5 py-1 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                                  isSelected
                                    ? 'bg-plum-900 text-white border-plum-950 font-bold shadow-xs'
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {isSelected ? (
                                  <>
                                    <Check className="w-3 h-3 text-marigold-400" />
                                    <span>{sub}</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3 h-3 text-slate-400" />
                                    <span>{sub}</span>
                                  </>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Catchy One-Line Tagline *
                    </label>
                    <span className="text-[10px] text-slate-400">
                      Shows on your store card & search results
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. Artisanal celebration cakes made with pure couverture Belgian chocolate."
                    className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                  />
                  {/* Quick Clickable Tagline Suggestions */}
                  <div className="mt-2 flex items-start gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400 font-medium pt-0.5">Quick ideas:</span>
                    {getTaglineSuggestions(category).map((sug, sIdx) => (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => setTagline(sug)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-plum-50 hover:bg-plum-100 text-plum-900 border border-plum-200/60 transition-colors text-left cursor-pointer"
                        title="Click to use this tagline"
                      >
                        "{sug}"
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Description / Story *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe how you began, ingredients/materials used, what makes your home business special..."
                    className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 resize-none leading-relaxed"
                  />
                </div>
              </div>
            )}

            {/* STEP 2: LOCATION, CONTACT & ACCOUNT LOGIN */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 font-heading pb-2 border-b border-surface-border">
                  Step 2: Location, Contact & Account Login
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  {/* Custom Locality Dropdown with Search & Proper Smooth Scroll */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Locality (Kerala) *
                      </label>
                      <span className="text-[10px] text-slate-400">Searchable & Scrollable</span>
                    </div>

                    {/* Dedicated Trigger & Dropdown Anchor Wrapper */}
                    <div className="relative" ref={localityDropdownRef}>
                      <button
                        type="button"
                        onClick={() => {
                          setIsLocalityOpen(!isLocalityOpen);
                          setIsAddingNewLocality(false);
                        }}
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-surface-border bg-white hover:border-slate-300 transition-all flex items-center justify-between shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-plum-700"
                      >
                      <div className="flex items-center gap-2 truncate">
                        <div className="w-6 h-6 rounded-lg bg-plum-50 text-plum-700 flex items-center justify-center shrink-0">
                          <MapPin className="w-3.5 h-3.5 text-plum-700" />
                        </div>
                        <div className="text-left truncate">
                          <span className="font-bold text-slate-900 mr-1.5">{locality}</span>
                          <span className="text-[11px] text-slate-500">({district})</span>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                          isLocalityOpen ? 'rotate-180 text-plum-700' : ''
                        }`}
                      />
                    </button>

                    {/* Locality Dropdown Menu */}
                    {isLocalityOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 animate-in fade-in zoom-in-95 duration-150">
                        {!isAddingNewLocality ? (
                          <>
                            {/* Search Filter */}
                            <div className="relative mb-2">
                              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                              <input
                                type="text"
                                value={localitySearch}
                                onChange={(e) => setLocalitySearch(e.target.value)}
                                placeholder="Search Kerala town or district (e.g. Manjeri, Kochi)..."
                                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-plum-700 text-slate-900"
                                autoFocus
                              />
                              {localitySearch && (
                                <button
                                  type="button"
                                  onClick={() => setLocalitySearch('')}
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                            </div>

                            {/* Localities List with smooth sleek scrollbar */}
                            <div className="max-h-56 overflow-y-auto space-y-0.5 pr-2 divide-y divide-slate-100/60 custom-scrollbar overscroll-contain">
                              {filteredLocalities.length === 0 ? (
                                <div className="p-3 text-center">
                                  <p className="text-xs text-slate-500 mb-2">
                                    No locality found matching "{localitySearch}".
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setNewLocName(localitySearch);
                                      setNewLocDistrict(district || 'Kerala');
                                      setIsAddingNewLocality(true);
                                    }}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-plum-700 hover:text-plum-800 bg-plum-50 px-3 py-1.5 rounded-lg border border-plum-200 cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    Add "{localitySearch}" as custom town
                                  </button>
                                </div>
                              ) : (
                                filteredLocalities.map((loc, idx) => {
                                  const isSelected = locality === loc.name;
                                  return (
                                    <button
                                      key={`${loc.name}-${loc.district}-${idx}`}
                                      type="button"
                                      onClick={() => handleSelectLocality(loc)}
                                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-colors cursor-pointer ${
                                        isSelected
                                          ? 'bg-plum-50 text-plum-950 font-bold border border-plum-200/60'
                                          : 'hover:bg-slate-50 text-slate-700'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <div
                                          className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                                            isSelected
                                              ? 'bg-plum-700 text-white'
                                              : 'bg-slate-100 text-slate-500'
                                          }`}
                                        >
                                          <MapPin className="w-3 h-3" />
                                        </div>
                                        <div className="min-w-0">
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-xs font-semibold truncate">
                                              {loc.name}
                                            </span>
                                            {loc.popular && (
                                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 font-medium border border-amber-200/60">
                                                Hub
                                              </span>
                                            )}
                                          </div>
                                          <p className="text-[10px] text-slate-400 truncate">
                                            {loc.district} District
                                          </p>
                                        </div>
                                      </div>
                                      {isSelected && (
                                        <Check className="w-4 h-4 text-plum-700 shrink-0 ml-2" />
                                      )}
                                    </button>
                                  );
                                })
                              )}
                            </div>

                            {/* + Add New Locality Action */}
                            <div className="pt-2 mt-1 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => {
                                  setNewLocName('');
                                  setNewLocDistrict(district || 'Kerala');
                                  setIsAddingNewLocality(true);
                                }}
                                className="w-full py-2 px-3 rounded-xl bg-plum-50 hover:bg-plum-100 text-plum-900 border border-plum-200/80 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5 text-plum-700" />
                                <span>Add Custom Kerala Town / Locality</span>
                              </button>
                            </div>
                          </>
                        ) : (
                          /* Inline Locality Creator */
                          <div className="p-2 space-y-2.5">
                            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                              <span className="text-xs font-bold text-slate-900">
                                Add Custom Kerala Town / Locality
                              </span>
                              <button
                                type="button"
                                onClick={() => setIsAddingNewLocality(false)}
                                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                Town / Locality / Panchayat *
                              </label>
                              <input
                                type="text"
                                value={newLocName}
                                onChange={(e) => setNewLocName(e.target.value)}
                                placeholder="e.g. Edakkara, Pandikkad, Valanchery..."
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700"
                                autoFocus
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                District *
                              </label>
                              <input
                                type="text"
                                value={newLocDistrict}
                                onChange={(e) => setNewLocDistrict(e.target.value)}
                                placeholder="e.g. Malappuram, Palakkad..."
                                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700"
                              />
                            </div>

                            <div className="flex gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setIsAddingNewLocality(false)}
                                className="flex-1 py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={handleCreateCustomLocality}
                                className="flex-1 py-1.5 px-3 rounded-xl bg-plum-700 hover:bg-plum-800 text-white text-xs font-bold shadow-xs cursor-pointer"
                              >
                                ✓ Save & Select
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      District *
                    </label>
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Street Address / Pickup Landmark *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Near Govt Hospital, Court Road..."
                    className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={16}
                      value={phone}
                      onChange={(e) => {
                        const clean = sanitizeMobileInput(e.target.value);
                        setPhone(clean);
                        if (phoneError) setPhoneError('');
                      }}
                      onBlur={() => {
                        if (phone.trim() && phone.trim() !== '+91') {
                          const check = validateIndianMobile(phone);
                          setPhoneError(check.isValid ? '' : (check.error || ''));
                        }
                      }}
                      placeholder="+91 94471 28910"
                      className={`w-full px-3 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
                        phoneError
                          ? 'border-red-400 focus:ring-red-400'
                          : 'border-surface-border focus:ring-plum-700'
                      }`}
                    />
                    {phoneError && (
                      <p className="text-[11px] text-red-600 mt-1">{phoneError}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      WhatsApp Lead Number *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={16}
                      value={whatsapp}
                      onChange={(e) => {
                        const clean = sanitizeMobileInput(e.target.value);
                        setWhatsapp(clean);
                        if (whatsappError) setWhatsappError('');
                      }}
                      onBlur={() => {
                        if (whatsapp.trim()) {
                          const check = validateIndianMobile(whatsapp);
                          setWhatsappError(check.isValid ? '' : (check.error || ''));
                        }
                      }}
                      placeholder="919447128910"
                      className={`w-full px-3 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2 ${
                        whatsappError
                          ? 'border-red-400 focus:ring-red-400'
                          : 'border-surface-border focus:ring-plum-700'
                      }`}
                    />
                    {whatsappError && (
                      <p className="text-[11px] text-red-600 mt-1">{whatsappError}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Service / Delivery Area (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={serviceAreaInput}
                    onChange={(e) => setServiceAreaInput(e.target.value)}
                    placeholder="e.g. Manjeri, Malappuram, Perinthalmanna"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                  />
                </div>

                {/* Dedicated Seller Account Login Credentials Card */}
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-plum-50/80 via-white to-plum-50/40 border border-plum-200/90 shadow-xs space-y-4 mt-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-plum-700 text-white flex items-center justify-center shadow-xs shrink-0">
                      <Lock className="w-4 h-4 text-marigold-400" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-plum-950 font-heading">
                        Seller Account Login Credentials *
                      </h3>
                      <p className="text-[11px] text-plum-800/80">
                        Set your email & password to sign in to your Owner Dashboard once approved by admin.
                      </p>
                    </div>
                  </div>

                  {authError && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2 animate-in fade-in">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                      <span>{authError}</span>
                    </div>
                  )}

                  {/* Business Email Field */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Business / Owner Email Address *
                      </label>
                      <span className="text-[10px] text-slate-400">Used for login & orders</span>
                    </div>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (authError) setAuthError('');
                        }}
                        placeholder="e.g. amina.nihal@gmail.com"
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 bg-white"
                      />
                    </div>
                  </div>

                  {/* Password & Confirm Password Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Create Seller Password *
                        </label>
                        <span className="text-[10px] text-slate-400">Min 6 chars</span>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (authError) setAuthError('');
                          }}
                          placeholder="••••••••"
                          className="w-full pl-9 pr-10 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Confirm Password *
                        </label>
                        {confirmPassword && password === confirmPassword && (
                          <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                            <Check className="w-3 h-3" /> Matched
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (authError) setAuthError('');
                          }}
                          placeholder="Re-enter password"
                          className={`w-full pl-9 pr-10 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2 bg-white ${
                            confirmPassword && password !== confirmPassword
                              ? 'border-red-400 focus:ring-red-400'
                              : 'border-surface-border focus:ring-plum-700'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                          aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {confirmPassword && password !== confirmPassword && (
                        <p className="text-[11px] text-red-600 mt-1">Passwords do not match.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: PHOTOS (SIMPLE FILE UPLOAD & PREVIEWS) */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 font-heading pb-1">
                    Step 3: Photography & Visual Branding
                  </h2>
                  <p className="text-xs text-slate-500">
                    Real photos build 4x more customer trust. Simply select and upload photos directly from your phone camera or computer.
                  </p>
                </div>

                {/* 1. COVER BANNER PHOTO UPLOAD */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-surface-border shadow-xs space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-bold text-slate-800">
                        Cover Banner Photo *
                      </label>
                      <p className="text-[11px] text-slate-500">
                        Header image for your store card and public profile
                      </p>
                    </div>
                    {coverImage && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Ready
                      </span>
                    )}
                  </div>

                  {/* Hidden File Input */}
                  <input
                    type="file"
                    ref={coverFileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        handleFileUpload(e.target.files[0], setCoverImage);
                      }
                    }}
                  />

                  {coverImage ? (
                    <div className="space-y-2">
                      {/* Image Preview Container */}
                      <div className="relative aspect-16/9 sm:aspect-21/9 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 group shadow-inner">
                        <img
                          src={coverImage}
                          alt="Cover preview"
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=80';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end justify-between p-3 sm:p-4 text-white">
                          <span className="text-xs font-bold bg-black/50 backdrop-blur-xs px-2.5 py-1 rounded-lg">
                            Cover Banner Preview
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => coverFileInputRef.current?.click()}
                              className="px-3.5 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-bold hover:bg-slate-100 transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
                            >
                              <Upload className="w-3.5 h-3.5 text-plum-700" />
                              <span>Upload Different Photo</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCoverImage('')}
                              className="p-1.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white transition-colors cursor-pointer"
                              title="Remove cover photo"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Friendly Click-to-Upload Dropzone */
                    <div
                      onClick={() => coverFileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (e.dataTransfer.files?.[0]) {
                          handleFileUpload(e.dataTransfer.files[0], setCoverImage);
                        }
                      }}
                      className="border-2 border-dashed border-plum-300 hover:border-plum-600 bg-plum-50/30 hover:bg-plum-50/70 rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all group"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-plum-100 text-plum-800 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform shadow-2xs">
                        <Upload className="w-7 h-7 text-plum-700" />
                      </div>
                      <p className="text-sm font-bold text-slate-800">
                        Click here to upload Cover Banner from your file
                      </p>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        Choose any image from your phone camera, gallery, or computer files (PNG, JPG, WEBP)
                      </p>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 mt-3.5 px-4 py-2 rounded-xl bg-plum-700 group-hover:bg-plum-800 text-white font-bold text-xs shadow-soft transition-all cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-marigold-400" />
                        <span>Browse Files from Device</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* 2. HEADER SHOWCASE GALLERY (4 PHOTOS TO COMPLETE PROFILE BANNER) */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-surface-border shadow-xs space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-800">
                        Profile Header Gallery (4 Showcase Photos) *
                      </label>
                      <p className="text-[11px] text-slate-500">
                        These 4 photos fill the right-side 2x2 grid next to your main cover banner on your store profile
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAutoFillCategorySamples}
                        className="px-2.5 py-1 text-[11px] font-bold text-plum-700 bg-plum-50 hover:bg-plum-100 rounded-lg border border-plum-200 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Auto-fill with curated sample photos for this category"
                      >
                        <Sparkles className="w-3 h-3 text-marigold-500 fill-marigold-500" />
                        <span>Fill with Sample Photos</span>
                      </button>
                      <span className="text-[10px] font-bold text-plum-800 bg-plum-50 px-2.5 py-1 rounded-full border border-plum-200">
                        {[galleryImage1, galleryImage2, galleryImage3, galleryImage4].filter(Boolean).length}/4 Added
                      </span>
                    </div>
                  </div>

                  {/* 4 Hidden File Inputs */}
                  <input
                    type="file"
                    ref={gallery1FileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleFileUpload(e.target.files[0], setGalleryImage1);
                    }}
                  />
                  <input
                    type="file"
                    ref={gallery2FileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleFileUpload(e.target.files[0], setGalleryImage2);
                    }}
                  />
                  <input
                    type="file"
                    ref={gallery3FileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleFileUpload(e.target.files[0], setGalleryImage3);
                    }}
                  />
                  <input
                    type="file"
                    ref={gallery4FileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleFileUpload(e.target.files[0], setGalleryImage4);
                    }}
                  />

                  {/* 4 Photo Upload Slots in Responsive Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { num: 1, label: 'Photo 1 (Top-Left)', sub: 'Top-Left Header', img: galleryImage1, setImg: setGalleryImage1, ref: gallery1FileInputRef },
                      { num: 2, label: 'Photo 2 (Top-Right)', sub: 'Top-Right Header', img: galleryImage2, setImg: setGalleryImage2, ref: gallery2FileInputRef },
                      { num: 3, label: 'Photo 3 (Bottom-Left)', sub: 'Bottom-Left Header', img: galleryImage3, setImg: setGalleryImage3, ref: gallery3FileInputRef },
                      { num: 4, label: 'Photo 4 (Bottom-Right)', sub: 'Bottom-Right Header', img: galleryImage4, setImg: setGalleryImage4, ref: gallery4FileInputRef },
                    ].map((slot) => (
                      <div key={slot.num} className="space-y-1.5">
                        <span className="text-[11px] font-semibold text-slate-700 block truncate" title={slot.label}>
                          {slot.label}
                        </span>
                        {slot.img ? (
                          <div className="relative aspect-4/3 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group shadow-2xs">
                            <img
                              src={slot.img}
                              alt={slot.label}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
                              <button
                                type="button"
                                onClick={() => slot.ref.current?.click()}
                                className="p-1.5 bg-white text-slate-800 rounded-lg text-xs font-bold hover:bg-slate-100 shadow-xs cursor-pointer"
                                title="Change photo"
                              >
                                <Upload className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => slot.setImg('')}
                                className="p-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 shadow-xs cursor-pointer"
                                title="Remove photo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-semibold">
                              ✓ Ready
                            </span>
                          </div>
                        ) : (
                          <div
                            onClick={() => slot.ref.current?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              if (e.dataTransfer.files?.[0]) {
                                handleFileUpload(e.dataTransfer.files[0], slot.setImg);
                              }
                            }}
                            className="aspect-4/3 rounded-xl border-2 border-dashed border-slate-300 hover:border-plum-600 bg-slate-50 hover:bg-plum-50/50 flex flex-col items-center justify-center p-2 text-center cursor-pointer transition-all group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-plum-100 text-plum-700 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                              <Plus className="w-4 h-4" />
                            </div>
                            <span className="text-[11px] font-bold text-slate-700 leading-tight">
                              Upload
                            </span>
                            <span className="text-[9px] text-slate-400">Photo {slot.num}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. LOGO / MAKER PORTRAIT UPLOAD */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-surface-border shadow-xs space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-bold text-slate-800">
                        Logo / Maker Portrait *
                      </label>
                      <p className="text-[11px] text-slate-500">
                        Your personal photo or shop brand mark
                      </p>
                    </div>
                    {logo && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Ready
                      </span>
                    )}
                  </div>

                  {/* Hidden File Input for Logo */}
                  <input
                    type="file"
                    ref={logoFileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        handleFileUpload(e.target.files[0], setLogo);
                      }
                    }}
                  />

                  <div className="flex flex-col sm:flex-row items-center gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-white shadow-soft shrink-0 bg-slate-200">
                      {logo ? (
                        <img
                          src={logo}
                          alt="Logo preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-plum-100 text-plum-800 font-extrabold text-xl">
                          {ownerName ? ownerName.charAt(0).toUpperCase() : 'M'}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5 flex-1 text-center sm:text-left">
                      <p className="text-xs font-bold text-slate-800">
                        {logo ? 'Profile photo loaded' : 'Upload your logo or personal portrait'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Upload your business mark or a friendly photo from your device.
                      </p>
                      <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => logoFileInputRef.current?.click()}
                          className="px-3.5 py-1.5 rounded-xl bg-plum-700 hover:bg-plum-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-marigold-400" />
                          <span>{logo ? 'Change Photo from File' : 'Upload Photo from File'}</span>
                        </button>
                        {logo && (
                          <button
                            type="button"
                            onClick={() => setLogo('')}
                            className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: PRODUCTS */}
            {step === 4 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 font-heading pb-2 border-b border-surface-border">
                  Step 4: Initial Product / Service Offering
                </h2>
                <p className="text-xs text-slate-500">
                  Add at least one flagship item that neighbors can enquire about right away.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={productTitle}
                    onChange={(e) => setProductTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                  />
                </div>

                {/* Optional Product Photo Upload from File */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Product Photo (Optional)
                    </label>
                    <span className="text-[10px] text-slate-400">Defaults to cover banner if not uploaded</span>
                  </div>

                  <input
                    type="file"
                    ref={productFileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        handleFileUpload(e.target.files[0], setProductImage);
                      }
                    }}
                  />

                  {productImage ? (
                    <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
                      <img src={productImage} alt="Product" className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-2xs" />
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-800">Product photo uploaded</p>
                        <div className="flex items-center gap-3 mt-1">
                          <button
                            type="button"
                            onClick={() => productFileInputRef.current?.click()}
                            className="text-[11px] text-plum-700 font-semibold hover:underline cursor-pointer"
                          >
                            Change Photo
                          </button>
                          <button
                            type="button"
                            onClick={() => setProductImage('')}
                            className="text-[11px] text-red-600 font-semibold hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => productFileInputRef.current?.click()}
                      className="w-full py-2.5 px-3 rounded-xl border border-dashed border-slate-300 hover:border-plum-600 bg-slate-50 hover:bg-plum-50/50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-plum-700" />
                      <span>Upload Product Photo from File</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Estimated Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      defaultValue="per item / kg"
                      className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Product Description
                  </label>
                  <textarea
                    rows={3}
                    value={productDesc}
                    onChange={(e) => setProductDesc(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 resize-none"
                  />
                </div>
              </div>
            )}

            {/* STEP 5: REVIEW & SUBMIT */}
            {step === 5 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 font-heading pb-2 border-b border-surface-border">
                  Step 5: Review & Confirm
                </h2>

                <div className="p-4 bg-surface-soft rounded-2xl border border-surface-border space-y-3 text-xs">
                  <div className="flex justify-between pb-2 border-b border-surface-border">
                    <span className="text-slate-500 font-medium">Business Name:</span>
                    <span className="font-bold text-slate-900">{name || 'Your Business Name'}</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-surface-border">
                    <span className="text-slate-500 font-medium">Founder / Maker:</span>
                    <span className="font-bold text-slate-900">{ownerName}</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-surface-border">
                    <span className="text-slate-500 font-medium">Category:</span>
                    <span className="font-semibold text-plum-800">{subcategory}</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-surface-border">
                    <span className="text-slate-500 font-medium">Locality:</span>
                    <span className="font-semibold text-slate-900">{locality}, Kerala</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-surface-border">
                    <span className="text-slate-500 font-medium">WhatsApp Leads to:</span>
                    <span className="font-mono font-bold text-slate-900">{whatsapp || phone}</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-surface-border">
                    <span className="text-slate-500 font-medium">Seller Login Email:</span>
                    <span className="font-mono font-bold text-slate-900">{email || 'Not provided'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Seller Password:</span>
                    <span className="font-mono font-bold text-slate-900">••••••••</span>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Zero-Commission Promise:</p>
                    <p className="text-emerald-800 mt-0.5 leading-relaxed">
                      EnteShop does not deduct any transaction cuts. All customer payments go 100% directly to you.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step Controls: Back / Next */}
            <div className="pt-6 mt-6 border-t border-surface-border flex items-center justify-between">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="px-4 py-2.5 rounded-xl border border-surface-border text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              ) : (
                <div />
              )}

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-plum-700 hover:bg-plum-800 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 shadow-soft cursor-pointer"
              >
                <span>{step === 5 ? 'Confirm & Submit for Approval' : 'Continue'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
