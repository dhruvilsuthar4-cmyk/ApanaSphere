import React, { useEffect, useMemo, useState } from "react";

import {
  Activity, ArrowRight, Archive, ArchiveRestore, Bell, Bookmark,
  BriefcaseBusiness, Check, CheckCircle2, ChevronDown,
  CircleUserRound, Compass, FileText, Filter, Heart, Home,
  Languages, Layers, LogOut, MapPin, Menu, MessageCircle, Moon, Plus, Search,
  Send, Settings, ShieldCheck, Sparkles, Star, Sun, Users,
  Wrench, X
} from "lucide-react";
import ProfileSettings from "./components/profile/ProfileSettings";
import SavedPosts from "./components/profile/SavedPosts";
import BookmarkButton from "./components/profile/BookmarkButton";
import { LanguageProvider, useLanguage } from "./language";

const STORAGE = {
  users: "mic_users_v1",
  session: "mic_session_v1",
  posts: "mic_posts_v1",
  services: "mic_services_v1",
  bookings: "mic_bookings_v1"
};

const starterUsers = [
  { id: "admin-1", name: "ApanaSphere Admin", email: "admin@mic.local", password: "Admin@123", role: "admin", city: "Gujarat", createdAt: new Date().toISOString() }
];
const starterPosts = [
  { id: "p1", author: "Priya Sharma", role: "User", city: "Ahmedabad", text: "Sharing a recent home makeover. Small thoughtful details can make a space feel completely new.", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&auto=format&fit=crop&q=85", likes: 18, liked: false, createdAt: Date.now() - 3600000 },
  { id: "p2", author: "Rahul Patel", role: "Worker", city: "Gandhinagar", text: "Available for website development and responsive UI projects. Happy to connect with local businesses.", image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&auto=format&fit=crop&q=85", likes: 12, liked: false, createdAt: Date.now() - 7200000 },
  { id: "p3", author: "Neha Verma", role: "User", city: "Surat", text: "A good community grows when people share opportunities, support local work and help each other.", image: "", likes: 9, liked: false, createdAt: Date.now() - 86400000 }
];

const workCatalog = [
  {
    category: "House Cleaning",
    works: ["Home Deep Cleaning", "Bathroom Cleaning", "Kitchen Cleaning", "Sofa Cleaning", "Carpet Cleaning", "Window Cleaning", "Office Cleaning", "Floor Cleaning", "Move-in Cleaning", "Regular Housekeeping"],
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=900"
  },
  {
    category: "Carpentry",
    works: ["Door Repair", "Furniture Repair", "Wooden Bed Making", "Cupboard Repair", "Table Making", "Chair Repair", "Door Installation", "Wood Polishing", "Cabinet Making", "Wooden Shelf Installation"],
    image: "https://images.unsplash.com/photo-1620626011761-996317b8d101?w=900"
  },
  {
    category: "Electrical Works",
    works: ["Fan Installation", "Light Installation", "Switch Repair", "Wiring Work", "Electrical Inspection", "Inverter Installation", "LED Installation", "MCB Repair", "Socket Installation", "Electrical Maintenance"],
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=900"
  },
  {
    category: "Plumbing",
    works: ["Tap Repair", "Pipe Leakage Repair", "Bathroom Plumbing", "Washbasin Installation", "Water Tank Cleaning", "Drain Cleaning", "Shower Installation", "Toilet Repair", "Water Motor Repair", "Kitchen Plumbing"],
    image: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=900"
  },
  {
    category: "Furniture Works",
    works: ["Sofa Repair", "Furniture Polishing", "Bed Assembly", "Dining Table Repair", "Wardrobe Repair", "Furniture Painting", "Office Furniture Repair", "Furniture Installation", "Wooden Furniture Making", "Furniture Restoration"],
   image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900"
  },
  {
    category: "Painting",
    works: ["Home Painting", "Wall Painting", "Room Painting", "Exterior Painting", "Texture Painting", "Door Painting", "Waterproof Painting", "Office Painting", "Wall Putty Work", "Ceiling Painting"],
    image: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=900"
  },
  {
    category: "Assembly",
    works: ["Bed Assembly", "Table Assembly", "Chair Assembly", "Wardrobe Assembly", "Office Desk Assembly", "Kitchen Cabinet Assembly", "TV Unit Assembly", "Bookshelf Assembly", "Sofa Assembly", "Furniture Disassembly"],
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900"
  },
  {
    category: "Landscaping",
    works: ["Garden Maintenance", "Lawn Mowing", "Plant Installation", "Garden Cleaning", "Tree Trimming", "Garden Design", "Hedge Trimming", "Terrace Gardening", "Plant Care", "Outdoor Landscaping"],
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900"
  },
  {
    category: "General Maintenance",
    works: ["AC Maintenance", "Appliance Repair", "Door Lock Repair", "Wall Repair", "Roof Repair", "Waterproofing", "Pest Control", "Window Repair", "Home Inspection", "General Handyman Service"],
    image: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=900"
  },
  {
    category: "Digital Services",
    works: ["Website Development", "Logo Design", "Graphic Design", "Social Media Management", "Video Editing", "Data Entry", "SEO Services", "App Development", "Content Writing", "Digital Marketing"],
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900"
  }
];

const starterServices = workCatalog.flatMap((group, categoryIndex) =>
  group.works.map((title, workIndex) => ({
    id: `demo-${categoryIndex + 1}-${workIndex + 1}`,
    title,
    category: group.category,
    provider: `Local Service Partner ${String(workIndex + 1).padStart(2, "0")}`,
    city: "Ahmedabad",
    price: 300 + (workIndex * 100),
    unit: "visit",
    rating: 4.5,
    description: `${title} provided by a local service partner. Contact the provider through a booking request.`,
    image: group.image,
    status: "active"
  }))
);

function readStore(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
function money(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));
}
function initials(name = "ApanaSphere Member") {
  return name.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("");
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

function AppContent() {
  const { language, changeLanguage, t } = useLanguage();

const tx = (en, hi, gu) => {
  if (language === "hi") return hi;
  if (language === "gu") return gu;
  return en;
};

  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [theme, setTheme] = useState(
  () => localStorage.getItem("apanasphere-theme") || "light"
);
useEffect(() => {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("apanasphere-theme", theme);
}, [theme]);

function toggleTheme() {
  setTheme(current => current === "light" ? "dark" : "light");
}
  const [users, setUsers] = useState(() => readStore(STORAGE.users, starterUsers));
  const [session, setSession] = useState(() => readStore(STORAGE.session, null));
  const [posts, setPosts] = useState(() => readStore(STORAGE.posts, starterPosts));
  const [services, setServices] = useState(() => readStore(STORAGE.services, starterServices));
  const [bookings, setBookings] = useState(() => readStore(STORAGE.bookings, []));
  const [notifications, setNotifications] = useState(
  () => readStore("apanasphere_notifications_v1", [])
);

const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");
  const [page, setPage] = useState("Community");
  const [viewedProfileId, setViewedProfileId] = useState(null);
  const [sharedPostId, setSharedPostId] = useState(() => {
  const hash = window.location.hash;
  return hash.startsWith("#post-")
    ? decodeURIComponent(hash.slice(6))
    : "";
});
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [locationFilter, setLocationFilter] = useState("");
const [maxPrice, setMaxPrice] = useState("999999");
const [sortBy, setSortBy] = useState("recommended");
  const [showPost, setShowPost] = useState(false);
  const [showService, setShowService] = useState(false);
  const [postText, setPostText] = useState("");
  const [postImage, setPostImage] = useState("");
  const [openComments, setOpenComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [serviceForm, setServiceForm] = useState({ title: "", category: "Home services", price: "", city: "", description: "" });
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "", role: "user", city: "" });
  const [bookingService, setBookingService] = useState(null);

const [editingPost, setEditingPost] = useState(null);
const [editPostText, setEditPostText] = useState("");
const [editPostImage, setEditPostImage] = useState("");
const [openPostMenu, setOpenPostMenu] = useState(null);


  useEffect(() => writeStore(STORAGE.users, users), [users]);
  useEffect(() => writeStore(STORAGE.session, session), [session]);
  useEffect(() => writeStore(STORAGE.posts, posts), [posts]);
  useEffect(() => writeStore(STORAGE.services, services), [services]);
  useEffect(() => {
  setServices(previous => {
    const existingIds = new Set(previous.map(item => item.id));

    const missingServices = starterServices.filter(
      item => !existingIds.has(item.id)
    );

    return missingServices.length
      ? [...previous, ...missingServices]
      : previous;
  });
}, []);
  useEffect(() => writeStore(STORAGE.bookings, bookings), [bookings]);
  useEffect(() => {
  writeStore("apanasphere_notifications_v1", notifications);
}, [notifications]);
useEffect(() => {
  const handleSharedLink = () => {
    const hash = window.location.hash;

    const postId = hash.startsWith("#post-")
      ? decodeURIComponent(hash.slice(6))
      : "";

    setSharedPostId(postId);

    if (postId) {
      setPage("Community");
    }
  };

  window.addEventListener("hashchange", handleSharedLink);

  return () => {
    window.removeEventListener("hashchange", handleSharedLink);
  };
}, []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const currentUser = session ? users.find(user => user.id === session.userId) : null;
  
function toggleFollow(targetId) {
  if (!currentUser || !targetId || String(currentUser.id) === String(targetId)) return;

  const target = String(targetId);
  const existing = (currentUser.followingIds || currentUser.following || []).map(id => String(id));
  const isFollowing = existing.includes(target);

  // Update following list
  setUsers(prev => prev.map(item => {
    if (String(item.id) !== String(currentUser.id)) return item;

    const currentFollowing = (item.followingIds || item.following || []).map(id => String(id));

    const next = currentFollowing.includes(target)
      ? currentFollowing.filter(id => id !== target)
      : [...currentFollowing, target];

    return { ...item, followingIds: next };
  }));

  // Notify only when someone follows, not when they unfollow
  if (!isFollowing) {
    const followedUser = users.find(item => String(item.id) === target);

    if (followedUser) {
      setNotifications(prev => [{
        id: `follow-${currentUser.id}-${target}-${Date.now()}`,
        recipientId: String(followedUser.id),
        actorId: String(currentUser.id),
        actorName: currentUser.name || currentUser.fullName || currentUser.email || "ApanaSphere Member",
        actorPhoto: currentUser.photo || currentUser.profilePhoto || currentUser.avatar || "",
        type: "follow",
        title: "New Follower",
        message: `${currentUser.name || currentUser.fullName || "Someone"} started following you.`,
        page: "Profile",
        read: false,
        createdAt: new Date().toISOString()
      }, ...prev]);
    }
  }
}

  function handleProfileUpdate(updatedProfile) {
  setUsers(prev =>
    prev.map(item =>
      item.id === currentUser.id
        ? {
            ...item,
            ...updatedProfile,
            name: updatedProfile.fullName || updatedProfile.name || item.name,
            email: updatedProfile.email || item.email,
            city: updatedProfile.location || updatedProfile.city || item.city,
            photo: Object.prototype.hasOwnProperty.call(updatedProfile, "photo")
              ? updatedProfile.photo
              : item.photo || ""
          }
        : item
    )
  );
}
  useEffect(() => {
  if (
    currentUser?.role === "admin" &&
    page === "Community" &&
    !sharedPostId
  ) {
    setPage("Overview");
  }
}, [currentUser?.role, page, sharedPostId]);
  const isAdmin = currentUser?.role === "admin";
  const isProvider = currentUser?.role === "services";
 const visibleServices = useMemo(() => {
  let result = services.filter(item =>
    item.status === "active" &&
    `${item.title} ${item.category} ${item.provider} ${item.city}`
      .toLowerCase()
      .includes(search.toLowerCase()) &&
    (category === "All categories" || item.category === category) &&
    (
      !locationFilter ||
      String(item.city || "")
        .toLowerCase()
        .includes(locationFilter.toLowerCase())
    ) &&
    Number(item.price || 0) <= Number(maxPrice)
  );

  if (sortBy === "low") {
    result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
  }

  if (sortBy === "high") {
    result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
  }

  if (sortBy === "newest") {
    result.sort((a, b) =>
      new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }

  return result;
}, [
  services,
  search,
  category,
  locationFilter,
  maxPrice,
  sortBy
]);

  
function notify(message) {
  setToast(message);
}
function addNotification(recipientId, title, message, type, page, postId = null, extra = {}) {
  setNotifications(prev => [{
    id: crypto.randomUUID(),
    recipientId: String(recipientId),
    title,
    message,
    type,
    page,
    postId,
    read: false,
    createdAt: new Date().toISOString(),
    ...extra
  }, ...prev]);
}

function publishPost(event) {
  event.preventDefault();
  if (!postText.trim() && !postImage) return;

  setPosts(prev => [{
    id: crypto.randomUUID(),
    authorId: currentUser.id,
    author: currentUser.name,
    role: isProvider ? "Worker" : "User",
    city: currentUser.city,
    text: postText.trim(),
    image: postImage,
    likes: 0,
    liked: false,
    comments: [],
    hideLikes: false,
    commentsDisabled: false,
    archived: false,
    createdAt: Date.now()
  }, ...prev]);

  setPostText("");
  setPostImage("");
  setShowPost(false);
  navigate("Community");

  notify(tx(
    "Your post is now visible in the community.",
    "आपकी पोस्ट अब कम्युनिटी में दिखाई दे रही है।",
    "તમારી પોસ્ટ હવે કમ્યુનિટીમાં દેખાઈ રહી છે."
  ));
}

function markNotificationRead(id) {
  setNotifications(prev =>
    prev.map(item =>
      item.id === id ? { ...item, read: true } : item
    )
  );
}

function markAllNotificationsRead() {
  setNotifications(prev =>
    prev.map(item =>
      String(item.recipientId) === String(currentUser.id)
        ? { ...item, read: true }
        : item
    )
  );
}

function clearAllNotifications() {
  setNotifications(prev =>
    prev.filter(item =>
      String(item.recipientId) !== String(currentUser.id)
    )
  );
}
  function navigate(next) { setPage(next); setMobileNav(false); setSearch(""); }

  // Open the selected member's public profile. Selecting the signed-in
  // member opens the normal self profile instead of the public follow view.
  function openMemberProfile(memberId) {
    const isOwnProfile = String(memberId) === String(currentUser?.id);
    setViewedProfileId(isOwnProfile ? null : memberId);
    setPage("Profile");
    setMobileNav(false);
    setSearch("");
  }

  function submitAuth(event) {
    event.preventDefault();
    setAuthError("");
    const email = authForm.email.trim().toLowerCase();
    if (!email || !authForm.password) return setAuthError("Enter your email and password.");
    if (authMode === "register") {
      if (!authForm.name.trim()) return setAuthError("Please enter your name.");
      if (users.some(user => user.email.toLowerCase() === email)) return setAuthError("An account with this email already exists.");
      const user = { id: crypto.randomUUID(), name: authForm.name.trim(), email, password: authForm.password, role: authForm.role, city: authForm.city.trim() || "Not added", followingIds: [], createdAt: new Date().toISOString() };
      setUsers(prev => [...prev, user]);
      setSession({ userId: user.id });
      setPage("Community");
    } else {
      const user = users.find(item => item.email.toLowerCase() === email && item.password === authForm.password);
      if (!user) return setAuthError("Email or password is incorrect.");
      setSession({ userId: user.id });
      setPage(
  sharedPostId
    ? "Community"
    : user.role === "admin"
    ? "Overview"
    : "Community"
);
    }
  }

  function logout() {
    setSession(null);
    setAuthForm({ name: "", email: "", password: "", role: "user", city: "" });
    setAuthMode("login");
    setPage("Overview");
  }

  function publishPost(event) {
    event.preventDefault();
    if (!postText.trim() && !postImage) return;
    setPosts(prev => [{
  id: crypto.randomUUID(),
  authorId: currentUser.id,
  author: currentUser.name,
  role: isProvider ? "Worker" : "User",
  city: currentUser.city,
  text: postText.trim(),
  image: postImage,
  likes: 0,
  liked: false,
  comments: [],
  hideLikes: false,
  commentsDisabled: false,
  archived: false,
  createdAt: Date.now()
}, ...prev]);
    setPostText("");
    setPostImage("");
    setShowPost(false);
    navigate("Community");
    notify("Your post is now visible in the community.");
  }

  function toggleLike(id) {
  const post = posts.find(item => item.id === id);
  if (!post) return;

  const isLiking = !post.liked;

  setPosts(prev =>
    prev.map(item =>
      item.id === id
        ? {
            ...item,
            liked: !item.liked,
            likes: Math.max(0, (item.likes || 0) + (item.liked ? -1 : 1))
          }
        : item
    )
  );

  const author = users.find(user =>
    String(user.id) === String(post.authorId) ||
    user.name === post.author
  );

  if (isLiking && author && author.id !== currentUser.id) {
    addNotification(
      author.id,
      "New Like",
      `${currentUser.name} liked your post.`,
      "like",
      "Community",
      post.id
    );
  }
}
 function addComment(id, event) {
  event.preventDefault();

  const message = (commentDrafts[id] || "").trim();
  if (!message) return;

  const post = posts.find(item => item.id === id);
  if (!post || post.commentsDisabled) return;

  setPosts(prev =>
    prev.map(item =>
      item.id === id
        ? {
            ...item,
            comments: [
              ...(item.comments || []),
              {
                id: crypto.randomUUID(),
                author: currentUser.name,
                text: message
              }
            ]
          }
        : item
    )
  );

  setCommentDrafts(prev => ({ ...prev, [id]: "" }));

  const author = users.find(user =>
    String(user.id) === String(post.authorId) ||
    user.name === post.author
  );

  if (author && author.id !== currentUser.id) {
    addNotification(
      author.id,
      "New Comment",
      `${currentUser.name} commented on your post.`,
      "comment",
      "Community",
      post.id
    );
  }
}
  function handlePostImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return notify("Please choose an image file.");
    if (file.size > 3 * 1024 * 1024) return notify("Please choose an image smaller than 3 MB.");
    const reader = new FileReader();
    reader.onload = () => setPostImage(String(reader.result));
    reader.readAsDataURL(file);
  }
function startEditPost(post) {
  setEditingPost(post);
  setEditPostText(post.text || "");
  setEditPostImage(post.image || "");
  setOpenPostMenu(null);
}

function saveEditedPost(event) {
  event.preventDefault();

  if (!editPostText.trim() && !editPostImage) {
    return notify("Post cannot be empty.");
  }

  setPosts(prev => prev.map(post =>
    post.id === editingPost.id
      ? { ...post, text: editPostText.trim(), image: editPostImage }
      : post
  ));

  setEditingPost(null);
  notify("Post updated successfully.");
}

function togglePostSetting(postId, setting) {
  setPosts(prev => prev.map(post =>
    post.id === postId
      ? { ...post, [setting]: !post[setting] }
      : post
  ));

  setOpenPostMenu(null);
}

function archivePost(postId) {
  setPosts(prev => prev.map(post =>
    post.id === postId ? { ...post, archived: true } : post
  ));

  setOpenPostMenu(null);
  notify("Post moved to Archived Posts.");
}

function restorePost(postId) {
  setPosts(prev => prev.map(post =>
    post.id === postId ? { ...post, archived: false } : post
  ));

  notify("Post restored to Community.");
}

function handleEditPostImage(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    return notify("Please choose an image file.");
  }

  if (file.size > 3 * 1024 * 1024) {
    return notify("Please choose an image smaller than 3 MB.");
  }

  const reader = new FileReader();
  reader.onload = () => setEditPostImage(String(reader.result));
  reader.readAsDataURL(file);
}
  function publishService(event) {
    event.preventDefault();
    if (!serviceForm.title.trim() || !serviceForm.price || !serviceForm.city.trim()) return;
    const created = { id: crypto.randomUUID(), ...serviceForm, provider: currentUser.name, price: Number(serviceForm.price), rating: 0, image: "", status: "active" };
    setServices(prev => [created, ...prev]);
    setServiceForm({ title: "", category: "Home services", price: "", city: "", description: "" });
    setShowService(false);
    navigate("My work listings");
    notify("Your service listing has been published.");
  }

  function requestBooking(service) {
    if (service.provider === currentUser.name) return notify("You cannot book your own listing.");
    setBookingService(service);
  }
  
function confirmBooking(event) {
  event.preventDefault();
  if (!bookingService) return;

  const providerUser = users.find(
    user => user.name === bookingService.provider
  );

  if (providerUser) {
    addNotification(
      providerUser.id,
      tx("New Booking Request", "नई बुकिंग रिक्वेस्ट", "નવી બુકિંગ વિનંતી"),
      `${currentUser.name} requested ${bookingService.title}.`,
      "booking",
      "My bookings"
    );
  }

  setBookings(prev => [{
    id: crypto.randomUUID(),
    serviceId: bookingService.id,
    title: bookingService.title,
    provider: bookingService.provider,
    providerEmail: providerUser?.email || "",
    customer: currentUser.name,
    customerEmail: currentUser.email,
    city: bookingService.city || "",
    price: bookingService.price ?? "",
    status: "Requested",
    createdAt: new Date().toISOString()
  }, ...prev]);

  setBookingService(null);

  notify(tx(
    "Booking request sent. You can track it in My bookings.",
    "बुकिंग अनुरोध भेज दिया गया है। आप इसे My Bookings में देख सकते हैं।",
    "બુકિંગ વિનંતી મોકલી દેવામાં આવી છે. તમે તેને My Bookings માં જોઈ શકો છો."
  ));
}

function updateBooking(id, status) {
  const booking = bookings.find(item => item.id === id);

  setBookings(prev =>
    prev.map(item =>
      item.id === id ? { ...item, status } : item
    )
  );

  if (booking) {
    const customer = users.find(
      user => user.email === booking.customerEmail
    );

    if (customer) {
      addNotification(
        customer.id,
        tx("Booking Update", "बुकिंग अपडेट", "બુકિંગ અપડેટ"),
        `${currentUser.name}: ${booking.title} - ${status}`,
        "booking",
        "My bookings"
      );
    }
  }

  notify(
    `${tx("Booking", "बुकिंग", "બુકિંગ")} ${status.toLowerCase()}.`
  );
}


if (!currentUser) {
  return (
    <AuthScreen
      mode={authMode}
      setMode={mode => {
        setAuthMode(mode);
        setAuthError("");
      }}
      form={authForm}
      setForm={setAuthForm}
      error={authError}
      onSubmit={submitAuth}
    />
  );
}

const navItems = isAdmin
  ? [
      { label: "Overview", title: t("overview"), icon: Home },
      { label: "User management", title: t("userManagement"), icon: Users },
      { label: "Work moderation", title: t("workModeration"), icon: BriefcaseBusiness },
      { label: "Bookings", title: t("bookings"), icon: FileText }
    ]
  : isProvider
    ? [
        { label: "Overview", title: t("overview"), icon: Home },
        { label: "Discover work & services", title: t("discoverWorkServices"), icon: Compass },
        { label: "My work listings", title: t("myWorkListings"), icon: BriefcaseBusiness },
        { label: "Community", title: t("community"), icon: Users },
        { label: "Search", title: "Search users and workers", icon: Search },
        { label: "My bookings", title: t("myBookings"), icon: FileText },
        { label: "Profile", title: t("profile"), icon: CircleUserRound }
      ]
    : [
        { label: "Overview", title: t("overview"), icon: Home },
        { label: "Community", title: t("community"), icon: Users },
        { label: "Search", title: "Search users and workers", icon: Search },
        { label: "Discover work & services", title: t("discoverWorkServices"), icon: Compass },
        { label: "My bookings", title: t("myBookings"), icon: FileText },
        { label: "Profile", title: t("profile"), icon: CircleUserRound }
      ];


return (
  <div className="app-shell">
    <main className="main-area">
      <header className="topbar">

        <button
          className="header-brand"
          onClick={() => navigate("Overview")}
          aria-label="ApanaSphere home"
        >
          <img
            className="brand-logo"
            src="/apanasphere-logo.jpg"
            alt="ApanaSphere"
          />
        </button>

        <div className="topbar-heading">
          <span className="eyebrow">
            {isAdmin
              ? tx("ADMIN MODULE", "एडमिन मॉड्यूल", "એડમિન મોડ્યુલ")
              : isProvider
                ? tx("WORK MODULE", "वर्क मॉड्यूल", "વર્ક મોડ્યુલ")
                : tx("YOUR COMMUNITY", "आपकी कम्युनिटी", "તમારી કમ્યુનિટી")}
          </span>

          <h1>
            {({
              "Overview": t("overview"),
              "Community": t("community"),
              "Discover work & services": t("discover"),
              "My bookings": t("bookings"),
              "Profile": t("profile"),
              "User management": tx("User management", "यूज़र मैनेजमेंट", "યુઝર મેનેજમેન્ટ"),
              "Work moderation": tx("Work moderation", "वर्क मॉडरेशन", "વર્ક મોડરેશન"),
              "My work listings": tx("My work listings", "मेरी वर्क लिस्टिंग", "મારી વર્ક લિસ્ટિંગ")
            }[page] || page)}
          </h1>
        </div>

        <div className="topbar-tools">

          {page === "Discover work & services" && (
            <label className="top-search">
              <Search size={17} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={t("search")}
              />
            </label>
          )}

          <button
            className="icon-button theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === "light"
              ? tx("Switch to dark mode", "डार्क मोड करें", "ડાર્ક મોડ કરો")
              : tx("Switch to light mode", "लाइट मोड करें", "લાઇટ મોડ કરો")}
            title={theme === "light"
              ? tx("Dark Mode", "डार्क मोड", "ડાર્ક મોડ")
              : tx("Light Mode", "लाइट मोड", "લાઇટ મોડ")}
          >
            {theme === "light"
              ? <Moon size={19} />
              : <Sun size={19} />}
          </button>

          {/* Language dropdown */}
          <div className="language-wrapper">
            <button
              className="icon-button language-button"
              onClick={() => setLanguageMenuOpen(prev => !prev)}
              title={tx("Change language", "भाषा बदलें", "ભાષા બદલો")}
              aria-label={tx("Change language", "भाषा बदलें", "ભાષા બદલો")}
            >
              <Languages size={19} />
            </button>

            {languageMenuOpen && (
              <div className="language-dropdown">
                <strong>
                  {tx("Choose Language", "भाषा चुनें", "ભાષા પસંદ કરો")}
                </strong>

                <button
                  className={language === "en" ? "selected" : ""}
                  onClick={() => {
                    changeLanguage("en");
                    setLanguageMenuOpen(false);
                  }}
                >
                  <span>English</span>
                  {language === "en" && <Check size={16} />}
                </button>

                <button
                  className={language === "hi" ? "selected" : ""}
                  onClick={() => {
                    changeLanguage("hi");
                    setLanguageMenuOpen(false);
                  }}
                >
                  <span>हिन्दी</span>
                  {language === "hi" && <Check size={16} />}
                </button>

                <button
                  className={language === "gu" ? "selected" : ""}
                  onClick={() => {
                    changeLanguage("gu");
                    setLanguageMenuOpen(false);
                  }}
                >
                  <span>ગુજરાતી</span>
                  {language === "gu" && <Check size={16} />}
                </button>
              </div>
            )}
          </div>

        
{/* Notifications */}
<div className="notification-wrapper">
  <button
    className="icon-button notification-button"
    onClick={() => setNotificationsOpen(prev => !prev)}
    aria-label={t("notifications")}
    title={t("notifications")}
  >
    <Bell size={19} />

    {notifications.some(item =>
      String(item.recipientId) === String(currentUser.id) && !item.read
    ) && <i />}

    {notifications.filter(item =>
      String(item.recipientId) === String(currentUser.id) && !item.read
    ).length > 0 && (
      <span className="notification-count">
        {notifications.filter(item =>
          String(item.recipientId) === String(currentUser.id) && !item.read
        ).length}
      </span>
    )}
  </button>

  {notificationsOpen && (
    <div className="notification-panel">
      <div className="notification-panel-header">
        <div>
          <strong>
            {tx("Notifications", "सूचनाएं", "સૂચનાઓ")}
          </strong>
          <small>
            {notifications.filter(item =>
              String(item.recipientId) === String(currentUser.id) && !item.read
            ).length}{" "}
            {tx("unread", "अपठित", "વાંચ્યા વગરની")}
          </small>
        </div>

        <button onClick={markAllNotificationsRead}>
          {tx("Mark all read", "सभी पढ़े हुए करें", "બધાને વાંચેલા તરીકે ચિહ્નિત કરો")}
        </button>
      </div>

      <div className="notification-list">
        {notifications
          .filter(item =>
            String(item.recipientId) === String(currentUser.id)
          )
          .map(item => (
            <button
              key={item.id}
              className={`notification-item ${item.read ? "read" : "unread"}`}
              onClick={() => {
                markNotificationRead(item.id);
                setNotificationsOpen(false);

                // Follow notification: open follower's profile
                if (item.type === "follow" && item.actorId) {
                  setViewedProfileId(item.actorId);
                  navigate("Profile");
                  return;
                }

if (item.type === "follow" && item.actorId) {
  setViewedProfileId(item.actorId);
  navigate("Profile");
  return;
}

                // Other notifications
                if (item.postId) {
                  setSharedPostId(item.postId);
                }

                navigate(item.page || "Overview");
              }}
            >
              
                
{item.type === "follow" ? (
  <span className="notification-follow-avatar">
    {item.actorPhoto ? (
      <img
        src={item.actorPhoto}
        alt={item.actorName || "Follower"}
      />
    ) : (
      (item.actorName || "U").charAt(0).toUpperCase()
    )}
  </span>
) : (
  <span className={`notification-icon ${item.type}`}>
    {item.type === "like"
      ? <Heart size={18} />
      : item.type === "comment"
        ? <MessageCircle size={18} />
        : <FileText size={18} />}
  </span>
)}


              <span className="notification-content">
                
<strong>
  {item.type === "follow"
    ? tx("New Follower", "नया फॉलोअर", "નવો ફોલોઅર")
    : item.title === "New Like"
      ? tx("New Like", "नया लाइक", "નવી લાઈક")
      : item.title === "New Comment"
        ? tx("New Comment", "नई टिप्पणी", "નવી ટિપ્પણી")
        : item.title === "New Booking Request"
          ? tx("New Booking Request", "नई बुकिंग रिक्वेस्ट", "નવી બુકિંગ વિનંતી")
          : item.title === "Booking Update"
            ? tx("Booking Update", "बुकिंग अपडेट", "બુકિંગ અપડેટ")
            : item.title}
</strong>


                <small>{item.message}</small>

                <small>
                  {new Date(item.createdAt).toLocaleString(
                    language === "hi" ? "hi-IN" :
                    language === "gu" ? "gu-IN" : "en-IN"
                  )}
                </small>
              </span>

              {!item.read && (
                <span className="notification-unread-dot" />
              )}
            </button>
          ))}

        {notifications.filter(item =>
          String(item.recipientId) === String(currentUser.id)
        ).length === 0 && (
          <div className="notification-empty">
            <Bell size={25} />
            <strong>
              {tx("No notifications yet", "अभी कोई सूचना नहीं है", "હજુ સુધી કોઈ સૂચના નથી")}
            </strong>
            <small>
              {tx(
                "New followers, likes, comments and booking updates will appear here.",
                "नए फॉलोअर, लाइक, कमेंट और बुकिंग अपडेट यहां दिखाई देंगे।",
                "નવા ફોલોઅર્સ, લાઈક્સ, ટિપ્પણીઓ અને બુકિંગ અપડેટ અહીં દેખાશે."
              )}
            </small>
          </div>
        )}
      </div>

      <div className="notification-panel-footer">
        <button onClick={clearAllNotifications}>
          {tx("Clear all notifications", "सभी सूचनाएं हटाएं", "બધી સૂચનાઓ દૂર કરો")}
        </button>
      </div>
    </div>
  )}
</div>

          {/* Profile */}
          <button
            className="header-profile"
            onClick={() => navigate("Profile")}
            title={currentUser.name}
          >
            <span className="avatar avatar-top">
              {currentUser.photo ? (
                <img
                  src={currentUser.photo}
                  alt="Profile"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "50%"
                  }}
                />
              ) : (
                initials(currentUser.name)
              )}
            </span>

            <span>{currentUser.name.split(" ")[0]}</span>
          </button>

          {/* Sign out */}
          <button
            className="icon-button signout-button"
            onClick={logout}
            aria-label={tx("Sign out", "लॉग आउट", "લૉગ આઉટ")}
            title={tx("Sign out", "लॉग आउट", "લૉગ આઉટ")}
          >
            <LogOut size={18} />
          </button>

        </div>
      </header>


       
<div className="page-content">
  {page === "Overview" && (
    <Overview
      user={currentUser}
      users={users}
      provider={isProvider}
      admin={isAdmin}
      posts={posts}
      services={services}
      bookings={bookings}
      onNavigate={navigate}
      onPost={() => setShowPost(true)}
      onList={() => setShowService(true)}
      onBook={requestBooking}
    />
  )}

  {page === "Community" && (
    <Community
      users={users}
      onOpenProfile={openMemberProfile}
      posts={posts}
      onLike={toggleLike}
      onPost={() => setShowPost(true)}
      user={currentUser}
      currentUserId={currentUser.id || currentUser.email}
      highlightedPostId={sharedPostId}
      onEditPost={startEditPost}
      onTogglePostSetting={togglePostSetting}
      onArchivePost={archivePost}
      onRestorePost={restorePost}
      openComments={openComments}
      setOpenComments={setOpenComments}
      commentDrafts={commentDrafts}
      setCommentDrafts={setCommentDrafts}
      onComment={addComment}
    />
  )}

  {page === "Discover work & services" && (
   <ServicesPage
  services={visibleServices}
  category={category}
  setCategory={setCategory}
  search={search}
  setSearch={setSearch}
  locationFilter={locationFilter}
  setLocationFilter={setLocationFilter}
  maxPrice={maxPrice}
  setMaxPrice={setMaxPrice}
  sortBy={sortBy}
  setSortBy={setSortBy}
  onBook={requestBooking}
  provider={isProvider}
  onList={() => setShowService(true)}
  users={users}
  onOpenProfile={openMemberProfile}
/>
  )}

  {page === "My work listings" && (
    <MyListings
      services={services.filter(item => item.provider === currentUser.name)}
      onAdd={() => setShowService(true)}
      onRemove={id => {
        setServices(prev => prev.filter(item => item.id !== id));
        notify(tx(
          "Listing removed.",
          "लिस्टिंग हटा दी गई।",
          "લિસ્ટિંગ દૂર કરવામાં આવી."
        ));
      }}
    />
  )}

  {page === "My bookings" && (
    <Bookings
      bookings={bookings.filter(item =>
        isAdmin ||
        item.customerEmail === currentUser.email ||
        item.provider === currentUser.name
      )}
      admin={isAdmin}
      provider={isProvider}
      onUpdate={updateBooking}
    />
  )}

{page === "Search" && (
  <PeopleSearch
    users={users}
    currentUser={currentUser}
    onToggleFollow={toggleFollow}
    onOpenProfile={id => {
      setViewedProfileId(id);
      navigate("Profile");
    }}
  />
)}

  {page === "Profile" && (
    <ProfilePage
      initialSelectedProfileId={viewedProfileId}
      onBackToOwnProfile={() => setViewedProfileId(null)}
      users={users}
      onToggleFollow={toggleFollow}
      archivedPosts={posts.filter(post =>
        post.archived &&
        (post.authorId
          ? String(post.authorId) === String(currentUser.id)
          : post.author === currentUser.name)
      )}
      onRestorePost={restorePost}
      user={currentUser}
      posts={posts}
      bookings={bookings.filter(item =>
        item.customerEmail === currentUser.email || item.provider === currentUser.name
      )}
      currentUserId={currentUser.id || currentUser.email}
      onProfileUpdate={handleProfileUpdate}
      onLike={toggleLike}
      openComments={openComments}
      setOpenComments={setOpenComments}
      commentDrafts={commentDrafts}
      setCommentDrafts={setCommentDrafts}
      onComment={addComment}
    />
  )}

  {page === "User management" && (
    <UserManagement
      users={users}
      onRole={(id, role) => {
        setUsers(prev =>
          prev.map(item =>
            item.id === id ? { ...item, role } : item
          )
        );
        notify(tx(
          "User role updated.",
          "यूज़र की भूमिका अपडेट हो गई।",
          "યુઝરની ભૂમિકા અપડેટ થઈ ગઈ."
        ));
      }}
    />
  )}

  {page === "Work moderation" && (
    <ServiceModeration
      services={services}
      onStatus={(id, status) => {
        setServices(prev =>
          prev.map(item =>
            item.id === id ? { ...item, status } : item
          )
        );
        notify(
          `${tx("Listing", "लिस्टिंग", "લિસ્ટિંગ")} ${status}.`
        );
      }}
    />
  )}

  {page === "Bookings" && (
    <Bookings
      bookings={bookings}
      admin
      provider
      onUpdate={updateBooking}
    />
  )}
</div>

<footer className="bottom-nav" aria-label="Main navigation">
  {navItems.map(({ label, icon: Icon }) => (
    <React.Fragment key={label}>
      <button
        className={`bottom-nav-item ${page === label ? "active" : ""}`}
        onClick={() => navigate(label)}
      >
        <Icon size={19} />

        <span>
          {({
            "Overview": t("overview"),
            "Community": t("community"),
            "Discover work & services": t("discover"),
            "My bookings": t("bookings"),
            "Profile": t("profile"),
            "My work listings": t("myWork"),
            "User management": t("users"),
            "Work moderation": t("moderation"),
            "Bookings": t("bookings")
          })[label] || label}
        </span>
      </button>

      {label === "Community" && !isAdmin && (
        <button
          className="bottom-nav-create"
          onClick={() => setShowPost(true)}
          aria-label={t("createPost")}
          title={t("createPost")}
        >
          <Plus size={23} />
        </button>
      )}
    </React.Fragment>
  ))}
</footer>
</main>

{/* Edit Post Modal */}
{editingPost && (
  <Modal
    title={tx("Edit your post", "अपनी पोस्ट एडिट करें", "તમારી પોસ્ટ એડિટ કરો")}
    onClose={() => setEditingPost(null)}
  >
    <form onSubmit={saveEditedPost} className="modal-form">
      <label>
        {tx("Edit your text", "अपना टेक्स्ट एडिट करें", "તમારું લખાણ એડિટ કરો")}

        <textarea
          rows="4"
          value={editPostText}
          onChange={event => setEditPostText(event.target.value)}
          placeholder={tx(
            "Write something...",
            "कुछ लिखें...",
            "કંઈક લખો..."
          )}
        />
      </label>

      <label className="upload-label">
        <span>
          <Plus size={17} />
          {tx("Change photo", "फोटो बदलें", "ફોટો બદલો")}
        </span>

        <input
          type="file"
          accept="image/*"
          onChange={handleEditPostImage}
        />
      </label>

      {editPostImage && (
        <div className="upload-preview">
          <img src={editPostImage} alt="Post preview" />

          <button
            type="button"
            className="icon-button"
            onClick={() => setEditPostImage("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <button className="primary-button" type="submit">
        <Check size={17} />
        {tx("Save Changes", "बदलाव सेव करें", "ફેરફારો સેવ કરો")}
      </button>
    </form>
  </Modal>
)}

{/* Create Post Modal */}
{showPost && (
  <Modal
    title={tx("Create a post", "पोस्ट बनाएं", "પોસ્ટ બનાવો")}
    onClose={() => {
      setShowPost(false);
      setPostImage("");
    }}
  >
    <form onSubmit={publishPost} className="modal-form">
      <label>
        {tx(
          "What's on your mind?",
          "आपके मन में क्या है?",
          "તમારા મનમાં શું છે?"
        )}

        <textarea
          rows="4"
          value={postText}
          onChange={e => setPostText(e.target.value)}
          placeholder={tx(
            "Share a moment, idea, update or opportunity...",
            "अपना अनुभव, विचार, अपडेट या अवसर साझा करें...",
            "તમારો અનુભવ, વિચાર, અપડેટ અથવા તક શેર કરો..."
          )}
        />
      </label>

      <label className="upload-label">
        <span>
          <Plus size={17} />
          {tx("Add photos", "फोटो जोड़ें", "ફોટો ઉમેરો")}
        </span>

        <input
          type="file"
          accept="image/*"
          onChange={handlePostImage}
        />
      </label>

      {postImage && (
        <div className="upload-preview">
          <img src={postImage} alt="Post preview" />

          <button
            type="button"
            className="icon-button"
            onClick={() => setPostImage("")}
            aria-label="Remove image"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <p className="form-hint">
        {tx(
          "One image up to 3 MB. You can publish text-only posts too.",
          "अधिकतम 3 MB की एक इमेज। आप बिना फोटो के भी पोस्ट कर सकते हैं।",
          "વધુમાં વધુ 3 MB ની એક ઇમેજ. તમે ફોટા વગર પણ પોસ્ટ કરી શકો છો."
        )}
      </p>

      <button className="primary-button" type="submit">
        <Send size={17} />
        {tx("Publish post", "पोस्ट प्रकाशित करें", "પોસ્ટ પ્રકાશિત કરો")}
      </button>
    </form>
  </Modal>
)}

{/* Create Service Modal */}
{showService && (
  <Modal
    title={tx(
      "Create a service listing",
      "नई सर्विस लिस्टिंग बनाएं",
      "નવી સર્વિસ લિસ્ટિંગ બનાવો"
    )}
    onClose={() => setShowService(false)}
  >
    <form onSubmit={publishService} className="modal-form">
      <label>
        {tx("Service name", "सर्विस का नाम", "સર્વિસનું નામ")}

        <input
          value={serviceForm.title}
          onChange={e =>
            setServiceForm({ ...serviceForm, title: e.target.value })
          }
          placeholder={tx(
            "e.g. Home electrical repair",
            "जैसे: घर की इलेक्ट्रिकल रिपेयर",
            "દા.ત. ઘરની ઇલેક્ટ્રિકલ રિપેર"
          )}
          required
        />
      </label>

      <div className="form-row">
        <label>
          {tx("Category", "कैटेगरी", "કેટેગરી")}

          <select
            value={serviceForm.category}
            onChange={e =>
              setServiceForm({ ...serviceForm, category: e.target.value })
            }
          >
            <option value="Home services">
              {tx("Home services", "होम सर्विस", "હોમ સર્વિસ")}
            </option>

            <option value="Digital services">
              {tx("Digital services", "डिजिटल सर्विस", "ડિજિટલ સર્વિસ")}
            </option>

            <option value="Creative services">
              {tx("Creative services", "क्रिएटिव सर्विस", "ક્રિએટિવ સર્વિસ")}
            </option>

            <option value="Professional services">
              {tx("Professional services", "प्रोफेशनल सर्विस", "પ્રોફેશનલ સર્વિસ")}
            </option>
          </select>
        </label>

        <label>
          {tx("Starting price", "शुरुआती कीमत", "શરૂઆતની કિંમત")} (₹)

          <input
            type="number"
            min="1"
            value={serviceForm.price}
            onChange={e =>
              setServiceForm({ ...serviceForm, price: e.target.value })
            }
            required
          />
        </label>
      </div>

      <label>
        {tx("City", "शहर", "શહેર")}

        <input
          value={serviceForm.city}
          onChange={e =>
            setServiceForm({ ...serviceForm, city: e.target.value })
          }
          placeholder={tx(
            "Your city",
            "आपका शहर",
            "તમારું શહેર"
          )}
          required
        />
      </label>

      <label>
        {tx("Description", "विवरण", "વર્ણન")}

        <textarea
          rows="3"
          value={serviceForm.description}
          onChange={e =>
            setServiceForm({ ...serviceForm, description: e.target.value })
          }
          placeholder={tx(
            "Describe what is included...",
            "सर्विस में क्या शामिल है, बताएं...",
            "સર્વિસમાં શું સામેલ છે તે જણાવો..."
          )}
        />
      </label>

      <button className="primary-button" type="submit">
        <Plus size={17} />
        {tx("Publish service", "सर्विस प्रकाशित करें", "સર્વિસ પ્રકાશિત કરો")}
      </button>
    </form>
  </Modal>
)}

{/* Booking Request Modal */}
{bookingService && (
  <Modal
    title={tx(
      "Request this service",
      "इस सर्विस के लिए अनुरोध करें",
      "આ સર્વિસ માટે વિનંતી કરો"
    )}
    onClose={() => setBookingService(null)}
  >
    <div className="booking-confirm">
      <span className="service-icon">
        <Wrench size={22} />
      </span>

      <h3>{bookingService.title}</h3>

      <p>
        {tx("Provider:", "सर्विस प्रोवाइडर:", "સર્વિસ પ્રોવાઇડર:")}{" "}
        {bookingService.provider} · {bookingService.city}
      </p>

      <strong>
        {money(bookingService.price)} / {bookingService.unit || "service"}
      </strong>
    </div>

    <form onSubmit={confirmBooking} className="modal-form">
      <p className="form-hint">
        {tx(
          "Your request will be sent to the provider. Payment is not collected in this demo.",
          "आपका अनुरोध सर्विस प्रोवाइडर को भेजा जाएगा। इस डेमो में भुगतान नहीं लिया जाएगा।",
          "તમારી વિનંતી સર્વિસ પ્રોવાઇડરને મોકલવામાં આવશે. આ ડેમોમાં ચુકવણી લેવામાં આવતી નથી."
        )}
      </p>

      <button className="primary-button" type="submit">
        <Check size={17} />
        {tx(
          "Confirm booking request",
          "बुकिंग अनुरोध कन्फर्म करें",
          "બુકિંગ વિનંતી કન્ફર્મ કરો"
        )}
      </button>
    </form>
  </Modal>
)}

{toast && (
  <div className="toast">
    <CheckCircle2 size={18} />
    {toast}
  </div>
)}
</div>

  );
}

function roleLabel(role) { return role === "admin" ? "Administrator" : role === "services" ? "Worker" : "Community user"; }


function AuthScreen({ mode, setMode, form, setForm, error, onSubmit }) {
  const { language } = useLanguage();

  const text = {
    en: {
      tagline: "YOUR COMMUNITY, YOUR OPPORTUNITIES",
      headline: "Good work starts with a good connection.",
      intro: "Meet your community, discover trusted services and turn local opportunities into meaningful progress.",
      community: "Community",
      services: "Services",
      trusted: "Trusted access",
      footer: "Built around people and possibilities.",
      welcome: "WELCOME BACK",
      join: "JOIN THE COMMUNITY",
      signIn: "Sign in to ApanaSphere",
      create: "Create your account",
      continue: "Continue to your workspace.",
      choose: "Choose how you want to use ApanaSphere. You can update your profile later.",
      name: "Full name",
      enterName: "Enter your name",
      city: "City",
      cityHint: "e.g. Surat",
      module: "Choose your module",
      user: "User – community and bookings",
      work: "Work – offer your services",
      email: "Email address",
      password: "Password",
      emailHint: "you@example.com",
      passwordHint: "At least 6 characters",
      newUser: "New to ApanaSphere?",
      existing: "Already have an account?",
      createAccount: "Create an account",
      admin: "Admin demo access",
      legal: "By continuing, you agree to use ApanaSphere respectfully and responsibly."
    },
    hi: {
      tagline: "आपका समुदाय, आपके अवसर",
      headline: "अच्छे काम की शुरुआत अच्छे संपर्क से होती है।",
      intro: "अपने समुदाय से जुड़ें, भरोसेमंद सेवाएँ खोजें और स्थानीय अवसरों को प्रगति में बदलें।",
      community: "समुदाय",
      services: "सेवाएँ",
      trusted: "सुरक्षित पहुँच",
      footer: "लोगों और अवसरों के लिए बनाया गया।",
      welcome: "वापसी पर स्वागत है",
      join: "समुदाय से जुड़ें",
      signIn: "ApanaSphere में लॉगिन करें",
      create: "अपना अकाउंट बनाएँ",
      continue: "अपने वर्कस्पेस में आगे बढ़ें।",
      choose: "ApanaSphere का उपयोग कैसे करना चाहते हैं, चुनें। आप बाद में प्रोफ़ाइल अपडेट कर सकते हैं।",
      name: "पूरा नाम",
      enterName: "अपना नाम लिखें",
      city: "शहर",
      cityHint: "जैसे सूरत",
      module: "अपना मॉड्यूल चुनें",
      user: "यूज़र – समुदाय और बुकिंग",
      work: "वर्क – अपनी सेवाएँ दें",
      email: "ईमेल पता",
      password: "पासवर्ड",
      emailHint: "you@example.com",
      passwordHint: "कम से कम 6 अक्षर",
      newUser: "ApanaSphere पर नए हैं?",
      existing: "पहले से अकाउंट है?",
      createAccount: "अकाउंट बनाएँ",
      admin: "एडमिन डेमो एक्सेस",
      legal: "आगे बढ़कर आप ApanaSphere का सम्मानपूर्वक और जिम्मेदारी से उपयोग करने के लिए सहमत हैं।"
    },
    gu: {
      tagline: "તમારો સમુદાય, તમારી તકો",
      headline: "સારા કામની શરૂઆત સારા સંપર્કથી થાય છે.",
      intro: "તમારા સમુદાય સાથે જોડાઓ, વિશ્વસનીય સેવાઓ શોધો અને સ્થાનિક તકોને પ્રગતિમાં ફેરવો.",
      community: "સમુદાય",
      services: "સેવાઓ",
      trusted: "વિશ્વસનીય ઍક્સેસ",
      footer: "લોકો અને તકો માટે બનાવેલું.",
      welcome: "ફરી સ્વાગત છે",
      join: "સમુદાયમાં જોડાઓ",
      signIn: "ApanaSphere માં સાઇન ઇન કરો",
      create: "તમારું એકાઉન્ટ બનાવો",
      continue: "તમારા વર્કસ્પેસમાં આગળ વધો.",
      choose: "ApanaSphere નો ઉપયોગ કેવી રીતે કરવો તે પસંદ કરો. તમે પછીથી પ્રોફાઇલ અપડેટ કરી શકો છો.",
      name: "પૂરું નામ",
      enterName: "તમારું નામ લખો",
      city: "શહેર",
      cityHint: "જેમ કે સુરત",
      module: "તમારો મોડ્યુલ પસંદ કરો",
      user: "યુઝર – સમુદાય અને બુકિંગ",
      work: "વર્ક – તમારી સેવાઓ આપો",
      email: "ઈમેલ સરનામું",
      password: "પાસવર્ડ",
      emailHint: "you@example.com",
      passwordHint: "ઓછામાં ઓછા 6 અક્ષરો",
      newUser: "ApanaSphere પર નવા છો?",
      existing: "પહેલેથી એકાઉન્ટ છે?",
      createAccount: "એકાઉન્ટ બનાવો",
      admin: "એડમિન ડેમો ઍક્સેસ",
      legal: "આગળ વધીને તમે ApanaSphere નો આદરપૂર્વક અને જવાબદારીથી ઉપયોગ કરવા સંમત થાઓ છો."
    }
  };

  const tx = text[language] || text.en;

  return (
    <div className="auth-page">
      <section className="auth-story">
        <div className="auth-brand">
          <img className="auth-logo" src="/apanasphere-logo.jpg" alt="ApanaSphere" />
        </div>

        <div className="auth-story-copy">
          <span className="eyebrow light-eyebrow">{tx.tagline}</span>
          <h1>{tx.headline}</h1>
          <p>{tx.intro}</p>
          <div className="auth-feature-row">
            <span><Users size={17}/> {tx.community}</span>
            <span><BriefcaseBusiness size={17}/> {tx.services}</span>
            <span><ShieldCheck size={17}/> {tx.trusted}</span>
          </div>
        </div>

        <div className="auth-story-foot">
          <span>{tx.footer}</span>
          <span>© ApanaSphere 2026</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <img className="auth-logo" src="/apanasphere-logo.jpg" alt="ApanaSphere" />
          </div>

          <span className="eyebrow">
            {mode === "login" ? tx.welcome : tx.join}
          </span>

          <h2>{mode === "login" ? tx.signIn : tx.create}</h2>

          <p className="auth-subtitle">
            {mode === "login" ? tx.continue : tx.choose}
          </p>

          <form onSubmit={onSubmit} className="auth-form">
            {mode === "register" && (
              <>
                <label>
                  {tx.name}
                  <input
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder={tx.enterName}
                    required
                  />
                </label>

                <label>
                  {tx.city}
                  <input
                    value={form.city}
                    onChange={e => setForm({ ...form, city: e.target.value })}
                    placeholder={tx.cityHint}
                  />
                </label>

                <label>
                  {tx.module}
                  <select
                    value={form.role}
                    onChange={e => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="user">{tx.user}</option>
                    <option value="services">{tx.work}</option>
                  </select>
                </label>
              </>
            )}

            <label>
              {tx.email}
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder={tx.emailHint}
                required
              />
            </label>

            <label>
              {tx.password}
              <input
                type="password"
                minLength="6"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder={tx.passwordHint}
                required
              />
            </label>

            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="primary-button auth-submit" type="submit">
              {mode === "login" ? tx.signIn : tx.createAccount}
              <ArrowRight size={17}/>
            </button>
          </form>

          <p className="auth-switch">
            {mode === "login" ? tx.newUser : tx.existing}
            {" "}
            <button onClick={() => setMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? tx.createAccount : tx.signIn}
            </button>
          </p>

          <div className="demo-access">
            <ShieldCheck size={16}/>
            <div>
              <strong>{tx.admin}</strong>
              <span>admin@mic.local · Admin@123</span>
            </div>
          </div>

          <p className="auth-legal">{tx.legal}</p>
        </div>
      </section>
    </div>
  );
}



  function Overview({ user, users, provider, admin, posts, services, bookings, onNavigate, onPost, onList, onBook }) {
    const { t } = useLanguage();
    const mine = bookings.filter(item => item.customerEmail === user.email || item.provider === user.name);

    return (
      <div className="page-stack">
        <section className="welcome-hero">
          <div className="hero-copy">
            <span className="eyebrow light-eyebrow">
              {admin ? t("platformControl") : provider ? t("workModule") : t("communityOpportunities")}
            </span>

            <h2>
              {admin
                ? t("adminHeroTitle")
                : <>{t("welcomeUser")} {user.name.split(" ")[0]}.</>}
            </h2>

            <p>
              {admin ? t("adminHeroText") : provider ? t("providerHeroText") : t("userHeroText")}
            </p>

            <button
              className="hero-button"
              onClick={() => onNavigate(admin ? "User management" : provider ? "My work listings" : "Community")}
            >
              {admin ? t("managePlatform") : provider ? t("manageServices") : t("exploreCommunity")}
              <ArrowRight size={16}/>
            </button>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-orbit orbit-one"/>
            <div className="hero-orbit orbit-two"/>
            <div className="hero-symbol-large">M</div>
            <div className="hero-float float-top">
              <Users size={17}/>
              <span>{t("community")}</span>
            </div>
            <div className="hero-float float-bottom">
              <BriefcaseBusiness size={17}/>
              <span>{t("discoverWorkServices")}</span>
            </div>
          </div>
        </section>

        <div className="section-heading">
          <div>
            <span className="eyebrow">{t("atAGlance")}</span>
            <h2>{t("yourOverview")}</h2>
            <p>{t("overviewDescription")}</p>
          </div>
        </div>

        <div className="metric-grid">
          <Metric
            icon={Users}
            label={admin ? t("registeredMembers") : t("communityPosts")}
            value={admin ? users.length : posts.length}
            note={admin ? t("allModules") : t("sharedByMembers")}
          />

          <Metric
            icon={BriefcaseBusiness}
            label={t("activeServices")}
            value={services.filter(item => item.status === "active").length}
            note={t("availableToDiscover")}
          />

          <Metric
            icon={FileText}
            label={t("bookingRequests")}
            value={admin ? bookings.length : mine.length}
            note={t("trackRequests")}
          />

          <Metric
            icon={Activity}
            label={t("yourModule")}
            value={admin ? t("admin") : provider ? t("work") : t("user")}
            note={t("currentModule")}
          />
        </div>

        <div className="section-heading section-heading-spaced">
          <div>
            <span className="eyebrow">{t("getStarted")}</span>
            <h2>{t("quickActions")}</h2>
            <p>{t("quickActionsText")}</p>
          </div>
        </div>

        <div className="action-grid">
          {!admin && !provider && (
            <ActionCard
              icon={Users}
              title={t("visitCommunity")}
              text={t("visitCommunityText")}
              onClick={() => onNavigate("Community")}
            />
          )}

          <ActionCard
            icon={Compass}
            title={t("discoverWorkServices")}
            text={t("discoverWorkText")}
            onClick={() => onNavigate("Discover work & services")}
          />

          {provider && (
            <ActionCard
              icon={Plus}
              title={t("publishService")}
              text={t("publishServiceText")}
              onClick={onList}
            />
          )}

          {!provider && !admin && (
            <ActionCard
              icon={FileText}
              title={t("myBookings")}
              text={t("myBookingsText")}
              onClick={() => onNavigate("My bookings")}
            />
          )}

          {admin && (
            <ActionCard
              icon={ShieldCheck}
              title={t("userManagement")}
              text={t("userManagementText")}
              onClick={() => onNavigate("User management")}
            />
          )}

          {admin && (
            <ActionCard
              icon={BriefcaseBusiness}
              title={t("workModeration")}
              text={t("workModerationText")}
              onClick={() => onNavigate("Work moderation")}
            />
          )}

          {provider && (
            <ActionCard
              icon={FileText}
              title={t("bookingRequestsTitle")}
              text={t("bookingRequestsText")}
              onClick={() => onNavigate("My bookings")}
            />
          )}
        </div>

        <div className="section-heading section-heading-spaced">
          <div>
            <span className="eyebrow">{t("communityPicks")}</span>
            <h2>{t("exploreHappening")}</h2>
            <p>{t("localUpdates")}</p>
          </div>

          <button
            className="text-button"
            onClick={() => onNavigate("Discover work & services")}
          >
            {t("exploreAll")} <ArrowRight size={15}/>
          </button>
        </div>

        <div className="preview-grid">
          {services.filter(item => item.status === "active").slice(0, 3).map(service => (
            <article className="preview-card" key={service.id}>
              <div className="preview-image">
                {service.image
                  ? <img src={service.image} alt=""/>
                  : <div className="image-placeholder"><BriefcaseBusiness/></div>}
                <span>{service.category}</span>
              </div>

              <div className="preview-copy">
                <h3>{service.title}</h3>
                <p><MapPin size={13}/>{service.city} · {service.provider}</p>
                <strong>{money(service.price)} <small>{t("starting")}</small></strong>
                <button className="subtle-button" onClick={() => onBook(service)}>
                  {t("requestService")} <ArrowRight size={14}/>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }


function Metric({ icon: Icon, label, value, note }) {
  return <article className="metric-card"><div className="metric-icon"><Icon size={19}/></div><span>{label}</span><strong>{value}</strong><small>{note}</small></article>;
}
function ActionCard({ icon: Icon, title, text, onClick }) {
  return <button className="action-card" onClick={onClick}><span className="action-icon"><Icon size={20}/></span><span className="action-copy"><strong>{title}</strong><small>{text}</small></span><ArrowRight size={17} className="action-arrow"/></button>;
}

function Community({
  users = [],
  onOpenProfile = () => {},
  posts,
  onLike,
  onPost,
  user,
  openComments,
  setOpenComments,
  commentDrafts,
  setCommentDrafts,
  onComment,
  currentUserId,
  highlightedPostId,
  onEditPost,
  onTogglePostSetting,
  onArchivePost,
  onRestorePost
}) {
  const { language, t } = useLanguage();
  const [openPostMenu, setOpenPostMenu] = useState(null);

  // Match each feed post to its registered User or Worker profile.
  const findPostAuthor = (post) => users.find(member =>
    (post.authorId && String(member.id) === String(post.authorId)) ||
    (post.authorEmail && String(member.email || "").toLowerCase() === String(post.authorEmail).toLowerCase()) ||
    String(member.name || "").trim().toLowerCase() === String(post.author || "").trim().toLowerCase()
  );

  const renderMemberAvatar = (member, fallbackName, className = "avatar") => (
    <div className={`${className} community-member-avatar`}>
      {member?.photo ? (
        <img src={member.photo} alt={`${member.name || fallbackName || "Member"} profile`} />
      ) : (
        initials(member?.name || fallbackName || "ApanaSphere Member")
      )}
    </div>
  );

  const translations = {
    en: {
      intro: "Moments, ideas and opportunities from your community.",
      happening: "What's happening",
      photo: "Photo",
      more: "More options",
      edit: "Edit Post",
      showLikes: "Show Like Count",
      hideLikes: "Hide Like Count",
      turnOnComments: "Turn On Comments",
      turnOffComments: "Turn Off Comments",
      archive: "Archive Post",
      likesHidden: "Likes hidden",
      likes: "likes",
      comments: "comments",
      like: "Like",
      comment: "Comment",
      commentsOff: "Comments off",
      share: "Share",
      commentPlaceholder: "Write a comment...",
      copied: "Post link copied successfully!",
      shareError: "Unable to share this post. Please try again.",
      community: "ApanaSphere community",
      guidelines: "COMMUNITY GUIDELINES",
      helpful: "Make this a helpful space.",
      guidelineText: "Share useful updates, respect other members and keep service information clear.",
      respectful: "Be respectful",
      authentic: "Share authentic work",
      protect: "Protect personal details",
      connections: "Small connections create big opportunities.",
      discover: "Discover people and services from your local community."
    },
    hi: {
      intro: "आपके समुदाय के पल, विचार और अवसर।",
      happening: "क्या चल रहा है",
      photo: "फोटो",
      more: "अन्य विकल्प",
      edit: "पोस्ट एडिट करें",
      showLikes: "लाइक की संख्या दिखाएँ",
      hideLikes: "लाइक की संख्या छिपाएँ",
      turnOnComments: "कमेंट चालू करें",
      turnOffComments: "कमेंट बंद करें",
      archive: "पोस्ट आर्काइव करें",
      likesHidden: "लाइक छिपाए गए",
      likes: "लाइक",
      comments: "कमेंट",
      like: "लाइक",
      comment: "कमेंट",
      commentsOff: "कमेंट बंद हैं",
      share: "शेयर",
      commentPlaceholder: "कमेंट लिखें...",
      copied: "पोस्ट का लिंक सफलतापूर्वक कॉपी हो गया!",
      shareError: "पोस्ट शेयर नहीं हो सकी। कृपया फिर से कोशिश करें।",
      community: "ApanaSphere समुदाय",
      guidelines: "समुदाय के नियम",
      helpful: "इस जगह को उपयोगी बनाएँ।",
      guidelineText: "उपयोगी अपडेट शेयर करें, दूसरे सदस्यों का सम्मान करें और सेवाओं की जानकारी स्पष्ट रखें।",
      respectful: "सम्मानपूर्वक व्यवहार करें",
      authentic: "असली काम शेयर करें",
      protect: "निजी जानकारी सुरक्षित रखें",
      connections: "छोटे संपर्क बड़े अवसर बनाते हैं।",
      discover: "अपने स्थानीय समुदाय के लोगों और सेवाओं को खोजें।"
    },
    gu: {
      intro: "તમારા સમુદાયની ક્ષણો, વિચારો અને તકો.",
      happening: "શું ચાલી રહ્યું છે",
      photo: "ફોટો",
      more: "વધુ વિકલ્પો",
      edit: "પોસ્ટ એડિટ કરો",
      showLikes: "લાઇકની સંખ્યા બતાવો",
      hideLikes: "લાઇકની સંખ્યા છુપાવો",
      turnOnComments: "કમેન્ટ ચાલુ કરો",
      turnOffComments: "કમેન્ટ બંધ કરો",
      archive: "પોસ્ટ આર્કાઇવ કરો",
      likesHidden: "લાઇક છુપાવ્યા છે",
      likes: "લાઇક",
      comments: "કમેન્ટ",
      like: "લાઇક",
      comment: "કમેન્ટ",
      commentsOff: "કમેન્ટ બંધ છે",
      share: "શેર",
      commentPlaceholder: "કમેન્ટ લખો...",
      copied: "પોસ્ટની લિંક સફળતાપૂર્વક કોપી થઈ!",
      shareError: "પોસ્ટ શેર થઈ શકી નથી. ફરી પ્રયાસ કરો.",
      community: "ApanaSphere સમુદાય",
      guidelines: "સમુદાયના નિયમો",
      helpful: "આ જગ્યાને ઉપયોગી બનાવો.",
      guidelineText: "ઉપયોગી અપડેટ શેર કરો, બીજા સભ્યોનો આદર કરો અને સેવાઓની માહિતી સ્પષ્ટ રાખો.",
      respectful: "આદરપૂર્વક વર્તો",
      authentic: "અસલ કામ શેર કરો",
      protect: "ખાનગી માહિતી સુરક્ષિત રાખો",
      connections: "નાના સંપર્કો મોટી તકો બનાવે છે.",
      discover: "તમારા સ્થાનિક સમુદાયના લોકો અને સેવાઓ શોધો."
    }
  };

  const tx = translations[language] || translations.en;

  useEffect(() => {
    if (!highlightedPostId) return;

    const timer = window.setTimeout(() => {
      const postElement = document.getElementById(
        `post-${highlightedPostId}`
      );

      if (postElement) {
        postElement.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }
    }, 200);

    return () => window.clearTimeout(timer);
  }, [highlightedPostId, posts]);

  const handleSharePost = async (post) => {
    const postText = post.text || "Check out this post on ApanaSphere!";

    const shareUrl = `${window.location.origin}${window.location.pathname}#post-${post.id}`;

    const shareData = {
      title: "ApanaSphere Community",
      text: `${post.author} shared a post on ApanaSphere:\n\n${postText}`,
      url: shareUrl
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(
          `${shareData.text}\n\n${shareUrl}`
        );

        alert(tx.copied);
      } else {
        window.prompt("Copy this post link:", shareUrl);
      }
    } catch (error) {
      if (error.name === "AbortError") return;

      try {
        await navigator.clipboard.writeText(
          `${shareData.text}\n\n${shareUrl}`
        );
        alert(tx.copied);
      } catch {
        alert(tx.shareError);
      }
    }
  };

  return (
    <div className="community-layout">
      <div className="community-main">

        <div className="community-intro">
          <div>
            <span className="eyebrow">APANASPHERE COMMUNITY</span>
            <h2>{t("shareWorld")}</h2>
            <p>{tx.intro}</p>
          </div>

          <button className="primary-button" onClick={onPost}>
            <Plus size={17}/>
            {t("createPost")}
          </button>
        </div>

        <div className="composer-card">
          {renderMemberAvatar(user, user.name)}

          <button onClick={onPost}>
            {tx.happening}, {user.name.split(" ")[0]}?
          </button>

          <button className="composer-photo" onClick={onPost}>
            <Plus size={16}/> {tx.photo}
          </button>
        </div>

        {posts.filter(post => !post.archived).map(post => (
          <article
            className="post-card"
            id={`post-${post.id}`}
            key={post.id}
            style={
              String(post.id) === String(highlightedPostId)
                ? {
                    outline: "3px solid #159477",
                    boxShadow: "0 0 0 5px rgba(21,148,119,0.12)",
                    scrollMarginTop: "100px"
                  }
                : {}
            }
          >
            <div className="post-author">
              <button
                type="button"
                className="community-author-profile-link"
                onClick={() => {
                  const member = findPostAuthor(post);
                  if (member?.id) onOpenProfile(member.id);
                }}
                aria-label={`Open ${post.author}'s profile`}
              >
                {renderMemberAvatar(findPostAuthor(post), post.author)}
                <span className="community-author-copy">
                  <strong>{post.author}</strong>
                  <small>{post.role} · {post.city || tx.community}</small>
                </span>
              </button>

              {(post.authorId
                ? String(post.authorId) === String(currentUserId)
                : post.author === user.name
              ) && (
                <div className="post-menu-wrapper">
                  <button
                    type="button"
                    className="icon-button post-more"
                    aria-label={tx.more}
                    onClick={() =>
                      setOpenPostMenu(
                        openPostMenu === post.id ? null : post.id
                      )
                    }
                  >
                    <span>···</span>
                  </button>

                  {openPostMenu === post.id && (
                    <div className="post-dropdown">
                      <button onClick={() => onEditPost(post)}>
                        ✏️ {tx.edit}
                      </button>

                      <button onClick={() =>
                        onTogglePostSetting(post.id, "hideLikes")
                      }>
                        ❤️ {post.hideLikes ? tx.showLikes : tx.hideLikes}
                      </button>

                      <button onClick={() =>
                        onTogglePostSetting(post.id, "commentsDisabled")
                      }>
                        💬 {post.commentsDisabled
                          ? tx.turnOnComments
                          : tx.turnOffComments}
                      </button>

                      <button onClick={() => onArchivePost(post.id)}>
                        📦 {tx.archive}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {post.text && <p>{post.text}</p>}

            {post.image && (
              <img
                className="post-photo"
                src={post.image}
                alt="Community post"
              />
            )}

            <div className="post-meta">
              <span>
                {post.hideLikes
                  ? tx.likesHidden
                  : `${post.likes || 0} ${tx.likes}`}
              </span>

              <span>
                {(post.comments || []).length} {tx.comments}
              </span>
            </div>

            <div className="post-actions">
              <button
                onClick={() => onLike(post.id)}
                className={post.liked ? "liked" : ""}
              >
                <Heart
                  size={18}
                  fill={post.liked ? "currentColor" : "none"}
                />
                {tx.like}
              </button>

              <button
                type="button"
                disabled={post.commentsDisabled}
                onClick={() =>
                  setOpenComments(prev => ({
                    ...prev,
                    [post.id]: !prev[post.id]
                  }))
                }
              >
                <MessageCircle size={18}/>
                {post.commentsDisabled ? tx.commentsOff : tx.comment}
              </button>

              <button
                type="button"
                onClick={() => handleSharePost(post)}
                title={tx.share}
              >
                <Send size={17}/>
                {tx.share}
              </button>

              <BookmarkButton
                post={{
                  id: post.id,
                  author: post.author,
                  description: post.text || "",
                  image: post.image || "",
                  date: post.createdAt || Date.now(),
                  likes: post.likes || 0,
                  comments: (post.comments || []).length
                }}
                currentUserId={currentUserId}
              />
            </div>

            {openComments[post.id] && !post.commentsDisabled && (
              <div className="comments-panel">
                {(post.comments || []).map(comment => (
                  <div className="comment-item" key={comment.id}>
                    <strong>{comment.author}</strong>
                    <span>{comment.text}</span>
                  </div>
                ))}

                <form
                  onSubmit={event => onComment(post.id, event)}
                  className="comment-form"
                >
                  <input
                    value={commentDrafts[post.id] || ""}
                    onChange={event =>
                      setCommentDrafts(prev => ({
                        ...prev,
                        [post.id]: event.target.value
                      }))
                    }
                    placeholder={tx.commentPlaceholder}
                  />

                  <button type="submit" aria-label="Send comment">
                    <Send size={17}/>
                  </button>
                </form>
              </div>
            )}
          </article>
        ))}
      </div>

      <aside className="community-aside">
        <div className="aside-card">
          <span className="eyebrow">{tx.guidelines}</span>
          <h3>{tx.helpful}</h3>
          <p>{tx.guidelineText}</p>

          <div className="guideline-row">
            <CheckCircle2 size={16}/> {tx.respectful}
          </div>

          <div className="guideline-row">
            <CheckCircle2 size={16}/> {tx.authentic}
          </div>

          <div className="guideline-row">
            <CheckCircle2 size={16}/> {tx.protect}
          </div>
        </div>

        <div className="aside-card soft-aside">
          <Sparkles size={19}/>
          <h3>{tx.connections}</h3>
          <p>{tx.discover}</p>
        </div>
      </aside>
    </div>
  );
}



function ServicesPage({
  services,
  category,
  setCategory,
  search,
  setSearch,
  locationFilter,
  setLocationFilter,
  maxPrice,
  setMaxPrice,
  sortBy,
  setSortBy,
  onBook,
  provider,
  onList,
  users = [],
  onOpenProfile = () => {}
}) {
  const { language } = useLanguage();

  const translations = {
    en: {
      eyebrow: "APANASPHERE WORK",
      heading: "Find the right people for the right work.",
      intro: "Explore local professionals and services shared by the community.",
      add: "Add your service",
      search: "Search service, provider or city",
      all: "All categories",
      home: "Home services",
      digital: "Digital services",
      creative: "Creative services",
      professional: "Professional services",
      found: "services found",
      noResults: "No matching services",
      tryAgain: "Try another keyword or category.",
      available: "Available",
      description: "Professional service available in your area.",
      new: "New",
      service: "service",
      request: "Request",
      per: "per",
      location: "Location",
      provider: "Provider",
      rating: "Rating"
    },
    hi: {
      eyebrow: "APANASPHERE कार्य",
      heading: "हर काम के लिए सही लोगों को खोजें।",
      intro: "समुदाय द्वारा साझा किए गए स्थानीय पेशेवरों और सेवाओं को खोजें।",
      add: "अपनी सेवा जोड़ें",
      search: "सेवा, प्रदाता या शहर खोजें",
      all: "सभी श्रेणियाँ",
      home: "होम सेवाएँ",
      digital: "डिजिटल सेवाएँ",
      creative: "क्रिएटिव सेवाएँ",
      professional: "प्रोफेशनल सेवाएँ",
      found: "सेवाएँ मिलीं",
      noResults: "कोई मिलती-जुलती सेवा नहीं मिली",
      tryAgain: "दूसरा कीवर्ड या श्रेणी चुनें।",
      available: "उपलब्ध",
      description: "आपके क्षेत्र में पेशेवर सेवा उपलब्ध है।",
      new: "नया",
      service: "सेवा",
      request: "अनुरोध करें",
      per: "प्रति",
      location: "स्थान",
      provider: "सेवा प्रदाता",
      rating: "रेटिंग"
    },
    gu: {
      eyebrow: "APANASPHERE કાર્ય",
      heading: "દરેક કામ માટે યોગ્ય લોકો શોધો.",
      intro: "સમુદાય દ્વારા શેર કરાયેલા સ્થાનિક પ્રોફેશનલ્સ અને સેવાઓ શોધો.",
      add: "તમારી સેવા ઉમેરો",
      search: "સેવા, પ્રોવાઇડર અથવા શહેર શોધો",
      all: "તમામ કેટેગરી",
      home: "હોમ સેવાઓ",
      digital: "ડિજિટલ સેવાઓ",
      creative: "ક્રિએટિવ સેવાઓ",
      professional: "પ્રોફેશનલ સેવાઓ",
      found: "સેવાઓ મળી",
      noResults: "મેળ ખાતી કોઈ સેવા મળી નથી",
      tryAgain: "બીજો કીવર્ડ અથવા કેટેગરી પસંદ કરો.",
      available: "ઉપલબ્ધ",
      description: "તમારા વિસ્તારમાં પ્રોફેશનલ સેવા ઉપલબ્ધ છે.",
      new: "નવું",
      service: "સેવા",
      request: "વિનંતી કરો",
      per: "પ્રતિ",
      location: "સ્થળ",
      provider: "સેવા પ્રદાતા",
      rating: "રેટિંગ"
    }
  };

  const tx = translations[language] || translations.en;

  const categoryLabels = {
  "All categories": tx.all,
  ...Object.fromEntries(
    workCatalog.map(item => [item.category, item.category])
  )
};
  return (
    <div className="page-stack">
      <section className="service-banner">
        <span className="eyebrow light-eyebrow">
          {tx.eyebrow}
        </span>

        <h2>{tx.heading}</h2>
        <p>{tx.intro}</p>

        {provider && (
          <button className="hero-button" onClick={onList}>
            <Plus size={16}/>
            {tx.add}
          </button>
        )}
      </section>

     <div className="filter-bar work-filter-bar">

  <label className="filter-search">
    <Search size={17}/>
    <input
      value={search}
      onChange={e => setSearch(e.target.value)}
      placeholder={tx.search}
    />
  </label>

  <label className="filter-select">
    <MapPin size={16}/>
    <input
      type="text"
      placeholder="Search city"
      value={locationFilter}
      onChange={e => setLocationFilter(e.target.value)}
    />
  </label>

  <label className="filter-select">
    <span>₹</span>
    <select
      value={maxPrice}
      onChange={e => setMaxPrice(e.target.value)}
    >
      <option value="500">Up to ₹500</option>
      <option value="1000">Up to ₹1,000</option>
      <option value="2000">Up to ₹2,000</option>
      <option value="5000">Up to ₹5,000</option>
      <option value="10000">Up to ₹10,000</option>
      <option value="999999">Any Price</option>
    </select>
  </label>

  <label className="filter-select">
    <select
      value={sortBy}
      onChange={e => setSortBy(e.target.value)}
    >
      <option value="recommended">Recommended</option>
      <option value="low">Price: Low to High</option>
      <option value="high">Price: High to Low</option>
      <option value="newest">Newest First</option>
    </select>
  </label>

  <span className="result-count">
    {services.length} {tx.found}
  </span>

</div>
      
{services.length ? (
  <div className="work-layout">

    <aside className="work-category-sidebar">
      <h3>Categories</h3>

      <button
        className={category === "All categories" ? "active" : ""}
        onClick={() => setCategory("All categories")}
      >
        All Categories
      </button>

      {workCatalog.map(item => (
        <button
          key={item.category}
          className={category === item.category ? "active" : ""}
          onClick={() => setCategory(item.category)}
        >
          {item.category}
        </button>
      ))}
    </aside>

    <div className="service-grid">
      {services.map(item => (
        <ServiceCard
          key={item.id}
          item={item}
          onBook={onBook}
          users={users}
          onOpenProfile={onOpenProfile}
        />
      ))}
    </div>

  </div>
) : (
  <EmptyState
    icon={Search}
    title={tx.noResults}
    text={tx.tryAgain}
  />
)}

    </div>
  );
}


function ServiceCard({ item, onBook, users = [], onOpenProfile = () => {} }) {
  const { language } = useLanguage();

  const translations = {
    en: {
      available: "Available",
      description: "Professional service available in your area.",
      new: "New",
      service: "service",
      request: "Request",
      per: "per"
    },
    hi: {
      available: "उपलब्ध",
      description: "आपके क्षेत्र में पेशेवर सेवा उपलब्ध है।",
      new: "नया",
      service: "सेवा",
      request: "अनुरोध करें",
      per: "प्रति"
    },
    gu: {
      available: "ઉપલબ્ધ",
      description: "તમારા વિસ્તારમાં પ્રોફેશનલ સેવા ઉપલબ્ધ છે.",
      new: "નવું",
      service: "સેવા",
      request: "વિનંતી કરો",
      per: "પ્રતિ"
    }
  };

  const tx = translations[language] || translations.en;
  const providerUser = users.find(person =>
    (item.providerId && String(person.id) === String(item.providerId)) ||
    String(person.name || "").trim().toLowerCase() === String(item.provider || "").trim().toLowerCase()
  );

  return (
    <article className="service-card">
      <div className="service-photo">
        {item.image ? (
          <img src={item.image} alt={item.title}/>
        ) : (
          <div className="image-placeholder">
            <BriefcaseBusiness size={30}/>
          </div>
        )}

        <span className="availability-pill">
          <i/> {tx.available}
        </span>
      </div>

      <div className="service-card-body">
        <span className="eyebrow">{item.category}</span>

        <h3>{item.title}</h3>

        <p>
          {item.description || tx.description}
        </p>

        <div className="service-provider">
          <button
            type="button"
            className="service-provider-profile-link"
            disabled={!providerUser}
            onClick={() => providerUser && onOpenProfile(providerUser.id)}
            aria-label={`Open ${item.provider} profile`}
            style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0, padding: 0, border: 0, background: "transparent", color: "inherit", textAlign: "left", cursor: providerUser ? "pointer" : "default" }}
          >
            <span className="avatar avatar-tiny">
              {providerUser?.photo ? <img src={providerUser.photo} alt={`${item.provider} profile`} /> : initials(item.provider)}
            </span>
            <span>
              {item.provider}
              <small>
                <MapPin size={12}/>
                {item.city}
              </small>
            </span>
          </button>

          <span className="rating">
            <Star size={13} fill="currentColor"/>
            {item.rating || tx.new}
          </span>
        </div>

        <div className="service-card-footer">
          <strong>
            {money(item.price)}
            <small> / {item.unit || tx.service}</small>
          </strong>

          <button
            className="primary-button compact-button"
            onClick={() => onBook(item)}
          >
            {tx.request}
            <ArrowRight size={15}/>
          </button>
        </div>
      </div>
    </article>
  );
}


function MyListings({ services, onAdd, onRemove }) {
  const { language } = useLanguage();

  const translations = {
    en: {
      eyebrow: "SERVICES MODULE",
      heading: "My service listings",
      intro: "Manage the services you have shared with the community.",
      add: "Add service",
      active: "Active",
      remove: "Remove",
      empty: "No listings yet",
      emptyText: "Publish your first service to start receiving requests.",
      create: "Create listing"
    },
    hi: {
      eyebrow: "सेवा मॉड्यूल",
      heading: "मेरी सेवा लिस्टिंग",
      intro: "समुदाय के साथ साझा की गई अपनी सेवाओं को मैनेज करें।",
      add: "सेवा जोड़ें",
      active: "सक्रिय",
      remove: "हटाएँ",
      empty: "अभी कोई लिस्टिंग नहीं है",
      emptyText: "अनुरोध प्राप्त करने के लिए अपनी पहली सेवा प्रकाशित करें।",
      create: "लिस्टिंग बनाएँ"
    },
    gu: {
      eyebrow: "સેવા મોડ્યુલ",
      heading: "મારી સેવા લિસ્ટિંગ",
      intro: "સમુદાય સાથે શેર કરેલી તમારી સેવાઓ મેનેજ કરો.",
      add: "સેવા ઉમેરો",
      active: "સક્રિય",
      remove: "દૂર કરો",
      empty: "હજુ કોઈ લિસ્ટિંગ નથી",
      emptyText: "વિનંતીઓ મેળવવા માટે તમારી પ્રથમ સેવા પ્રકાશિત કરો.",
      create: "લિસ્ટિંગ બનાવો"
    }
  };

  const tx = translations[language] || translations.en;

  return (
    <div className="page-stack">

      <div className="section-heading">
        <div>
          <span className="eyebrow">{tx.eyebrow}</span>
          <h2>{tx.heading}</h2>
          <p>{tx.intro}</p>
        </div>

        <button className="primary-button" onClick={onAdd}>
          <Plus size={17}/> {tx.add}
        </button>
      </div>

      {services.length ? (
        <div className="listing-list">
          {services.map(item => (
            <div className="listing-row" key={item.id}>

              <div className="listing-icon">
                <BriefcaseBusiness/>
              </div>

              <div className="listing-copy">
                <strong>{item.title}</strong>
                <span>{item.category} · {item.city}</span>
              </div>

              <strong>{money(item.price)}</strong>

              <span className="status-pill">{tx.active}</span>

              <button
                className="danger-button"
                onClick={() => onRemove(item.id)}
              >
                {tx.remove}
              </button>

            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BriefcaseBusiness}
          title={tx.empty}
          text={tx.emptyText}
          action={
            <button className="primary-button" onClick={onAdd}>
              <Plus size={16}/> {tx.create}
            </button>
          }
        />
      )}

    </div>
  );
}


function Bookings({ bookings, admin, provider, onUpdate }) {
  const { language } = useLanguage();

  const translations = {
    en: {
      eyebrow: "SERVICE ACTIVITY",
      all: "All booking requests",
      customer: "Customer requests",
      mine: "My bookings",
      adminText: "Monitor requests across the marketplace.",
      providerText: "Review and update requests for your services.",
      userText: "Track the status of your service requests.",
      customerLabel: "Customer:",
      providerLabel: "Provider:",
      bookingId: "Booking ID:",
      bookingDate: "Booking date:",
      location: "Location:",
      total: "Total bookings",
      requestedCount: "Requested",
      acceptedCount: "Accepted",
      declinedCount: "Declined",
      requested: "Requested",
      accepted: "Accepted",
      declined: "Declined",
      accept: "Accept",
      decline: "Decline",
      empty: "No bookings yet",
      emptyText: "Your service requests will appear here when someone books a listing."
    },
    hi: {
      eyebrow: "सेवा गतिविधि",
      all: "सभी बुकिंग अनुरोध",
      customer: "ग्राहक अनुरोध",
      mine: "मेरी बुकिंग",
      adminText: "मार्केटप्लेस के सभी अनुरोधों पर नज़र रखें।",
      providerText: "अपनी सेवाओं के अनुरोधों की समीक्षा और अपडेट करें।",
      userText: "अपने सेवा अनुरोधों का स्टेटस देखें।",
      customerLabel: "ग्राहक:",
      providerLabel: "प्रदाता:",
      bookingId: "बुकिंग ID:",
      bookingDate: "बुकिंग की तारीख:",
      location: "स्थान:",
      total: "कुल बुकिंग",
      requestedCount: "अनुरोधित",
      acceptedCount: "स्वीकृत",
      declinedCount: "अस्वीकृत",
      requested: "अनुरोधित",
      accepted: "स्वीकार किया गया",
      declined: "अस्वीकार किया गया",
      accept: "स्वीकार करें",
      decline: "अस्वीकार करें",
      empty: "अभी कोई बुकिंग नहीं है",
      emptyText: "जब कोई आपकी सेवा बुक करेगा, तो उसका अनुरोध यहाँ दिखाई देगा।"
    },
    gu: {
      eyebrow: "સેવા પ્રવૃત્તિ",
      all: "તમામ બુકિંગ વિનંતીઓ",
      customer: "ગ્રાહકની વિનંતીઓ",
      mine: "મારું બુકિંગ",
      adminText: "માર્કેટપ્લેસની તમામ વિનંતીઓ પર નજર રાખો.",
      providerText: "તમારી સેવાઓ માટેની વિનંતીઓ તપાસો અને અપડેટ કરો.",
      userText: "તમારી સેવા વિનંતીઓની સ્થિતિ તપાસો.",
      customerLabel: "ગ્રાહક:",
      providerLabel: "પ્રોવાઇડર:",
      bookingId: "બુકિંગ ID:",
      bookingDate: "બુકિંગ તારીખ:",
      location: "સ્થળ:",
      total: "કુલ બુકિંગ",
      requestedCount: "વિનંતી કરેલ",
      acceptedCount: "સ્વીકારેલ",
      declinedCount: "નકારેલ",
      requested: "વિનંતી કરેલ",
      accepted: "સ્વીકારેલ",
      declined: "નકારેલ",
      accept: "સ્વીકારો",
      decline: "નકારો",
      empty: "હજુ કોઈ બુકિંગ નથી",
      emptyText: "જ્યારે કોઈ તમારી સેવા બુક કરશે ત્યારે તેની વિનંતી અહીં દેખાશે."
    }
  };

  const tx = translations[language] || translations.en;

  const statusLabels = {
    Requested: tx.requested,
    Accepted: tx.accepted,
    Declined: tx.declined
  };

  return (
    <div className="page-stack">

      <div className="section-heading">
        <div>
          <span className="eyebrow">{tx.eyebrow}</span>

          <h2>
            {admin ? tx.all : provider ? tx.customer : tx.mine}
          </h2>

          <p>
            {admin
              ? tx.adminText
              : provider
                ? tx.providerText
                : tx.userText}
          </p>
        </div>
      </div>

      {admin && (
        <div className="admin-booking-summary">
          <div><span>{tx.total}</span><strong>{bookings.length}</strong></div>
          <div><span>{tx.requestedCount}</span><strong>{bookings.filter(item => item.status === "Requested").length}</strong></div>
          <div><span>{tx.acceptedCount}</span><strong>{bookings.filter(item => item.status === "Accepted").length}</strong></div>
          <div><span>{tx.declinedCount}</span><strong>{bookings.filter(item => item.status === "Declined").length}</strong></div>
        </div>
      )}

      {bookings.length ? (
        <div className={`booking-list ${admin ? "admin-booking-list" : ""}`}>
          {bookings.map(item => (
            <article className="booking-row" key={item.id}>

              <div className="booking-icon">
                <FileText/>
              </div>

              <div className="booking-info">
                <strong>{item.title}</strong>

                {admin ? (
                  <div className="admin-booking-details">
                    <span><b>{tx.customerLabel}</b> {item.customer || "—"}{item.customerEmail ? ` · ${item.customerEmail}` : ""}</span>
                    <span><b>{tx.providerLabel}</b> {item.provider || "—"}{item.providerEmail ? ` · ${item.providerEmail}` : ""}</span>
                    {item.city && <span><b>{tx.location}</b> {item.city}</span>}
                    <span><b>{tx.bookingId}</b> {String(item.id).slice(0, 8)}</span>
                    <span><b>{tx.bookingDate}</b> {new Date(item.createdAt).toLocaleDateString(
                      language === "hi" ? "hi-IN" : language === "gu" ? "gu-IN" : "en-IN"
                    )}</span>
                  </div>
                ) : (
                  <span>
                    {provider
                      ? `${tx.customerLabel} ${item.customer}`
                      : `${tx.providerLabel} ${item.provider}`
                    }
                    {" · "}
                    {new Date(item.createdAt).toLocaleDateString(
                      language === "hi"
                        ? "hi-IN"
                        : language === "gu"
                          ? "gu-IN"
                          : "en-IN"
                    )}
                  </span>
                )}
              </div>

              <span className={`booking-status ${item.status.toLowerCase()}`}>
                {statusLabels[item.status] || item.status}
              </span>

              {(admin || provider) && item.status === "Requested" && (
                <div className="booking-buttons">

                  <button
                    className="approve-button"
                    onClick={() => onUpdate(item.id, "Accepted")}
                  >
                    {tx.accept}
                  </button>

                  <button
                    className="danger-button"
                    onClick={() => onUpdate(item.id, "Declined")}
                  >
                    {tx.decline}
                  </button>

                </div>
              )}

            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title={tx.empty}
          text={tx.emptyText}
        />
      )}

    </div>
  );
}


function PeopleSearch({ users = [], currentUser, onToggleFollow, onOpenProfile }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const people = users.filter(person => {
    if (String(person.id) === String(currentUser?.id)) return false;
    if (person.role === "admin") return false;

    const role = person.role === "services" ? "worker" : "user";
    const name = (person.name || person.fullName || "").toLowerCase();
    const city = (person.city || person.location || "").toLowerCase();
    const searchText = query.toLowerCase();

    return (
      (filter === "all" || filter === role) &&
      (!searchText || name.includes(searchText) || city.includes(searchText))
    );
  });

  const following = (currentUser?.followingIds || currentUser?.following || [])
    .map(id => String(id));

  return (
    <div className="page-stack people-search-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">DISCOVER PEOPLE</span>
          <h2>Find Users & Workers</h2>
          <p>Search people and follow their profiles.</p>
        </div>
      </div>

      <label className="people-search-input">
        <Search size={20} />
        <input
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search by name or city..."
        />
      </label>

      <div className="people-search-filters">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          All
        </button>
        <button
          className={filter === "user" ? "active" : ""}
          onClick={() => setFilter("user")}
        >
          Users
        </button>
        <button
          className={filter === "worker" ? "active" : ""}
          onClick={() => setFilter("worker")}
        >
          Workers
        </button>
      </div>

      <div className="people-search-results">
        {people.map(person => {
          const isFollowing = following.includes(String(person.id));
          const name = person.name || person.fullName || "ApanaSphere Member";
          const photo = person.photo || person.profilePhoto || person.avatar || "";
          const isWorker = person.role === "services";

          return (
            <article className="people-search-card" key={person.id}>
              <button
                className="people-search-profile"
                onClick={() => onOpenProfile(person.id)}
              >
                {photo ? (
                  <img src={photo} alt={name} />
                ) : (
                  <span className="people-search-placeholder">
                    {name.charAt(0).toUpperCase()}
                  </span>
                )}

                <span className="people-search-info">
                  <strong>{name}</strong>
                  <small>{isWorker ? "Worker" : "User"}{person.city ? ` · ${person.city}` : ""}</small>
                </span>
              </button>

              <button
                className={`people-follow-button ${isFollowing ? "following" : ""}`}
                onClick={() => onToggleFollow(person.id)}
              >
                {isFollowing ? "Following" : "Follow"}
              </button>
            </article>
          );
        })}

        {people.length === 0 && (
          <div className="notification-empty">
            <Search size={25} />
            <strong>No people found</strong>
            <small>Try another name or select a different filter.</small>
          </div>
        )}
      </div>
    </div>
  );
}

function ProfilePage({
  user, users = [], posts = [], bookings = [], currentUserId,
  onProfileUpdate, onToggleFollow = () => {}, archivedPosts = [],
  onRestorePost = () => {}, initialSelectedProfileId = null,
  onBackToOwnProfile = () => {}, onLike = () => {},
  openComments = {}, setOpenComments = () => {},
  commentDrafts = {}, setCommentDrafts = () => {}, onComment = () => {}
}) {
  const { language } = useLanguage();
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [showSavedPosts, setShowSavedPosts] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [peopleSearch, setPeopleSearch] = useState("");
  const [selectedProfileId, setSelectedProfileId] = useState(null);
  const [selectedPostId, setSelectedPostId] = useState(null);
  useEffect(() => {
    setSelectedProfileId(initialSelectedProfileId || null);
    setActiveTab("posts");
  }, [initialSelectedProfileId]);

  const words = {
    en: ["Settings","Posts","Bookings","Admin","Work","User","Module","Followers","Following","Search","Follow","Follow back","Following","No people found.","No posts yet.","Back to profile"],
    hi: ["सेटिंग्स","पोस्ट","बुकिंग","एडमिन","वर्क","यूज़र","मॉड्यूल","फॉलोअर्स","फॉलोइंग","खोजें","फॉलो करें","वापस फॉलो करें","फॉलोइंग","कोई यूज़र नहीं मिला।","अभी कोई पोस्ट नहीं है।","प्रोफाइल पर वापस"],
    gu: ["સેટિંગ્સ","પોસ્ટ","બુકિંગ","એડમિન","વર્ક","યુઝર","મોડ્યુલ","ફોલોઅર્સ","ફોલોઇંગ","શોધો","ફોલો કરો","ફોલો બેક","ફોલોઇંગ","કોઈ સભ્ય મળ્યો નથી.","હજુ કોઈ પોસ્ટ નથી.","પ્રોફાઇલ પર પાછા"]
  };
  const [settings, postLabel, bookingLabel, adminLabel, workLabel, userLabel, moduleLabel,
    followersLabel, followingLabel, searchLabel, followLabel, followBackLabel,
    followingButtonLabel, noPeopleLabel, noPostsLabel, backLabel] = words[language] || words.en;

  const myId = String(currentUserId ?? user.id);
  const getIds = person => (person?.followingIds || person?.following || []).map(id => String(id));
  const myFollowingIds = getIds(user);
  const followers = users.filter(person => getIds(person).includes(myId));
  const following = users.filter(person => myFollowingIds.includes(String(person.id)) && String(person.id) !== myId);
  const selectedProfile = selectedProfileId ? users.find(person => String(person.id) === String(selectedProfileId)) : null;
  const ownProfile = !selectedProfile;
  const profileUser = selectedProfile || user;
  const profileFollowers = users.filter(person => getIds(person).includes(String(profileUser.id)));
  const profileFollowing = users.filter(person => getIds(profileUser).includes(String(person.id)) && String(person.id) !== String(profileUser.id));
  const profilePosts = posts.filter(post =>
    (post.authorId && String(post.authorId) === String(profileUser.id)) ||
    String(post.author || "").trim().toLowerCase() === String(profileUser.name || "").trim().toLowerCase()
  );
  const isFollowing = myFollowingIds.includes(String(profileUser.id));

  const postActionText = {
    en: { like: "Like", comment: "Comment", share: "Share", request: "Write a comment...", off: "Comments off", likes: "likes", copied: "Post link copied successfully!", shareError: "Unable to share this post. Please try again." },
    hi: { like: "लाइक", comment: "कमेंट", share: "शेयर", request: "कमेंट लिखें...", off: "कमेंट बंद हैं", likes: "लाइक", copied: "पोस्ट का लिंक कॉपी हो गया!", shareError: "पोस्ट शेयर नहीं हो सकी। फिर कोशिश करें।" },
    gu: { like: "લાઇક", comment: "કમેન્ટ", share: "શેર", request: "કમેન્ટ લખો...", off: "કમેન્ટ બંધ છે", likes: "લાઇક", copied: "પોસ્ટની લિંક કોપી થઈ ગઈ!", shareError: "પોસ્ટ શેર થઈ શકી નથી. ફરી પ્રયાસ કરો." }
  };
  const postText = postActionText[language] || postActionText.en;

  const handleShareProfilePost = async (post) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#post-${post.id}`;
    const shareData = {
      title: "ApanaSphere Community",
      text: `${post.author} shared a post on ApanaSphere:\n\n${post.text || "Check out this post on ApanaSphere!"}`,
      url: shareUrl
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareData.text}\n\n${shareUrl}`);
        alert(postText.copied);
      } else {
        window.prompt("Copy this post link:", shareUrl);
      }
    } catch (error) {
      if (error.name !== "AbortError") alert(postText.shareError);
    }
  };

  if (showSavedPosts) {
    return <SavedPosts currentUserId={currentUserId} onBack={() => setShowSavedPosts(false)} />;
  }

  const Avatar = ({ person, large = false }) => (
    <div className={`avatar ${large ? "avatar-profile" : "profile-person-avatar"}`}>
      {person?.photo ? <img src={person.photo} alt={person.name || "Profile"} /> : initials(person?.name || person?.email || "Member")}
    </div>
  );

  const peoplePanel = () => {
    const list = (activeTab === "followers" ? (ownProfile ? followers : profileFollowers) : (ownProfile ? following : profileFollowing))
      .filter(person => `${person.name || ""} ${person.email || ""} ${person.city || ""} ${person.role || ""}`.toLowerCase().includes(peopleSearch.toLowerCase()));
    return (
      <section className="profile-follow-panel">
        <label className="profile-follow-search">
          <Search size={17} />
          <input value={peopleSearch} onChange={event => setPeopleSearch(event.target.value)} placeholder={`${searchLabel} ${activeTab === "followers" ? followersLabel : followingLabel}...`} />
        </label>
        {list.length ? list.map(person => {
          const follows = myFollowingIds.includes(String(person.id));
          const followsMe = getIds(person).includes(myId);
          return (
            <div className="profile-follow-person" key={person.id}>
              <button type="button" className="profile-follow-person-main" onClick={() => { setSelectedProfileId(person.id); setActiveTab("posts"); setPeopleSearch(""); }}>
                <Avatar person={person} />
                <span><strong>{person.username || person.name || person.email}</strong><small>{person.name} · {roleLabel(person.role)}</small></span>
              </button>
              <button type="button" className={`profile-follow-action ${follows ? "is-following" : ""}`} onClick={() => onToggleFollow(person.id)}>
                {follows ? followingButtonLabel : followsMe ? followBackLabel : followLabel}
              </button>
            </div>
          );
        }) : <p className="profile-follow-empty">{noPeopleLabel}</p>}
      </section>
    );
  };

  return (
    <div className="profile-page profile-social-page">
      {selectedProfile && <button type="button" className="profile-back-button" onClick={() => { setSelectedProfileId(null); onBackToOwnProfile(); setActiveTab("posts"); }}><ArrowRight size={16} className="profile-back-arrow" />{backLabel}</button>}
      <section className="profile-cover" />
      <div className="profile-details">
        <Avatar person={profileUser} large />
        <div className="profile-main-identity">
          <h2>{profileUser.name}</h2>
          <p>{roleLabel(profileUser.role)} · {profileUser.city || "Not added"}</p>
          <span>{ownProfile ? profileUser.email : (profileUser.bio || profileUser.about || "")}</span>
        </div>
        {ownProfile ? (
          <button type="button" className="profile-settings-trigger" onClick={() => setShowProfileSettings(true)}><Settings size={17}/>{settings}</button>
        ) : (
          <button type="button" className={`profile-follow-action profile-public-follow ${isFollowing ? "is-following" : ""}`} onClick={() => onToggleFollow(profileUser.id)}>{isFollowing ? followingButtonLabel : followLabel}</button>
        )}
      </div>

      <div className="profile-stat-row profile-social-stat-row">
        <button type="button" onClick={() => setActiveTab("posts")}><strong>{profilePosts.length}</strong><span>{postLabel}</span></button>
        {ownProfile && <div><strong>{bookings.length}</strong><span>{bookingLabel}</span></div>}
        <div><strong>{profileUser.role === "admin" ? adminLabel : profileUser.role === "services" ? workLabel : userLabel}</strong><span>{moduleLabel}</span></div>
        <button type="button" onClick={() => { setActiveTab("followers"); setPeopleSearch(""); }}><strong>{profileFollowers.length}</strong><span>{followersLabel}</span></button>
        <button type="button" onClick={() => { setActiveTab("following"); setPeopleSearch(""); }}><strong>{profileFollowing.length}</strong><span>{followingLabel}</span></button>
      </div>

      <div className="profile-social-tabs">
        <button type="button" className={activeTab === "posts" ? "active" : ""} onClick={() => setActiveTab("posts")}>{postLabel}</button>
        <button type="button" className={activeTab === "followers" ? "active" : ""} onClick={() => { setActiveTab("followers"); setPeopleSearch(""); }}>{followersLabel}</button>
        <button type="button" className={activeTab === "following" ? "active" : ""} onClick={() => { setActiveTab("following"); setPeopleSearch(""); }}>{followingLabel}</button>
      </div>

      {selectedPostId ? (() => {
        const post = profilePosts.find(item => String(item.id) === String(selectedPostId));
        if (!post) return null;
        return (
          <section className="profile-post-detail-page">
            <button type="button" className="profile-back-button" onClick={() => setSelectedPostId(null)}>
              <ArrowRight size={16} className="profile-back-arrow" />
              {language === "hi" ? "पोस्ट्स पर वापस" : language === "gu" ? "પોસ્ટ્સ પર પાછા" : "Back to posts"}
            </button>
            <article className="profile-post-detail-card">
              <div className="profile-post-author-row">
                <Avatar person={profileUser} />
                <div><strong>{post.author || profileUser.name}</strong><small>{post.city || profileUser.city || ""}</small></div>
              </div>
              {post.image && <img className="profile-post-media" src={post.image} alt={post.text || "Community post"} />}
              {post.text && <p className="profile-social-post-text">{post.text}</p>}
              <div className="profile-post-meta">
                <span>{post.hideLikes ? "Likes hidden" : `${post.likes || 0} ${postText.likes}`}</span>
                <span>{(post.comments || []).length} {language === "hi" ? "कमेंट" : language === "gu" ? "કમેન્ટ" : "comments"}</span>
              </div>
              <div className="post-actions profile-post-actions">
                <button type="button" onClick={() => onLike(post.id)} className={post.liked ? "liked" : ""}>
                  <Heart size={18} fill={post.liked ? "currentColor" : "none"} />{postText.like}
                </button>
                <button type="button" disabled={post.commentsDisabled} onClick={() => setOpenComments(prev => ({ ...prev, [post.id]: !prev[post.id] }))}>
                  <MessageCircle size={18}/>{post.commentsDisabled ? postText.off : postText.comment}
                </button>
                <button type="button" onClick={() => handleShareProfilePost(post)}><Send size={17}/>{postText.share}</button>
                <BookmarkButton post={{ id: post.id, author: post.author || profileUser.name, description: post.text || "", image: post.image || "", date: post.createdAt || Date.now(), likes: post.likes || 0, comments: (post.comments || []).length }} currentUserId={currentUserId} />
              </div>
              {!post.commentsDisabled ? (
                <div className="comments-panel profile-comments-panel">
                  {(post.comments || []).map(comment => (
                    <div className="comment-item" key={comment.id}>
                      <strong>{comment.author}</strong><span>{comment.text}</span>
                    </div>
                  ))}
                  <form className="comment-form" onSubmit={event => onComment(post.id, event)}>
                    <input value={commentDrafts[post.id] || ""} onChange={event => setCommentDrafts(prev => ({ ...prev, [post.id]: event.target.value }))} placeholder={postText.request} />
                    <button type="submit" aria-label="Send comment"><Send size={17}/></button>
                  </form>
                </div>
              ) : <p className="profile-comments-disabled">{postText.off}</p>}
            </article>
          </section>
        );
      })() : activeTab === "posts" ? (
        <div className="profile-social-posts">
          {profilePosts.filter(post => !post.archived).map(post => (
            <button type="button" className="profile-grid-tile" id={`profile-post-${post.id}`} key={post.id}
              onClick={() => setSelectedPostId(post.id)} aria-label="Open post">
              {post.image ? <img src={post.image} alt={post.text || "Community post"} /> : <span className="profile-grid-text">{post.text || "ApanaSphere post"}</span>}
              <span className="profile-grid-overlay"><Heart size={15} fill="currentColor" /> {post.hideLikes ? "—" : (post.likes || 0)} <MessageCircle size={15} /> {(post.comments || []).length}</span>
              {post.images?.length > 1 && <span className="profile-grid-multiple"><Layers size={17}/></span>}
            </button>
          ))}
          {!profilePosts.some(post => !post.archived) && <p className="profile-follow-empty">{noPostsLabel}</p>}
        </div>
      ) : peoplePanel()}

      {showProfileSettings && ownProfile && (
        <ProfileSettings user={user} currentUserId={currentUserId} onProfileUpdate={onProfileUpdate}
          onClose={() => setShowProfileSettings(false)} archivedPosts={archivedPosts} onRestorePost={onRestorePost}
          onOpenSavedPosts={() => { setShowProfileSettings(false); setShowSavedPosts(true); }} />
      )}
    </div>
  );
}

function UserManagement({ users, onRole }) {
  const { language } = useLanguage();

  const translations = {
    en: {
      eyebrow: "ADMIN MODULE",
      heading: "User management",
      intro: "Review registered accounts and manage module access.",
      member: "Member",
      email: "Email",
      access: "Module access",
      joined: "Joined",
      user: "User",
      work: "Work (worker)",
      admin: "Admin"
    },
    hi: {
      eyebrow: "एडमिन मॉड्यूल",
      heading: "यूज़र मैनेजमेंट",
      intro: "रजिस्टर्ड अकाउंट देखें और मॉड्यूल एक्सेस मैनेज करें।",
      member: "सदस्य",
      email: "ईमेल",
      access: "मॉड्यूल एक्सेस",
      joined: "जुड़ने की तारीख",
      user: "यूज़र",
      work: "वर्क (वर्कर)",
      admin: "एडमिन"
    },
    gu: {
      eyebrow: "એડમિન મોડ્યુલ",
      heading: "યુઝર મેનેજમેન્ટ",
      intro: "રજિસ્ટર્ડ એકાઉન્ટ તપાસો અને મોડ્યુલ ઍક્સેસ મેનેજ કરો.",
      member: "સભ્ય",
      email: "ઈમેલ",
      access: "મોડ્યુલ ઍક્સેસ",
      joined: "જોડાયાની તારીખ",
      user: "યુઝર",
      work: "વર્ક (વર્કર)",
      admin: "એડમિન"
    }
  };

  const tx = translations[language] || translations.en;

  return (
    <div className="page-stack">

      <div className="section-heading">
        <div>
          <span className="eyebrow">{tx.eyebrow}</span>
          <h2>{tx.heading}</h2>
          <p>{tx.intro}</p>
        </div>
      </div>

      <div className="table-card">

        <div className="table-head">
          <strong>{tx.member}</strong>
          <strong>{tx.email}</strong>
          <strong>{tx.access}</strong>
          <strong>{tx.joined}</strong>
        </div>

        {users.map(user => (
          <div className="table-row" key={user.id}>

            <div className="member-cell">
              <div className="avatar avatar-tiny">
                {initials(user.name)}
              </div>
              <strong>{user.name}</strong>
            </div>

            <span>{user.email}</span>

            <select
              value={user.role}
              disabled={user.role === "admin"}
              onChange={e => onRole(user.id, e.target.value)}
            >
              <option value="user">{tx.user}</option>
              <option value="services">{tx.work}</option>
              <option value="admin">{tx.admin}</option>
            </select>

            <span>
              {new Date(user.createdAt).toLocaleDateString(
                language === "hi"
                  ? "hi-IN"
                  : language === "gu"
                    ? "gu-IN"
                    : "en-IN"
              )}
            </span>

          </div>
        ))}

      </div>
    </div>
  );
}


function ServiceModeration({ services, onStatus }) {
  const { language } = useLanguage();

  const translations = {
    en: {
      eyebrow: "ADMIN MODULE",
      heading: "Service moderation",
      intro: "Keep marketplace listings accurate and appropriate.",
      service: "Service",
      provider: "Provider",
      price: "Price",
      status: "Status",
      action: "Action",
      hide: "Hide listing",
      restore: "Restore",
      active: "Active",
      hidden: "Hidden"
    },
    hi: {
      eyebrow: "एडमिन मॉड्यूल",
      heading: "सेवा मॉडरेशन",
      intro: "मार्केटप्लेस की लिस्टिंग को सही और उपयुक्त रखें।",
      service: "सेवा",
      provider: "प्रदाता",
      price: "कीमत",
      status: "स्थिति",
      action: "एक्शन",
      hide: "लिस्टिंग छिपाएँ",
      restore: "वापस दिखाएँ",
      active: "सक्रिय",
      hidden: "छिपाई गई"
    },
    gu: {
      eyebrow: "એડમિન મોડ્યુલ",
      heading: "સેવા મૉડરેશન",
      intro: "માર્કેટપ્લેસની લિસ્ટિંગ યોગ્ય અને સાચી રાખો.",
      service: "સેવા",
      provider: "પ્રોવાઇડર",
      price: "કિંમત",
      status: "સ્થિતિ",
      action: "એક્શન",
      hide: "લિસ્ટિંગ છુપાવો",
      restore: "ફરી બતાવો",
      active: "સક્રિય",
      hidden: "છુપાવેલ"
    }
  };

  const tx = translations[language] || translations.en;

  return (
    <div className="page-stack">

      <div className="section-heading">
        <div>
          <span className="eyebrow">{tx.eyebrow}</span>
          <h2>{tx.heading}</h2>
          <p>{tx.intro}</p>
        </div>
      </div>

      <div className="table-card">

        <div className="table-head service-table-head">
          <strong>{tx.service}</strong>
          <strong>{tx.provider}</strong>
          <strong>{tx.price}</strong>
          <strong>{tx.status}</strong>
          <strong>{tx.action}</strong>
        </div>

        {services.map(item => (
          <div
            className="table-row service-table-row"
            key={item.id}
          >

            <strong>{item.title}</strong>

            <span>{item.provider}</span>

            <span>{money(item.price)}</span>

            <span className="status-pill">
              {item.status === "active" ? tx.active : tx.hidden}
            </span>

            <button
              className="subtle-button"
              onClick={() =>
                onStatus(
                  item.id,
                  item.status === "active" ? "hidden" : "active"
                )
              }
            >
              {item.status === "active" ? tx.hide : tx.restore}
            </button>

          </div>
        ))}

      </div>
    </div>
  );
}


function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="empty-state">
      <span><Icon size={25}/></span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}


function Modal({ title, onClose, children }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={e =>
        e.target === e.currentTarget && onClose()
      }
    >
      <section
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-header">
          <h2>{title}</h2>

          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={19}/>
          </button>
        </div>

        {children}
      </section>
    </div>
  );
}

