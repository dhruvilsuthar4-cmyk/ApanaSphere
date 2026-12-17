import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  Activity, ArrowRight, Archive, ArchiveRestore, Bell, Bookmark,
  BriefcaseBusiness, Check, CheckCircle2, ChevronDown,
  CircleUserRound, Compass, FileText, Filter, Heart, Home,
  Languages, Layers, LogOut, MapPin, Menu, MessageCircle, Moon, Plus, Search,
  Send, Settings, ShieldCheck, Sparkles, Star, Sun, Users,
  Wrench, X, Info, Phone, ArrowUpRight, Mail, LockKeyhole, Eye, EyeOff,
  MessageSquareText, MoreHorizontal, Paperclip, Smile,
  CheckCheck, ArrowLeft, UserRoundPlus, Video, Radio, Camera, Mic, MicOff, StopCircle, UsersRound, Settings2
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

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.detail || data.message || Object.entries(data)
      .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`)
      .join(" | ");
    throw new Error(detail || `Request failed (${response.status}).`);
  }
  return data;
}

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
  // Apply the selected theme globally, including overlays and portals.
  document.documentElement.setAttribute("data-theme", theme);
  document.body?.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme;
  localStorage.setItem("apanasphere-theme", theme);
}, [theme]);

function toggleTheme() {
  setTheme(current => {
    const nextTheme = current === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", nextTheme);
    document.body?.setAttribute("data-theme", nextTheme);
    document.documentElement.style.colorScheme = nextTheme;
    return nextTheme;
  });
}
  const [users, setUsers] = useState(() => readStore(STORAGE.users, starterUsers));
  const [session, setSession] = useState(() => readStore(STORAGE.session, null));
  const [posts, setPosts] = useState(() => readStore(STORAGE.posts, starterPosts));
  const [services, setServices] = useState(() => readStore(STORAGE.services, starterServices));
  const [bookings, setBookings] = useState(() => readStore(STORAGE.bookings, []));
  const [notifications, setNotifications] = useState(
  () => readStore("apanasphere_notifications_v1", [])
);
const [notificationSettings, setNotificationSettings] = useState(() =>
  readStore("apanasphere_notification_settings_v1", {})
);

const [showNotificationSettings, setShowNotificationSettings] = useState(false);
useEffect(() => {
  writeStore(
    "apanasphere_notification_settings_v1",
    notificationSettings
  );
}, [notificationSettings]);
const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [showPublicAuth, setShowPublicAuth] = useState(false);
  const [selectedAuthRole, setSelectedAuthRole] = useState("user");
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
  const [showPost, setShowPost] = useState(false);
  const [showService, setShowService] = useState(false);
  const [postText, setPostText] = useState("");
  const [postImages, setPostImages] = useState([]);
  const [postImagePositions, setPostImagePositions] = useState([]);
  const imagePositionDragRef = useRef(null);
  const photoOrderDragRef = useRef(null);
  const [openComments, setOpenComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});

  const [serviceForm, setServiceForm] = useState({
    title: "",
    category: "Home services",
    price: "",
    city: "",
    description: "",
    images: []
  });
  const [authForm, setAuthForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    password2: "",
    role: "user",
    city: ""
  });
  const [bookingService, setBookingService] = useState(null);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceCropIndex, setServiceCropIndex] = useState(null);
  const [serviceCropZoom, setServiceCropZoom] = useState(1);
  const [serviceCropX, setServiceCropX] = useState(0);
  const [serviceCropY, setServiceCropY] = useState(0);
  const serviceCropDragRef = useRef(null);
  const servicePhotoOrderDragRef = useRef(null);
  const [bookingAddressForm, setBookingAddressForm] = useState({ address: "", landmark: "", phone: "", latitude: null, longitude: null });
  const [bookingLocationStatus, setBookingLocationStatus] = useState("");

const [editingPost, setEditingPost] = useState(null);
const [editPostText, setEditPostText] = useState("");
const [editPostImage, setEditPostImage] = useState("");
const [editPostImages, setEditPostImages] = useState([]);
const [editPostImagePositions, setEditPostImagePositions] = useState([]);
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

  // Keep booking status in sync when the same account is open in another
  // tab/window of this browser (for example, customer and service provider).
  useEffect(() => {
    const syncBookings = event => {
      if (event && event.key !== STORAGE.bookings) return;

      try {
        setBookings(readStore(STORAGE.bookings, []));
      } catch {
        // Ignore invalid local booking data.
      }
    };

    const handleFocus = () => syncBookings();

    window.addEventListener("storage", syncBookings);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("storage", syncBookings);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);
  useEffect(() => {
  writeStore("apanasphere_notifications_v1", notifications);
}, [notifications]);useEffect(() => {
  function syncNotifications(event) {
    if (event.key !== "apanasphere_notifications_v1") return;

    try {
      setNotifications(
        event.newValue ? JSON.parse(event.newValue) : []
      );
    } catch {
      // Ignore invalid notification data
    }
  }

  window.addEventListener("storage", syncNotifications);

  return () => {
    window.removeEventListener("storage", syncNotifications);
  };
}, []);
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
  useEffect(() => {
  if (currentUser?.blocked) {
    setSession(null);
    setAuthError(
      "Your account has been blocked. Please contact the administrator."
    );
    setAuthMode("login");
    setPage("Overview");
  }
}, [currentUser?.blocked]);
  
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

    if (followedUser && isNotificationEnabled(followedUser.id, "follow")) {
  setNotifications(prev => {
  const alreadyAdded = prev.some(item =>
    item.type === "follow" &&
    String(item.recipientId) === String(followedUser.id) &&
    String(item.actorId) === String(currentUser.id) &&
    Date.now() - new Date(item.createdAt).getTime() < 5000
  );

  if (alreadyAdded) return prev;

  return [{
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
  }, ...prev];
});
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
  const visibleServices = useMemo(() => services.filter(item =>
    item.status === "active" &&
    `${item.title} ${item.category} ${item.provider} ${item.city}`.toLowerCase().includes(search.toLowerCase()) &&
    (category === "All categories" || item.category === category)
  ), [services, search, category]);

  
function notify(message) {
  setToast(message);
}
function isNotificationEnabled(userId, type) {
  const settings =
    notificationSettings[String(userId)] || {};

  return settings[type] !== false;
}
function addNotification(
  
  recipientId,
  title,
  message,
  type,
  page,
  postId = null,
  extra = {}
) {
  const actorId = String(currentUser?.id || "");

  setNotifications(prev => {
    // Prevent identical Like or Comment notifications
    const isDuplicate =
      (type === "like" || type === "comment") &&
      prev.some(item =>
        item.type === type &&
        String(item.recipientId) === String(recipientId) &&
        String(item.actorId || "") === actorId &&
        String(item.postId || "") === String(postId || "") &&
        item.message === message
      );

    if (isDuplicate) return prev;

    return [{
      id: crypto.randomUUID(),
      recipientId: String(recipientId),
      actorId,
      title,
      message,
      type,
      page,
      postId,
      read: false,
      createdAt: new Date().toISOString(),
      ...extra
    }, ...prev];
  });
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
function deleteNotification(id) {
  setNotifications(prev =>
    prev.filter(item =>
      !(
        item.id === id &&
        String(item.recipientId) === String(currentUser.id)
      )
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

  async function submitAuth(event) {
    event.preventDefault();
    setAuthError("");

    const username = authForm.username.trim();
    const email = authForm.email.trim().toLowerCase();
    const password = authForm.password;

    if (!username || !password) {
      setAuthError("Enter your username and password.");
      return;
    }

    if (authMode === "register") {
      if (!authForm.name.trim()) {
        setAuthError("Please enter your full name.");
        return;
      }
      if (!email) {
        setAuthError("Please enter your email address.");
        return;
      }
      if (password !== authForm.password2) {
        setAuthError("Passwords do not match.");
        return;
      }
    }

    try {
      if (authMode === "register") {
        await apiRequest("/api/accounts/register/", {
          method: "POST",
          body: JSON.stringify({
            username,
            email,
            password,
            password2: authForm.password2,
            display_name: authForm.name.trim(),
            phone_number: ""
          })
        });
      }

      const tokens = await apiRequest("/api/accounts/login/", {
        method: "POST",
        body: JSON.stringify({ username, password })
      });

      if (!tokens.access) {
        throw new Error("Login response did not include an access token.");
      }

      const profile = await apiRequest("/api/accounts/profile/", {
        headers: { Authorization: `Bearer ${tokens.access}` }
      });

      const user = {
        id: profile.id ?? profile.pk ?? username,
        username: profile.username || username,
        name: profile.display_name || profile.full_name || profile.username || username,
        email: profile.email || email,
        phone_number: profile.phone_number || "",
        bio: profile.bio || "",
        avatar: profile.avatar || "",
        photo: profile.avatar || "",
        role: profile.is_staff || profile.is_superuser
          ? "admin"
          : profile.is_worker
            ? "services"
            : "user",
        city: profile.city || "Not added",
        state: profile.state || "",
        district: profile.district || "",
        pincode: profile.pincode || "",
        is_verified: Boolean(profile.is_verified),
        followingIds: [],
        createdAt: profile.created_at || new Date().toISOString()
      };

      if (user.role !== selectedAuthRole) {
        const expected = selectedAuthRole === "admin" ? "administrator"
          : selectedAuthRole === "services" ? "worker" : "user";
        throw new Error(`This account is not registered as a ${expected}. Please use the correct login access.`);
      }

      setPosts(readStore(STORAGE.posts, starterPosts));
      setServices(readStore(STORAGE.services, starterServices));
      setUsers(previous => [
        ...previous.filter(item => String(item.id) !== String(user.id)),
        user
      ]);
      setSession({
        userId: user.id,
        access: tokens.access,
        refresh: tokens.refresh || ""
      });
      setShowPublicAuth(false);
      setAuthForm({
        name: "",
        username: "",
        email: "",
        password: "",
        password2: "",
        role: "user",
        city: ""
      });
      setPage(sharedPostId ? "Community" : user.role === "admin" ? "Overview" : "Community");
    } catch (error) {
      setAuthError(error.message || "Unable to connect to the server. Please try again.");
    }
  }

  async function logout() {
    const refresh = session?.refresh;
    if (refresh) {
      try {
        await apiRequest("/api/accounts/logout/", {
          method: "POST",
          headers: session?.access
            ? { Authorization: `Bearer ${session.access}` }
            : {},
          body: JSON.stringify({ refresh })
        });
      } catch (error) {
        // Clear the local session even if the server logout request fails.
      }
    }

    setSession(null);
    setAuthForm({
      name: "",
      username: "",
      email: "",
      password: "",
      password2: "",
      role: "user",
      city: ""
    });
    setAuthMode("login");
    setPage("Overview");
  }


function publishPost(event) {
  event.preventDefault();

  if (!postText.trim() && !postImages.length) return;

  const newPost = {
    id: crypto.randomUUID(),
    authorId: currentUser.id,
    authorEmail: currentUser.email,
    author: currentUser.name,
    role: isProvider ? "Worker" : "User",
    city: currentUser.city,
    text: postText.trim(),
    image: postImages[0] || "",
    images: postImages,
    imagePositions: postImagePositions,
    likes: 0,
    liked: false,
    comments: [],
    hideLikes: false,
    commentsDisabled: false,
    archived: false,
    createdAt: Date.now()
  };

  setPosts(prev => {
    const updatedPosts = [newPost, ...prev];
    writeStore(STORAGE.posts, updatedPosts);
    return updatedPosts;
  });

  setPostText("");
  setPostImages([]);
  setPostImagePositions([]);
  setShowPost(false);

  navigate("Community");
  notify(tx(
    "Your post is now visible in the community.",
    "आपकी पोस्ट अब कम्युनिटी में दिखाई दे रही है।",
    "તમારી પોસ્ટ હવે કમ્યુનિટીમાં દેખાઈ રહી છે."
  ));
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

  if (isLiking && author && String(author.id) !== String(currentUser.id)) {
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
  async function handlePostImage(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    const remaining = 20 - postImages.length;
    if (remaining <= 0) return notify("You can upload up to 20 photos in one post.");
    if (files.length > remaining) return notify(`You can add only ${remaining} more photo(s). Maximum 20 photos per post.`);
    if (files.some(file => !file.type.startsWith("image/"))) return notify("Please select image files only.");
    if (files.some(file => file.size > 3 * 1024 * 1024)) return notify("Each photo must be smaller than 3 MB.");

    try {
      const compressed = await Promise.all(files.map(file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Image could not be read."));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error("Invalid image file."));
          img.onload = () => {
            const maxSide = 1600;
            const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/jpeg", 0.76));
          };
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      })));
      setPostImages(prev => [...prev, ...compressed].slice(0, 20));
      setPostImagePositions(prev => [...prev, ...compressed.map(() => ({ x: 50, y: 50 }))].slice(0, 20));
    } catch {
      notify("Some photos could not be added. Please try again.");
    }
  }

  function removePostImage(index) {
    setPostImages(prev => prev.filter((_, i) => i !== index));
    setPostImagePositions(prev => prev.filter((_, i) => i !== index));
  }

  function startPhotoOrderDrag(event, mode, index) {
    event.stopPropagation();
    photoOrderDragRef.current = { mode, index };
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(index));
    }
  }

  function reorderPostPhoto(mode, targetIndex) {
    const drag = photoOrderDragRef.current;
    if (!drag || drag.mode !== mode || drag.index === targetIndex) return;
    const imageSetter = mode === "edit" ? setEditPostImages : setPostImages;
    const positionSetter = mode === "edit" ? setEditPostImagePositions : setPostImagePositions;
    imageSetter(previous => {
      const next = [...previous];
      const [moved] = next.splice(drag.index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    positionSetter(previous => {
      const next = [...previous];
      const [moved] = next.splice(drag.index, 1);
      next.splice(targetIndex, 0, moved || { x: 50, y: 50 });
      return next;
    });
    if (mode === "edit") setEditPostImage(previous => previous);
    photoOrderDragRef.current = null;
  }

  function updateImagePosition(mode, index, x, y) {
    const setter = mode === "edit" ? setEditPostImagePositions : setPostImagePositions;
    setter(prev => {
      const next = [...prev];
      next[index] = { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
      return next;
    });
  }

  function startImagePositionDrag(event, mode, index) {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const position = (mode === "edit" ? editPostImagePositions : postImagePositions)[index] || { x: 50, y: 50 };
    imagePositionDragRef.current = {
      mode, index, startX: event.clientX, startY: event.clientY,
      startPositionX: position.x ?? 50, startPositionY: position.y ?? 50,
      width: event.currentTarget.getBoundingClientRect().width,
      height: event.currentTarget.getBoundingClientRect().height
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function moveImagePositionDrag(event) {
    const drag = imagePositionDragRef.current;
    if (!drag) return;
    const x = drag.startPositionX - ((event.clientX - drag.startX) / Math.max(1, drag.width)) * 100;
    const y = drag.startPositionY - ((event.clientY - drag.startY) / Math.max(1, drag.height)) * 100;
    updateImagePosition(drag.mode, drag.index, x, y);
  }

  function stopImagePositionDrag() {
    imagePositionDragRef.current = null;
  }
function startEditPost(post) {
  const existingImages = (Array.isArray(post.images) && post.images.length)
    ? post.images
    : (post.image ? [post.image] : []);
  setEditingPost(post);
  setEditPostText(post.text || "");
  setEditPostImages(existingImages.slice(0, 20));
  setEditPostImagePositions(existingImages.slice(0, 20).map((_, index) => post.imagePositions?.[index] || { x: 50, y: 50 }));
  setEditPostImage(existingImages[0] || "");
  setOpenPostMenu(null);
}

function removeEditPostImage(index) {
  setEditPostImages(prev => {
    const next = prev.filter((_, i) => i !== index);
    setEditPostImage(next[0] || "");
    return next;
  });
  setEditPostImagePositions(prev => prev.filter((_, i) => i !== index));
}

function saveEditedPost(event) {
  event.preventDefault();
  const images = editPostImages.slice(0, 20);
  if (!editPostText.trim() && !images.length) {
    return notify("Post cannot be empty.");
  }

  setPosts(prev => prev.map(post =>
    post.id === editingPost.id
      ? { ...post, text: editPostText.trim(), images, image: images[0] || "", imagePositions: editPostImagePositions.slice(0, images.length) }
      : post
  ));

  setEditingPost(null);
  setEditPostImage("");
  setEditPostImages([]);
  setEditPostImagePositions([]);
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

async function handleEditPostImage(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = "";
  if (!files.length) return;
  const remaining = 20 - editPostImages.length;
  if (remaining <= 0) return notify("You can upload up to 20 photos in one post.");
  if (files.length > remaining) return notify(`You can add only ${remaining} more photo(s). Maximum 20 photos per post.`);
  if (files.some(file => !file.type.startsWith("image/"))) return notify("Please choose image files only.");
  if (files.some(file => file.size > 3 * 1024 * 1024)) return notify("Each photo must be smaller than 3 MB.");

  try {
    const compressed = await Promise.all(files.map(file => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Image could not be read."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file."));
        img.onload = () => {
          const maxSide = 1600;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.76));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    })));
    setEditPostImages(prev => {
      const next = [...prev, ...compressed].slice(0, 20);
      setEditPostImage(next[0] || "");
      return next;
    });
    setEditPostImagePositions(prev => [...prev, ...compressed.map(() => ({ x: 50, y: 50 }))].slice(0, 20));
  } catch {
    notify("Some photos could not be added. Please try again.");
  }
}

async function handleServiceImages(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = "";
  if (!files.length) return;

  const currentImages = serviceForm.images || [];
  const remaining = 5 - currentImages.length;
  if (remaining <= 0) return notify("You can upload up to 5 photos for one service.");
  if (files.length > remaining) return notify(`You can add only ${remaining} more photo(s). Maximum 5 photos per service.`);

  const validFiles = files.filter(file => file.type.startsWith("image/"));
  if (validFiles.length !== files.length) return notify("Please select image files only.");
  if (validFiles.some(file => file.size > 5 * 1024 * 1024)) {
    return notify("Each image must be smaller than 5 MB.");
  }

  try {
    const compressedImages = await Promise.all(validFiles.map(file => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Image could not be read."));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("Invalid image file."));
        image.onload = () => {
          const maxSide = 1200;
          const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext("2d");
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    })));

    setServiceForm(prev => ({ ...prev, images: [...(prev.images || []), ...compressedImages].slice(0, 5) }));
    notify(`${compressedImages.length} service photo(s) added.`);
  } catch {
    notify("Some images could not be uploaded. Please try again.");
  }
}

function removeServiceImage(index) {
  setServiceForm(prev => ({ ...prev, images: (prev.images || []).filter((_, imageIndex) => imageIndex !== index) }));
}

function startServicePhotoOrderDrag(event, index) {
  event.stopPropagation();
  servicePhotoOrderDragRef.current = { index };
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  }
}

function reorderServicePhoto(targetIndex) {
  const drag = servicePhotoOrderDragRef.current;
  if (!drag || drag.index === targetIndex) return;
  setServiceForm(prev => {
    const nextImages = [...(prev.images || [])];
    const [movedImage] = nextImages.splice(drag.index, 1);
    nextImages.splice(targetIndex, 0, movedImage);
    return { ...prev, images: nextImages };
  });
  servicePhotoOrderDragRef.current = null;
}

function openServiceImageCrop(index) {
  setServiceCropIndex(index);
  setServiceCropZoom(1);
  setServiceCropX(0);
  setServiceCropY(0);
}

function applyServiceImageCrop() {
  const source = serviceForm.images?.[serviceCropIndex];
  if (!source) return;

  const image = new Image();
  image.onerror = () => notify("This image could not be cropped. Please try another photo.");
  image.onload = () => {
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const cropSide = side / serviceCropZoom;
    const extraX = image.naturalWidth - cropSide;
    const extraY = image.naturalHeight - cropSide;
    const sx = Math.max(0, Math.min(extraX, extraX / 2 + (extraX * serviceCropX) / 200));
    const sy = Math.max(0, Math.min(extraY, extraY / 2 + (extraY * serviceCropY) / 200));
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1200;
    const context = canvas.getContext("2d");
    if (!context) return notify("Image editor is not available in this browser.");
    context.drawImage(image, sx, sy, cropSide, cropSide, 0, 0, 1200, 1200);
    const croppedImage = canvas.toDataURL("image/jpeg", 0.88);
    setServiceForm(prev => ({
      ...prev,
      images: (prev.images || []).map((item, index) => index === serviceCropIndex ? croppedImage : item)
    }));
    setServiceCropIndex(null);
    notify("Service photo cropped successfully.");
  };
  image.src = source;
}

function openServiceEditor(serviceId) {
  const service = services.find(item => String(item.id) === String(serviceId));
  if (!service) return;

  setEditingServiceId(service.id);
  setServiceForm({
    title: service.title || "",
    category: service.category || "Home services",
    price: String(service.price ?? ""),
    city: service.city || "",
    description: service.description || "",
    images: service.images?.length ? service.images : (service.image ? [service.image] : [])
  });
  setShowService(true);
}

function openNewServiceForm() {
  setEditingServiceId(null);
  setServiceForm({ title: "", category: "Home services", price: "", city: "", description: "", images: [] });
  setShowService(true);
}

function publishService(event) {
  event.preventDefault();

  if (!serviceForm.title.trim() || !serviceForm.price || !serviceForm.city.trim()) {
    return notify("Please complete the service name, price and city.");
  }

  if (editingServiceId) {
    setServices(prev => {
      const updatedServices = prev.map(item =>
        String(item.id) === String(editingServiceId)
          ? {
              ...item,
              ...serviceForm,
              title: serviceForm.title.trim(),
              city: serviceForm.city.trim(),
              description: serviceForm.description.trim(),
              price: Number(serviceForm.price),
              images: serviceForm.images || [],
              image: serviceForm.images?.[0] || "",
              updatedAt: Date.now()
            }
          : item
      );
      writeStore(STORAGE.services, updatedServices);
      return updatedServices;
    });
    notify("Your service listing has been updated.");
  } else {
    const newService = {
      id: crypto.randomUUID(),
      ...serviceForm,
      title: serviceForm.title.trim(),
      city: serviceForm.city.trim(),
      description: serviceForm.description.trim(),
      provider: currentUser.name,
      providerId: currentUser.id,
      providerEmail: currentUser.email,
      price: Number(serviceForm.price),
      rating: 0,
      images: serviceForm.images || [],
      image: serviceForm.images?.[0] || "",
      status: "active",
      createdAt: Date.now()
    };

    setServices(prev => {
      const updatedServices = [newService, ...prev];
      writeStore(STORAGE.services, updatedServices);
      return updatedServices;
    });
    notify("Your service listing has been published.");
  }

  setServiceForm({ title: "", category: "Home services", price: "", city: "", description: "", images: [] });
  setEditingServiceId(null);
  setShowService(false);
}

  function requestBooking(service) {
    if (service.provider === currentUser.name) return notify("You cannot book your own listing.");
    setBookingAddressForm({ address: "", landmark: "", phone: currentUser?.phone || "", latitude: null, longitude: null });
    setBookingLocationStatus("");
    setBookingService(service);
  }

  function captureBookingLocation() {
    if (!navigator.geolocation) {
      setBookingLocationStatus(tx("Location is not supported by this browser. Enter your address manually.", "इस ब्राउज़र में लोकेशन सपोर्ट नहीं है। पता खुद भरें।", "આ બ્રાઉઝરમાં લોકેશન સપોર્ટ નથી. સરનામું જાતે લખો."));
      return;
    }
    setBookingLocationStatus(tx("Requesting location permission...", "लोकेशन की अनुमति मांगी जा रही है...", "લોકેશનની પરવાનગી માંગવામાં આવી રહી છે..."));
    navigator.geolocation.getCurrentPosition(
      position => {
        setBookingAddressForm(prev => ({ ...prev, latitude: position.coords.latitude, longitude: position.coords.longitude }));
        setBookingLocationStatus(tx("Location captured. Please also enter your full house address.", "लोकेशन मिल गई। कृपया घर का पूरा पता भी भरें।", "લોકેશન મળી ગઈ. કૃપા કરીને ઘરનું પૂરું સરનામું પણ લખો."));
      },
      () => setBookingLocationStatus(tx("Location permission was not granted. Please enter your address manually.", "लोकेशन की अनुमति नहीं मिली। कृपया पता खुद भरें।", "લોકેશનની પરવાનગી મળી નથી. કૃપા કરીને સરનામું જાતે લખો.")),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }
  
function confirmBooking(event) {
  event.preventDefault();
  if (!bookingService) return;
  if (!bookingAddressForm.address.trim() || !bookingAddressForm.phone.trim()) {
    return notify(tx("Please enter your complete home address and contact number.", "कृपया घर का पूरा पता और संपर्क नंबर भरें।", "કૃપા કરીને ઘરનું પૂરું સરનામું અને સંપર્ક નંબર લખો."));
  }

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
    city: currentUser.city || bookingService.city || "",
    customerAddress: bookingAddressForm.address.trim(),
    customerLandmark: bookingAddressForm.landmark.trim(),
    customerPhone: bookingAddressForm.phone.trim(),
    customerLatitude: bookingAddressForm.latitude,
    customerLongitude: bookingAddressForm.longitude,
    price: bookingService.price ?? "",
    description: bookingService.description || "",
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


function saveBookingReview(id, rating, description) {
  const booking = bookings.find(item => String(item.id) === String(id));
  if (!booking || booking.status !== "Completed" || booking.review) return;
  const cleanDescription = String(description || "").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !cleanDescription) {
    notify(tx("Please select a rating and write your feedback.", "कृपया रेटिंग चुनें और अपना फीडबैक लिखें।", "કૃપા કરીને રેટિંગ પસંદ કરો અને તમારો પ્રતિસાદ લખો."));
    return;
  }
  const reviewCreatedAt = new Date().toISOString();
  setBookings(prev => prev.map(item => String(item.id) === String(id) ? {
    ...item,
    review: {
      rating,
      description: cleanDescription,
      customer: item.customer || currentUser?.name || "Customer",
      customerEmail: item.customerEmail || currentUser?.email || "",
      createdAt: reviewCreatedAt,
      hidden: false
    }
  } : item));

  // Notify the service provider as soon as a customer submits feedback.
  const providerUser = users.find(user =>
    (booking.providerEmail && String(user.email || "").toLowerCase() === String(booking.providerEmail).toLowerCase()) ||
    String(user.name || "").trim().toLowerCase() === String(booking.provider || "").trim().toLowerCase()
  );
  const feedbackMessage = `${booking.title || "Your service"} received a ${rating}-star review from ${booking.customer || currentUser?.name || "a customer"}.`;
  if (providerUser && String(providerUser.id) !== String(currentUser?.id)) {
    addNotification(
      providerUser.id,
      tx("New Service Feedback", "नई सर्विस प्रतिक्रिया", "નવો સર્વિસ પ્રતિસાદ"),
      feedbackMessage,
      "review",
      "My bookings",
      null,
      { bookingId: booking.id, rating }
    );
  }

  // Also notify administrators so they can review or moderate submitted feedback.
  users.filter(user => user.role === "admin" && String(user.id) !== String(currentUser?.id) && String(user.id) !== String(providerUser?.id || ""))
    .forEach(adminUser => addNotification(
      adminUser.id,
      tx("New Service Feedback", "नई सर्विस प्रतिक्रिया", "નવો સર્વિસ પ્રતિસાદ"),
      feedbackMessage,
      "review",
      "My bookings",
      null,
      { bookingId: booking.id, rating }
    ));

  notify(tx("Thank you! Your review has been submitted.", "धन्यवाद! आपका रिव्यू सबमिट हो गया।", "આભાર! તમારો રિવ્યૂ સબમિટ થયો."));
}

function moderateBookingReview(id, hidden) {
  setBookings(prev => prev.map(item => String(item.id) === String(id) && item.review
    ? { ...item, review: { ...item.review, hidden: Boolean(hidden), moderatedAt: new Date().toISOString() } }
    : item));
  notify(hidden ? "Review hidden from public view." : "Review restored.");
}


function updateBooking(id, status) {
  const booking = bookings.find(item => item.id === id);

  if (!booking) return;

  const changedAt = new Date().toISOString();

  setBookings(prev =>
    prev.map(item => {
      if (item.id !== id) return item;

      const previousHistory = Array.isArray(item.statusHistory)
        && item.statusHistory.length
        ? item.statusHistory
        : [{
            status: item.status || "Requested",
            at: item.createdAt || changedAt
          }];

      return {
        ...item,
        status,
        statusUpdatedAt: changedAt,
        statusHistory: [
          ...previousHistory,
          {
            status,
            at: changedAt,
            changedBy: currentUser?.name || "Member"
          }
        ]
      };
    })
  );

  // Notify the other person involved in the booking.
  const isCustomerAction =
    currentUser?.email === booking.customerEmail;

  const recipient = isCustomerAction
    ? users.find(user =>
        (booking.providerEmail && user.email === booking.providerEmail) ||
        user.name === booking.provider
      )
    : users.find(user => user.email === booking.customerEmail);

  if (recipient && String(recipient.id) !== String(currentUser?.id)) {
    addNotification(
      recipient.id,
      tx("Booking Update", "बुकिंग अपडेट", "બુકિંગ અપડેટ"),
      `${booking.title} - ${status}`,
      "booking",
      "My bookings"
    );
  }

  const message = {
    Accepted: tx("Booking accepted.", "बुकिंग स्वीकार कर ली गई।", "બુકિંગ સ્વીકારાયું."),
    Declined: tx("Booking declined.", "बुकिंग अस्वीकार कर दी गई।", "બુકિંગ નકારાયું."),
    Completed: tx("Booking marked as completed.", "बुकिंग पूरी हुई मार्क कर दी गई।", "બુકિંગ પૂર્ણ થયું."),
    Cancelled: tx("Booking request cancelled.", "बुकिंग अनुरोध रद्द कर दिया गया।", "બુકિંગ વિનંતી રદ થઈ."),
    Requested: tx("Booking requested.", "बुकिंग अनुरोध किया गया।", "બુકિંગ વિનંતી કરાઈ.")
  };

  notify(message[status] || `Booking ${status.toLowerCase()}.`);
}


if (!currentUser) {
  if (!showPublicAuth) {
    return (
      <LandingPage
        onChooseRole={(role, mode = "login") => {
          setSelectedAuthRole(role);
          setAuthMode(mode);
          setAuthError("");
          setAuthForm({
            name: "",
            username: "",
            email: "",
            password: "",
            password2: "",
            role: role === "services" ? "services" : "user",
            city: ""
          });
          setShowPublicAuth(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <AuthScreen
      mode={authMode}
      role={selectedAuthRole}
      onBack={() => {
        setShowPublicAuth(false);
        setAuthError("");
        setAuthMode("login");
      }}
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
      { label: "Analytics", title: "Analytics", icon: Activity },
      { label: "Work moderation", title: t("workModeration"), icon: BriefcaseBusiness },
      { label: "Post moderation", title: "Post moderation", icon: ShieldCheck },
      { label: "Bookings", title: t("bookings"), icon: FileText }
    ]
  : isProvider
    ? [
        { label: "Overview", title: t("overview"), icon: Home },
        { label: "Discover work & services", title: t("discoverWorkServices"), icon: Compass },
        { label: "My work listings", title: t("myWorkListings"), icon: BriefcaseBusiness },
        { label: "Community", title: t("community"), icon: Users },
        { label: "Messages", title: tx("Messages", "संदेश", "સંદેશા"), icon: MessageSquareText },
        { label: "Search", title: tx("Search", "खोजें", "શોધો"), icon: Search},
       { label: "My bookings", title: t("myBookings"), icon: FileText },
        { label: "Profile", title: t("profile"), icon: CircleUserRound }
      ]
    : [
        { label: "Overview", title: t("overview"), icon: Home },
        { label: "Community", title: t("community"), icon: Users },
        { label: "Messages", title: tx("Messages", "संदेश", "સંદેશા"), icon: MessageSquareText },
        {label: "Search",title: tx("Search", "खोजें", "શોધો"), icon: Search},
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
              "Search": tx("Search", "खोजें", "શોધો"),
              "Messages": tx("Messages", "संदेश", "સંદેશા"),
              "My bookings": t("bookings"),
              "Profile": t("profile"),
              "User management": tx("User management", "यूज़र मैनेजमेंट", "યુઝર મેનેજમેન્ટ"),
              "Analytics": tx("Analytics", "एनालिटिक्स", "એનાલિટિક્સ"),
              "Work moderation": tx("Work moderation", "वर्क मॉडरेशन", "વર્ક મોડરેશન"),
              "Post moderation": tx("Post moderation", "पोस्ट मॉडरेशन", "પોસ્ટ મૉડરેશન"), 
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

        <button
          type="button"
          onClick={() => setShowNotificationSettings(prev => !prev)}
          className="notification-settings-btn"
        >
          <Settings size={16} />
          {tx("Settings", "सेटिंग्स", "સેટિંગ્સ")}
        </button>

        <button onClick={markAllNotificationsRead}>
          {tx("Mark all read", "सभी पढ़े हुए करें", "બધાને વાંચેલા તરીકે ચિહ્નિત કરો")}
        </button>
      </div>

<div className="notification-settings">
  {showNotificationSettings && (
    <>
      <h4>{tx("Notification Settings", "नोटिफिकेशन सेटिंग्स", "નોટિફિકેશન સેટિંગ્સ")}</h4>

      {[
        ["like", "Like Notifications", "लाइक नोटिफिकेशन", "લાઈક નોટિફિકેશન"],
        ["comment", "Comment Notifications", "कमेंट नोटिफिकेशन", "કમેન્ટ નોટિફિકેશન"],
        ["follow", "Follow Notifications", "फॉलो नोटिफिकेशन", "ફોલો નોટિફિકેશન"],
        ["booking", "Booking Notifications", "बुकिंग नोटिफिकेशन", "બુકિંગ નોટિફિકેશન"],
        ["review", "Feedback Notifications", "फीडबैक नोटिफिकेशन", "ફીડબેક નોટિફિકેશન"]
      ].map(([type, en, hi, gu]) => (
        <label key={type} style={{display:"flex", justifyContent:"space-between", padding:"10px 14px"}}>
          <span>{tx(en, hi, gu)}</span>
          <input
            type="checkbox"
            checked={notificationSettings[String(currentUser.id)]?.[type] !== false}
            onChange={e => {
              setNotificationSettings(prev => ({
                ...prev,
                [String(currentUser.id)]: {
                  like: true,
                  comment: true,
                  follow: true,
                  booking: true,
                  ...(prev[String(currentUser.id)] || {}),
                  [type]: e.target.checked
                }
              }));
            }}
          />
        </label>
      ))}
    </>
  )}
</div>

      <div className="notification-list">
        {notifications
          .filter(item =>
            String(item.recipientId) === String(currentUser.id)
          )
          .map(item => (
           <div
  key={item.id}
  role="button"
  tabIndex={0}
  className={`notification-item ${item.read ? "read" : "unread"}`}
  onKeyDown={event => {
    if (
      event.target === event.currentTarget &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      markNotificationRead(item.id);
      setNotificationsOpen(false);
      if (item.type === "follow" && item.actorId) {
        setViewedProfileId(item.actorId);
        navigate("Profile");
        return;
      }
      if (item.postId) setSharedPostId(item.postId);
      navigate(item.page || "Overview");
    }
  }}
              onClick={() => {
                markNotificationRead(item.id);
                setNotificationsOpen(false);

                // Follow notification: open follower's profile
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
            : item.title === "New Service Feedback"
              ? tx("New Service Feedback", "नई सर्विस प्रतिक्रिया", "નવો સર્વિસ પ્રતિસાદ")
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
<button
  type="button"
  className="notification-delete-button"
  onClick={event => {
    event.stopPropagation();
    deleteNotification(item.id);
  }}
>
  {tx("Delete", "हटाएं", "દૂર કરો")}
</button>
              {!item.read && (
                <span className="notification-unread-dot" />
              )}
            </div>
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
  <button type="button" onClick={clearAllNotifications}>
    {tx(
      "Clear all notifications",
      "सभी सूचनाएं हटाएं",
      "બધી સૂચનાઓ દૂર કરો"
    )}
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
      onList={openNewServiceForm}
      onBook={requestBooking}
    />
  )}

  {page === "Community" && (
  <Community
    users={users}
    onOpenProfile={openMemberProfile}
    onToggleFollow={toggleFollow}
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
      bookings={bookings.filter(item => item.provider === currentUser.name)}
      onAdd={openNewServiceForm}
      onEdit={openServiceEditor}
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
      onReview={saveBookingReview}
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

  {page === "Messages" && (
    <MessagesPage users={users} currentUser={currentUser} onOpenProfile={openMemberProfile} />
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
      onEditPost={startEditPost}
      onTogglePostSetting={togglePostSetting}
      onArchivePost={archivePost}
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
         onBlock={(id, blocked) => {
        setUsers(prev =>
          prev.map(item =>
            item.id === id ? { ...item, blocked } : item
          )
        );

        notify(
          blocked
            ? "User account blocked."
            : "User account unblocked."
        );
      }} />
  )}

  {page === "Analytics" && (
    <AdminAnalytics users={users} services={services} posts={posts} bookings={bookings} />
  )}

  {page === "Work moderation" && (
    <ServiceModeration
      services={services}
      bookings={bookings}
      onModerateReview={moderateBookingReview}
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
      onReport={(id, reported) => {
        setServices(prev =>
          prev.map(item => item.id === id ? { ...item, reported } : item)
        );
        notify(reported ? "Service marked as reported." : "Service report cleared.");
      }}
    />
  )}


{page === "Post moderation" && (
  <PostModeration
    posts={posts}
    onRemove={id => {
      setPosts(prev =>
        prev.map(post =>
          post.id === id
            ? { ...post, moderationRemoved: true }
            : post
        )
      );

      notify(tx(
        "Post removed successfully.",
        "पोस्ट हटा दी गई।",
        "પોસ્ટ દૂર કરવામાં આવી."
      ));
    }}
    onRestore={id => {
      setPosts(prev =>
        prev.map(post =>
          post.id === id
            ? { ...post, moderationRemoved: false }
            : post
        )
      );

      notify(tx(
        "Post restored successfully.",
        "पोस्ट वापस आ गई।",
        "પોસ્ટ પાછી આવી ગઈ."
      ));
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
    "Search": tx("Search", "खोजें", "શોધો"),
    "Messages": tx("Messages", "संदेश", "સંદેશા"),
    "Discover work & services": t("discover"),
    "My bookings": t("bookings"),
    "Profile": t("profile"),
    "My work listings": t("myWork"),
    "User management": t("users"),
    "Analytics": tx("Analytics", "एनालिटिक्स", "એનાલિટિક્સ"),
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
    onClose={() => { setEditingPost(null); setEditPostImages([]); setEditPostImagePositions([]); }}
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
          {tx("Add / change photos", "फोटो जोड़ें / बदलें", "ફોટા ઉમેરો / બદલો")}
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleEditPostImage}
          disabled={editPostImages.length >= 20}
        />
      </label>

      {editPostImages.length > 0 && (
        <div className="post-multi-image-preview">
          <p className="post-image-drag-instruction">Select any photo and drag it to adjust its position. Each photo is adjusted separately.</p>
          {editPostImages.map((src, index) => (
            <div className="post-image-edit-card" key={`edit-${index}-${src.slice(0, 24)}`} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); reorderPostPhoto("edit", index); }}>
              <span className="post-photo-reorder-handle" draggable="true" onDragStart={event => startPhotoOrderDrag(event, "edit", index)} onDragEnd={() => { photoOrderDragRef.current = null; }} title="Drag to change photo order">⠿ Drag to reorder</span>
            <div
                className="post-multi-image-item post-image-draggable"
                onPointerDown={event => startImagePositionDrag(event, "edit", index)}
                onPointerMove={moveImagePositionDrag}
                onPointerUp={stopImagePositionDrag}
                onPointerCancel={stopImagePositionDrag}
                onLostPointerCapture={stopImagePositionDrag}
                title="Drag photo to adjust its position"
              >
                <img src={src} alt={`Post photo ${index + 1}`} draggable="false" style={{ objectPosition: `${editPostImagePositions[index]?.x ?? 50}% ${editPostImagePositions[index]?.y ?? 50}%` }} />
                <span className="post-image-drag-hint">Drag to move</span>
                <button type="button" onPointerDown={event => event.stopPropagation()} onClick={() => removeEditPostImage(index)} aria-label={`Remove photo ${index + 1}`}>
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
          <span className="post-photo-count">{editPostImages.length}/20 photos</span>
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
      setPostImages([]);
      setPostImagePositions([]);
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
          multiple
          onChange={handlePostImage}
          disabled={postImages.length >= 20}
        />
      </label>

      {postImages.length > 0 && (
        <div className="post-multi-image-preview">
          <p className="post-image-drag-instruction">Select any photo and drag it to adjust its position. Each photo is adjusted separately.</p>
          {postImages.map((src, index) => (
            <div className="post-image-edit-card" key={`${index}-${src.slice(0, 24)}`} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); reorderPostPhoto("create", index); }}>
              <span className="post-photo-reorder-handle" draggable="true" onDragStart={event => startPhotoOrderDrag(event, "create", index)} onDragEnd={() => { photoOrderDragRef.current = null; }} title="Drag to change photo order">⠿ Drag to reorder</span>
              <div
                className="post-multi-image-item post-image-draggable"
                onPointerDown={event => startImagePositionDrag(event, "create", index)}
                onPointerMove={moveImagePositionDrag}
                onPointerUp={stopImagePositionDrag}
                onPointerCancel={stopImagePositionDrag}
                onLostPointerCapture={stopImagePositionDrag}
                title="Drag photo to adjust its position"
              >
                <img src={src} alt={`Post photo ${index + 1}`} draggable="false" style={{ objectPosition: `${postImagePositions[index]?.x ?? 50}% ${postImagePositions[index]?.y ?? 50}%` }} />
                <span className="post-image-drag-hint">Drag to move</span>
                <button type="button" onPointerDown={event => event.stopPropagation()} onClick={() => removePostImage(index)} aria-label={`Remove photo ${index + 1}`}>
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
          <span className="post-photo-count">{postImages.length}/20 photos</span>
        </div>
      )}

      <p className="form-hint">
        {tx(
          "Add up to 20 photos. Each photo can be up to 3 MB. Text-only posts are also supported.",
          "अधिकतम 20 फोटो जोड़ें। हर फोटो 3 MB तक हो सकती है। बिना फोटो के भी पोस्ट कर सकते हैं।",
          "વધુમાં વધુ 20 ફોટા ઉમેરો. દરેક ફોટો 3 MB સુધીનો હોઈ શકે છે. ફોટા વગર પણ પોસ્ટ કરી શકો છો."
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
    title={editingServiceId
      ? tx("Edit service listing", "सर्विस लिस्टिंग अपडेट करें", "સર્વિસ લિસ્ટિંગ અપડેટ કરો")
      : tx("Create a service listing", "नई सर्विस लिस्टिंग बनाएं", "નવી સર્વિસ લિસ્ટિંગ બનાવો")}
    onClose={() => { setShowService(false); setEditingServiceId(null); }}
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
        {tx("Service photos", "सर्विस की तस्वीरें", "સર્વિસના ફોટા")}
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleServiceImages}
        />
        <small style={{ display: "block", marginTop: 6, color: "var(--muted, #71817c)" }}>
          {tx("Add up to 5 photos. Drag each photo to adjust its position, or use its handle to reorder.", "अधिकतम 5 फोटो जोड़ें। हर फोटो को drag करके position सेट करें या handle से उसका क्रम बदलें।", "વધુમાં વધુ 5 ફોટા ઉમેરો. દરેક ફોટો drag કરીને position ગોઠવો અથવા handleથી ક્રમ બદલો.")}
        </small>
      </label>

      {(serviceForm.images || []).length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(92px, 1fr))", gap: 10 }}>
          {(serviceForm.images || []).map((image, index) => (
            <div key={`${index}-${image.slice(0, 24)}`} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); reorderServicePhoto(index); }} style={{ position: "relative", minWidth: 0, padding: 5, border: "1px solid var(--border, #dce7e2)", borderRadius: 11, background: "var(--surface, #fff)" }}>
              <button type="button" draggable="true" onDragStart={event => startServicePhotoOrderDrag(event, index)} onDragEnd={() => { servicePhotoOrderDragRef.current = null; }} title="Drag to reorder photos" style={{ width: "100%", marginBottom: 5, padding: "5px 4px", border: "1px dashed var(--green, #087f68)", borderRadius: 7, background: "var(--green-soft, #e9f5f0)", color: "var(--green, #087f68)", cursor: "grab", fontSize: 11, fontWeight: 700 }}>⠿ Drag to reorder · {index + 1}</button>
              <img src={image} alt={`Service preview ${index + 1}`} draggable="false" style={{ width: "100%", height: 88, objectFit: "cover", borderRadius: 8, border: "1px solid var(--border, #dce7e2)" }} />
              <button type="button" onClick={() => removeServiceImage(index)} aria-label="Remove service photo" style={{ position: "absolute", top: 42, right: 9, width: 25, height: 25, border: 0, borderRadius: "50%", background: "#fff", color: "#b42318", cursor: "pointer", fontWeight: 700 }}>×</button>
              <button type="button" onClick={() => openServiceImageCrop(index)} style={{ width: "100%", marginTop: 6, padding: "6px 8px", border: "1px solid var(--green, #087f68)", borderRadius: 7, background: "var(--green-soft, #e9f5f0)", color: "var(--green, #087f68)", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Select / Crop</button>
            </div>
          ))}
        </div>
      )}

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
        {editingServiceId
          ? tx("Save changes", "बदलाव सेव करें", "ફેરફારો સેવ કરો")
          : tx("Publish service", "सर्विस प्रकाशित करें", "સર્વિસ પ્રકાશિત કરો")}
      </button>
    </form>
  </Modal>
)}

{/* Service Image Preview and Crop Modal */}
{serviceCropIndex !== null && serviceForm.images?.[serviceCropIndex] && (
  <Modal
    title={tx("Preview and crop photo", "फोटो प्रीव्यू और क्रॉप करें", "ફોટો પ્રિવ્યૂ અને ક્રોપ કરો")}
    onClose={() => setServiceCropIndex(null)}
  >
    <div className="modal-form" style={{ gap: 14 }}>
      <p style={{ margin: 0, color: "var(--muted, #71817c)", fontSize: 13 }}>
        {tx("Adjust zoom and position, then apply the square crop.", "Zoom और position सेट करें, फिर square crop लागू करें।", "Zoom અને position ગોઠવો, પછી square crop લાગુ કરો.")}
      </p>
      <div
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          serviceCropDragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, cropX: serviceCropX, cropY: serviceCropY, width: event.currentTarget.getBoundingClientRect().width, height: event.currentTarget.getBoundingClientRect().height };
        }}
        onPointerMove={event => {
          const drag = serviceCropDragRef.current;
          if (!drag || drag.pointerId !== event.pointerId) return;
          setServiceCropX(Math.max(-100, Math.min(100, drag.cropX + ((event.clientX - drag.startX) / Math.max(1, drag.width)) * 200)));
          setServiceCropY(Math.max(-100, Math.min(100, drag.cropY + ((event.clientY - drag.startY) / Math.max(1, drag.height)) * 200)));
        }}
        onPointerUp={() => { serviceCropDragRef.current = null; }}
        onPointerCancel={() => { serviceCropDragRef.current = null; }}
        style={{ width: "100%", maxWidth: 360, aspectRatio: "1 / 1", margin: "0 auto", overflow: "hidden", borderRadius: 14, background: "#101817", border: "1px solid var(--border, #dce7e2)", cursor: "grab", touchAction: "none", userSelect: "none" }}
        title={tx("Drag the photo to move it", "फोटो को खींचकर position बदलें", "ફોટો ખેંચીને તેની સ્થિતિ બદલો")}
      >
        <img
          src={serviceForm.images[serviceCropIndex]}
          alt="Service photo crop preview"
          draggable="false"
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${50 + serviceCropX / 2}% ${50 + serviceCropY / 2}%`, transform: `scale(${serviceCropZoom})`, display: "block", pointerEvents: "none" }}
        />
      </div>
      <p style={{ margin: "-6px 0 0", textAlign: "center", color: "var(--muted, #71817c)", fontSize: 12 }}>{tx("Click and hold the photo, then drag left, right, up or down.", "फोटो पर mouse दबाकर रखें और left, right, up या down drag करें।", "ફોટો પર mouse દબાવી રાખો અને left, right, up અથવા down drag કરો.")}</p>
      <label>
        <span style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <span>{tx("Zoom", "ज़ूम", "ઝૂમ")}</span><strong>{serviceCropZoom.toFixed(1)}×</strong>
        </span>
        <input type="range" min="1" max="3" step="0.1" value={serviceCropZoom} onChange={e => setServiceCropZoom(Number(e.target.value))} />
      </label>
      <label>
        {tx("Horizontal position", "आड़ी position", "આડી સ્થિતિ")}
        <input type="range" min="-100" max="100" step="1" value={serviceCropX} onChange={e => setServiceCropX(Number(e.target.value))} />
      </label>
      <label>
        {tx("Vertical position", "खड़ी position", "ઊભી સ્થિતિ")}
        <input type="range" min="-100" max="100" step="1" value={serviceCropY} onChange={e => setServiceCropY(Number(e.target.value))} />
      </label>
      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" className="secondary-button" style={{ flex: 1 }} onClick={() => { setServiceCropZoom(1); setServiceCropX(0); setServiceCropY(0); }}>
          {tx("Reset", "रीसेट", "રીસેટ")}
        </button>
        <button type="button" className="primary-button" style={{ flex: 1 }} onClick={applyServiceImageCrop}>
          {tx("Apply crop", "क्रॉप लागू करें", "ક્રોપ લાગુ કરો")}
        </button>
      </div>
    </div>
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
      <div className="form-field">
        <label>{tx("Your home address *", "आपके घर का पता *", "તમારું ઘરનું સરનામું *")}</label>
        <textarea
          required
          rows={3}
          value={bookingAddressForm.address}
          onChange={event => setBookingAddressForm(prev => ({ ...prev, address: event.target.value }))}
          placeholder={tx("House / Flat no., street, area, city, state, PIN code", "मकान / फ्लैट नंबर, सड़क, एरिया, शहर, राज्य, पिन कोड", "મકાન / ફ્લેટ નંબર, રસ્તો, વિસ્તાર, શહેર, રાજ્ય, પિન કોડ")}
        />
      </div>
      <div className="form-field">
        <label>{tx("Landmark (optional)", "लैंडमार्क (वैकल्पिक)", "લેન્ડમાર્ક (વૈકલ્પિક)")}</label>
        <input value={bookingAddressForm.landmark} onChange={event => setBookingAddressForm(prev => ({ ...prev, landmark: event.target.value }))} placeholder={tx("Nearby school, shop or building", "पास का स्कूल, दुकान या बिल्डिंग", "નજીકની શાળા, દુકાન અથવા બિલ્ડિંગ")} />
      </div>
      <div className="form-field">
        <label>{tx("Contact number *", "संपर्क नंबर *", "સંપર્ક નંબર *")}</label>
        <input type="tel" required value={bookingAddressForm.phone} onChange={event => setBookingAddressForm(prev => ({ ...prev, phone: event.target.value }))} placeholder={tx("Your phone number", "आपका फोन नंबर", "તમારો ફોન નંબર")} />
      </div>
      <button type="button" className="subtle-button" onClick={captureBookingLocation}>
        <MapPin size={16} /> {tx("Use my current location (optional)", "मेरी वर्तमान लोकेशन लें (वैकल्पिक)", "મારું વર્તમાન લોકેશન લો (વૈકલ્પિક)")}
      </button>
      {bookingLocationStatus && <p className="form-hint">{bookingLocationStatus}</p>}
      <p className="form-hint">
        {tx(
          "Your address and contact number will be shared with the assigned service provider and ApanaSphere admin for this booking only. Payment is not collected in this demo.",
          "आपका पता और संपर्क नंबर केवल इस बुकिंग के लिए संबंधित सर्विस प्रोवाइडर और ApanaSphere एडमिन के साथ साझा होगा। इस डेमो में भुगतान नहीं लिया जाएगा।",
          "તમારું સરનામું અને સંપર્ક નંબર ફક્ત આ બુકિંગ માટે સંબંધિત સર્વિસ પ્રોવાઇડર અને ApanaSphere એડમિન સાથે શેર થશે. આ ડેમોમાં ચુકવણી લેવામાં આવતી નથી."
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


function LandingPage({ onChooseRole }) {
  const { language } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  const copy = language === "hi" ? {
    navFeatures: "विशेषताएँ", navAbout: "हमारे बारे में", navContact: "संपर्क",
    eyebrow: "आपका समुदाय, आपके अवसर",
    title: "अच्छे काम की शुरुआत अच्छे संपर्क से होती है।",
    intro: "अपने समुदाय से जुड़ें, भरोसेमंद सेवाएँ खोजें और स्थानीय अवसरों को सार्थक प्रगति में बदलें।",
    getStarted: "शुरू करें", community: "समुदाय से जुड़ें", communityText: "लोगों से जुड़ें, पोस्ट साझा करें और अपने आसपास के अवसर खोजें।",
    services: "स्थानीय सेवाएँ खोजें", servicesText: "अपने क्षेत्र में कुशल सेवा प्रदाताओं को खोजें और काम बुक करें।",
    work: "अपना काम बढ़ाएँ", workText: "अपनी सेवाएँ दिखाएँ, ग्राहकों से जुड़ें और अपने काम को आगे बढ़ाएँ।",
    how: "ApanaSphere कैसे काम करता है", howText: "एक ही जगह पर समुदाय, सेवाएँ और भरोसेमंद कनेक्शन।",
    step1: "अपना अकाउंट बनाएँ", step1Text: "यूज़र या वर्कर के रूप में जुड़ें।",
    step2: "लोगों और सेवाओं को खोजें", step2Text: "कम्युनिटी पोस्ट देखें और स्थानीय सेवाएँ खोजें।",
    step3: "जुड़ें और आगे बढ़ें", step3Text: "बातचीत करें, काम बुक करें और भरोसेमंद संबंध बनाएँ।",
    trust: "भरोसे और पारदर्शिता के साथ", trustText: "स्पष्ट प्रोफाइल, सुरक्षित अकाउंट एक्सेस और काम की जानकारी के साथ बेहतर स्थानीय कनेक्शन बनाएँ।",
    access: "ApanaSphere से जुड़ें", accessText: "नीचे अपना एक्सेस चुनें।",
    user: "User Login", worker: "Worker Login", admin: "Admin Login",
    userText: "कम्युनिटी, पोस्ट और बुकिंग", workerText: "सेवाएँ और काम मैनेज करें", adminText: "एडमिनिस्ट्रेशन के लिए सुरक्षित प्रवेश",
    register: "नया User अकाउंट बनाएँ", footer: "आपकी अपनी दुनिया — कनेक्शन और अवसर"
  } : language === "gu" ? {
    navFeatures: "વિશેષતાઓ", navAbout: "અમારા વિશે", navContact: "સંપર્ક",
    eyebrow: "તમારો સમુદાય, તમારી તકો",
    title: "સારા કામની શરૂઆત સારા સંપર્કથી થાય છે.",
    intro: "તમારા સમુદાય સાથે જોડાઓ, વિશ્વસનીય સેવાઓ શોધો અને સ્થાનિક તકોને અર્થપૂર્ણ પ્રગતિમાં ફેરવો.",
    getStarted: "શરૂ કરો", community: "સમુદાય સાથે જોડાઓ", communityText: "લોકો સાથે જોડાઓ, પોસ્ટ શેર કરો અને આસપાસની તકો શોધો.",
    services: "સ્થાનિક સેવાઓ શોધો", servicesText: "તમારા વિસ્તારમાં કુશળ સેવા પ્રદાતાઓ શોધો અને કામ બુક કરો.",
    work: "તમારા કામને આગળ વધારો", workText: "તમારી સેવાઓ બતાવો, ગ્રાહકો સાથે જોડાઓ અને કામ વધારો.",
    how: "ApanaSphere કેવી રીતે કામ કરે છે", howText: "સમુદાય, સેવાઓ અને વિશ્વસનીય સંપર્કો એક જ જગ્યાએ.",
    step1: "તમારું એકાઉન્ટ બનાવો", step1Text: "યુઝર અથવા વર્કર તરીકે જોડાઓ.",
    step2: "લોકો અને સેવાઓ શોધો", step2Text: "સમુદાયની પોસ્ટ જુઓ અને સ્થાનિક સેવાઓ શોધો.",
    step3: "જોડાઓ અને આગળ વધો", step3Text: "વાતચીત કરો, કામ બુક કરો અને વિશ્વાસભર્યા સંબંધો બનાવો.",
    trust: "વિશ્વાસ અને પારદર્શિતા સાથે", trustText: "સ્પષ્ટ પ્રોફાઇલ, સુરક્ષિત એકાઉન્ટ ઍક્સેસ અને કામની માહિતી સાથે સારા સ્થાનિક સંપર્કો બનાવો.",
    access: "ApanaSphere સાથે જોડાઓ", accessText: "નીચે તમારો ઍક્સેસ પસંદ કરો.",
    user: "User Login", worker: "Worker Login", admin: "Admin Login",
    userText: "સમુદાય, પોસ્ટ અને બુકિંગ", workerText: "સેવાઓ અને કામ મેનેજ કરો", adminText: "એડમિનિસ્ટ્રેશન માટે સુરક્ષિત પ્રવેશ",
    register: "નવું User એકાઉન્ટ બનાવો", footer: "તમારી પોતાની દુનિયા — સંપર્કો અને તકો"
  } : {
    navFeatures: "Features", navAbout: "About", navContact: "Contact",
    eyebrow: "YOUR COMMUNITY, YOUR OPPORTUNITIES",
    title: "Good work starts with a good connection.",
    intro: "Meet your community, discover trusted services and turn local opportunities into meaningful progress.",
    getStarted: "Get started", community: "Connect with your community", communityText: "Meet people, share useful posts and discover opportunities around you.",
    services: "Discover local services", servicesText: "Find skilled service providers in your area and book the work you need.",
    work: "Grow your work", workText: "Showcase your services, connect with customers and build your local presence.",
    how: "How ApanaSphere works", howText: "Community, services and trusted connections in one place.",
    step1: "Create your account", step1Text: "Join as a user or a worker.",
    step2: "Discover people and services", step2Text: "Explore community posts and find local services.",
    step3: "Connect and move forward", step3Text: "Communicate, book work and build trusted relationships.",
    trust: "Built around trust and transparency", trustText: "Create better local connections with clear profiles, secure account access and useful work information.",
    access: "Join ApanaSphere", accessText: "Choose the access you need below.",
    user: "User Login", worker: "Worker Login", admin: "Admin Login",
    userText: "Community, posts and bookings", workerText: "Manage services and work", adminText: "Secure access for administration",
    register: "Create a new User account", footer: "Your Own World of Connections and Opportunities"
  };

  const goToAccess = () => document.getElementById("landing-access")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="public-landing">
      <header className="public-nav">
        <a className="public-brand" href="#landing-home" aria-label="ApanaSphere home">
          <img src="/apanasphere-logo.jpg" alt="ApanaSphere"/>
        </a>
        <button className="public-menu-toggle" type="button" onClick={() => setMenuOpen(value => !value)} aria-label="Toggle navigation">
          <Menu size={22}/>
        </button>
        <nav className={menuOpen ? "public-nav-links open" : "public-nav-links"}>
          <a href="#landing-home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#landing-features" onClick={() => setMenuOpen(false)}>{copy.navFeatures}</a>
          <a href="#landing-about" onClick={() => setMenuOpen(false)}>{copy.navAbout}</a>
          <a href="#landing-contact" onClick={() => setMenuOpen(false)}>{copy.navContact}</a>
        </nav>
        <button className="public-nav-cta" type="button" onClick={goToAccess}>{copy.getStarted}<ArrowUpRight size={17}/></button>
      </header>

      <main>
        <section className="public-hero" id="landing-home">
          <div className="public-hero-copy">
            <span className="public-eyebrow">{copy.eyebrow}</span>
            <h1>{copy.title}</h1>
            <p>{copy.intro}</p>
            <div className="public-hero-actions">
              <button type="button" className="public-primary" onClick={goToAccess}>{copy.getStarted}<ArrowRight size={17}/></button>
              <a className="public-secondary" href="#landing-features">{copy.navFeatures}</a>
            </div>
            <div className="public-proof"><span><CheckCircle2 size={16}/> Community connections</span><span><CheckCircle2 size={16}/> Local skilled work</span></div>
          </div>
          <div className="public-hero-art" aria-label="ApanaSphere community and services illustration">
            <div className="public-art-circle circle-a"/>
            <div className="public-art-circle circle-b"/>
            <div className="public-art-card art-card-one"><Users size={22}/><strong>Community</strong><small>Connect locally</small></div>
            <div className="public-art-card art-card-two"><BriefcaseBusiness size={22}/><strong>Skilled work</strong><small>Discover services</small></div>
            <div className="public-art-center"><img src="/apanasphere-logo.jpg" alt="ApanaSphere logo"/></div>
          </div>
        </section>

        <section className="public-section" id="landing-features">
          <div className="public-section-heading"><span className="public-eyebrow">ONE CONNECTED SPACE</span><h2>{copy.navFeatures}</h2><p>{copy.howText}</p></div>
          <div className="public-feature-grid">
            <article className="public-feature-card"><span><Users size={23}/></span><h3>{copy.community}</h3><p>{copy.communityText}</p></article>
            <article className="public-feature-card"><span><Search size={23}/></span><h3>{copy.services}</h3><p>{copy.servicesText}</p></article>
            <article className="public-feature-card"><span><BriefcaseBusiness size={23}/></span><h3>{copy.work}</h3><p>{copy.workText}</p></article>
          </div>
        </section>

        <section className="public-how" id="landing-about">
          <div className="public-section-heading"><span className="public-eyebrow">SIMPLE STEPS</span><h2>{copy.how}</h2><p>{copy.howText}</p></div>
          <div className="public-steps">
            <article><b>01</b><h3>{copy.step1}</h3><p>{copy.step1Text}</p></article>
            <article><b>02</b><h3>{copy.step2}</h3><p>{copy.step2Text}</p></article>
            <article><b>03</b><h3>{copy.step3}</h3><p>{copy.step3Text}</p></article>
          </div>
        </section>

        <section className="public-trust">
          <div className="public-trust-icon"><ShieldCheck size={34}/></div>
          <div><span className="public-eyebrow">A BETTER LOCAL NETWORK</span><h2>{copy.trust}</h2><p>{copy.trustText}</p></div>
        </section>

        <section className="public-access" id="landing-access">
          <div className="public-section-heading"><span className="public-eyebrow">GET CONNECTED</span><h2>{copy.access}</h2><p>{copy.accessText}</p></div>
          <div className="public-access-grid">
            <button className="public-access-card" type="button" onClick={() => onChooseRole("user", "login")}><span><CircleUserRound size={25}/></span><strong>{copy.user}</strong><small>{copy.userText}</small><i><ArrowUpRight size={18}/></i></button>
            <button className="public-access-card" type="button" onClick={() => onChooseRole("services", "login")}><span><BriefcaseBusiness size={25}/></span><strong>{copy.worker}</strong><small>{copy.workerText}</small><i><ArrowUpRight size={18}/></i></button>
            <button className="public-access-card" type="button" onClick={() => onChooseRole("admin", "login")}><span><ShieldCheck size={25}/></span><strong>{copy.admin}</strong><small>{copy.adminText}</small><i><ArrowUpRight size={18}/></i></button>
          </div>
          <button type="button" className="public-register-link" onClick={() => onChooseRole("user", "register")}>{copy.register}<ArrowRight size={16}/></button>
        </section>
      </main>

      <footer className="public-footer" id="landing-contact">
        <img src="/apanasphere-logo.jpg" alt="ApanaSphere"/>
        <p>{copy.footer}</p>
        <span>© ApanaSphere 2026 · Made for local connections across India</span>
      </footer>
    </div>
  );
}

function AuthScreen({ mode, setMode, form, setForm, error, onSubmit, role, onBack }) {
  const { language } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);

  const labels = language === "hi"
    ? { welcome: "वापसी पर स्वागत है", join: "समुदाय से जुड़ें", signIn: "ApanaSphere में लॉगिन करें", create: "अपना अकाउंट बनाएँ", continue: "अपने वर्कस्पेस में आगे बढ़ें", name: "पूरा नाम", username: "यूज़रनेम", email: "ईमेल पता", password: "पासवर्ड", confirm: "पासवर्ड की पुष्टि करें", newUser: "ApanaSphere पर नए हैं?", existing: "पहले से अकाउंट है?", createAccount: "अकाउंट बनाएँ", safe: "आपका डेटा सुरक्षित है", secure: "अपने रजिस्टर्ड यूज़रनेम और पासवर्ड से लॉगिन करें।", legal: "आगे बढ़कर आप ApanaSphere का जिम्मेदारी से उपयोग करने के लिए सहमत हैं।", back: "होम पेज पर वापस जाएँ", user: "यूज़र", worker: "वर्कर", admin: "एडमिन" }
    : language === "gu"
    ? { welcome: "ફરી સ્વાગત છે", join: "સમુદાયમાં જોડાઓ", signIn: "ApanaSphere માં સાઇન ઇન કરો", create: "તમારું એકાઉન્ટ બનાવો", continue: "તમારા વર્કસ્પેસમાં આગળ વધો", name: "પૂરું નામ", username: "યુઝરનેમ", email: "ઈમેલ સરનામું", password: "પાસવર્ડ", confirm: "પાસવર્ડની પુષ્ટિ કરો", newUser: "ApanaSphere પર નવા છો?", existing: "પહેલેથી એકાઉન્ટ છે?", createAccount: "એકાઉન્ટ બનાવો", safe: "તમારો ડેટા સુરક્ષિત છે", secure: "તમારા નોંધાયેલા યુઝરનેમ અને પાસવર્ડથી સાઇન ઇન કરો.", legal: "આગળ વધીને તમે ApanaSphere નો જવાબદારીપૂર્વક ઉપયોગ કરવા સંમત થાઓ છો.", back: "હોમ પેજ પર પાછા જાઓ", user: "યુઝર", worker: "વર્કર", admin: "એડમિન" }
    : { welcome: "WELCOME BACK", join: "JOIN THE COMMUNITY", signIn: "Sign in to ApanaSphere", create: "Create your account", continue: "Continue to your workspace", name: "Full name", username: "Username", email: "Email address", password: "Password", confirm: "Confirm password", newUser: "New to ApanaSphere?", existing: "Already have an account?", createAccount: "Create an account", safe: "Your data is safe with us", secure: "Sign in with your registered username and password.", legal: "By continuing, you agree to use ApanaSphere respectfully and responsibly.", back: "Back to home page", user: "User", worker: "Worker", admin: "Admin" };

  const roleName = role === "admin" ? labels.admin : role === "services" ? labels.worker : labels.user;
  const canRegister = role === "user";

  return (
    <div className="auth-page redesigned-auth auth-only-page">
      <header className="auth-topnav auth-only-topnav">
        <button className="auth-back-home" type="button" onClick={onBack}><ArrowLeft size={17}/>{labels.back}</button>
        <div className="auth-only-brand"><img src="/apanasphere-logo.jpg" alt="ApanaSphere"/></div>
        <span className="auth-role-pill">{roleName} access</span>
      </header>
      <main className="auth-only-main">
        <div className="auth-card redesigned-card auth-only-card">
          <div className="auth-card-logo"><img src="/apanasphere-logo.jpg" alt="ApanaSphere"/></div>
          <span className="eyebrow">{mode === "login" ? labels.welcome : labels.join}</span>
          <h2>{mode === "login" ? `${roleName} ${labels.signIn}` : labels.create}</h2>
          <p className="auth-subtitle">{labels.continue}</p>

          <form onSubmit={onSubmit} className="auth-form redesigned-form">
            {mode === "register" && (
              <>
                <label>{labels.name}<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Enter your full name" autoComplete="name" required/></label>
                <label><span className="auth-label"><CircleUserRound size={16}/>{labels.username}</span><input type="text" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="Choose a username" autoComplete="username" required/></label>
                <label><span className="auth-label"><Mail size={16}/>{labels.email}</span><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" autoComplete="email" required/></label>
              </>
            )}
            {mode === "login" && (
              <label><span className="auth-label"><CircleUserRound size={16}/>{labels.username}</span><input type="text" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="Enter your username" autoComplete="username" required/></label>
            )}
            <label>
              <span className="auth-label"><LockKeyhole size={16}/>{labels.password}</span>
              <span className="password-field">
                <input type={showPassword ? "text" : "password"} minLength="6" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" autoComplete={mode === "login" ? "current-password" : "new-password"} required/>
                <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
              </span>
            </label>
            {mode === "register" && <label><span className="auth-label"><LockKeyhole size={16}/>{labels.confirm}</span><input type="password" minLength="6" value={form.password2} onChange={e => setForm({ ...form, password2: e.target.value })} placeholder="Re-enter your password" autoComplete="new-password" required/></label>}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary-button auth-submit" type="submit">{mode === "login" ? labels.signIn : labels.createAccount}<ArrowRight size={17}/></button>
          </form>

          {canRegister && <p className="auth-switch">{mode === "login" ? labels.newUser : labels.existing}{" "}<button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")}>{mode === "login" ? labels.createAccount : labels.signIn}</button></p>}
          <div className="demo-access"><ShieldCheck size={17}/><div><strong>{labels.safe}</strong><span>{labels.secure}</span></div></div>
          <p className="auth-legal">{labels.legal}</p>
        </div>
      </main>
    </div>
  );
}

  function Overview({ user, users, provider, admin, posts, services, bookings, onNavigate, onPost, onList, onBook }) {
    const { language, t } = useLanguage();
    const mine = bookings.filter(item => item.customerEmail === user.email || item.provider === user.name);

    // Dedicated Work Dashboard: only service-provider accounts see this branch.
    if (provider) {
      const tx = {
        en: {
          eyebrow: "WORKSPACE", title: "Your work at a glance",
          intro: "Manage your services, respond to customers and track your work activity.",
          listings: "My listings", active: "Active listings", pending: "Pending requests",
          completed: "Completed work", earnings: "Completed value",
          quick: "Quick actions", add: "Publish a service",
          addText: "Create a new service listing for customers to discover.",
          manage: "Manage my listings", manageText: "Edit or remove the services you offer.",
          requests: "Booking requests", requestsText: "Review requests and update their status.",
          discover: "Discover services", discoverText: "Explore other work and services on ApanaSphere.",
          recent: "Recent booking requests", viewAll: "View all bookings",
          customer: "Customer", service: "Service", date: "Date", status: "Status",
          noBookings: "No booking requests yet.", noListings: "You have not published any services yet.",
          viewListings: "View my listings", allWork: "Your published services",
          incomeNote: "Sum of bookings marked Completed", workTip: "Keep your listings clear and up to date to help customers find you."
        },
        hi: {
          eyebrow: "वर्कस्पेस", title: "आपके काम का पूरा विवरण",
          intro: "अपनी सेवाएँ मैनेज करें, ग्राहकों को जवाब दें और काम की गतिविधि देखें।",
          listings: "मेरी लिस्टिंग", active: "सक्रिय लिस्टिंग", pending: "लंबित अनुरोध",
          completed: "पूरा हुआ काम", earnings: "पूरे काम की राशि",
          quick: "त्वरित कार्य", add: "नई सेवा प्रकाशित करें",
          addText: "ग्राहकों के लिए नई सर्विस लिस्टिंग बनाएँ।",
          manage: "मेरी लिस्टिंग मैनेज करें", manageText: "अपनी सेवाओं को एडिट या हटाएँ।",
          requests: "बुकिंग अनुरोध", requestsText: "अनुरोध देखें और उनका स्टेटस अपडेट करें।",
          discover: "सेवाएँ खोजें", discoverText: "ApanaSphere पर अन्य काम और सेवाएँ देखें।",
          recent: "हाल के बुकिंग अनुरोध", viewAll: "सभी बुकिंग देखें",
          customer: "ग्राहक", service: "सेवा", date: "तारीख", status: "स्थिति",
          noBookings: "अभी कोई बुकिंग अनुरोध नहीं है।", noListings: "आपने अभी कोई सेवा प्रकाशित नहीं की है।",
          viewListings: "मेरी लिस्टिंग देखें", allWork: "आपकी प्रकाशित सेवाएँ",
          incomeNote: "Completed बुकिंग की कुल राशि", workTip: "ग्राहकों को आपको खोजने में मदद के लिए अपनी लिस्टिंग साफ़ और अपडेट रखें।"
        },
        gu: {
          eyebrow: "વર્કસ્પેસ", title: "તમારા કામની એક નજર",
          intro: "તમારી સેવાઓ મેનેજ કરો, ગ્રાહકોને જવાબ આપો અને કામની પ્રવૃત્તિ જુઓ.",
          listings: "મારી લિસ્ટિંગ", active: "સક્રિય લિસ્ટિંગ", pending: "બાકી વિનંતીઓ",
          completed: "પૂર્ણ થયેલ કામ", earnings: "પૂર્ણ કામની રકમ",
          quick: "ઝડપી કામગીરી", add: "નવી સેવા પ્રકાશિત કરો",
          addText: "ગ્રાહકો માટે નવી સર્વિસ લિસ્ટિંગ બનાવો.",
          manage: "મારી લિસ્ટિંગ મેનેજ કરો", manageText: "તમારી સેવાઓ એડિટ અથવા દૂર કરો.",
          requests: "બુકિંગ વિનંતીઓ", requestsText: "વિનંતીઓ જુઓ અને તેમની સ્થિતિ અપડેટ કરો.",
          discover: "સેવાઓ શોધો", discoverText: "ApanaSphere પર અન્ય કામ અને સેવાઓ જુઓ.",
          recent: "તાજેતરની બુકિંગ વિનંતીઓ", viewAll: "બધી બુકિંગ જુઓ",
          customer: "ગ્રાહક", service: "સેવા", date: "તારીખ", status: "સ્થિતિ",
          noBookings: "હજુ કોઈ બુકિંગ વિનંતી નથી.", noListings: "તમે હજી કોઈ સેવા પ્રકાશિત કરી નથી.",
          viewListings: "મારી લિસ્ટિંગ જુઓ", allWork: "તમારી પ્રકાશિત સેવાઓ",
          incomeNote: "Completed બુકિંગની કુલ રકમ", workTip: "ગ્રાહકો તમને શોધી શકે તે માટે તમારી લિસ્ટિંગ સ્પષ્ટ અને અપડેટ રાખો."
        }
      }[language] || {
        eyebrow: "WORKSPACE", title: "Your work at a glance",
        intro: "Manage your services, respond to customers and track your work activity.",
        listings: "My listings", active: "Active listings", pending: "Pending requests",
        completed: "Completed work", earnings: "Completed value", quick: "Quick actions",
        add: "Publish a service", addText: "Create a new service listing for customers to discover.",
        manage: "Manage my listings", manageText: "Edit or remove the services you offer.",
        requests: "Booking requests", requestsText: "Review requests and update their status.",
        discover: "Discover services", discoverText: "Explore other work and services on ApanaSphere.",
        recent: "Recent booking requests", viewAll: "View all bookings",
        customer: "Customer", service: "Service", date: "Date", status: "Status",
        noBookings: "No booking requests yet.", noListings: "You have not published any services yet.",
        viewListings: "View my listings", allWork: "Your published services",
        incomeNote: "Sum of bookings marked Completed", workTip: "Keep your listings clear and up to date to help customers find you."
      };

      const myServices = services.filter(item =>
        (item.providerId && String(item.providerId) === String(user.id)) ||
        (!item.providerId && String(item.provider || "").trim() === String(user.name || "").trim())
      );
      const myBookings = bookings.filter(item =>
        (item.providerEmail && String(item.providerEmail).toLowerCase() === String(user.email || "").toLowerCase()) ||
        String(item.provider || "").trim() === String(user.name || "").trim()
      );
      const activeCount = myServices.filter(item => item.status === "active").length;
      const pendingCount = myBookings.filter(item => ["Requested", "Pending"].includes(item.status)).length;
      const completedBookings = myBookings.filter(item => item.status === "Completed");
      const completedValue = completedBookings.reduce((sum, item) => sum + Number(item.price || 0), 0);
      const recentBookings = [...myBookings].sort((a, b) =>
        new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      ).slice(0, 5);

      return (
        <div className="page-stack work-dashboard">
          <section className="welcome-hero">
            <div className="hero-copy">
              <span className="eyebrow light-eyebrow">{tx.eyebrow}</span>
              <h2>{tx.title}, {user.name.split(" ")[0]}.</h2>
              <p>{tx.intro}</p>
              <button className="hero-button" onClick={() => onNavigate("My work listings")}>
                {tx.manage} <ArrowRight size={16}/>
              </button>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="hero-orbit orbit-one"/>
              <div className="hero-orbit orbit-two"/>
              <div className="hero-symbol-large"><BriefcaseBusiness size={58}/></div>
              <div className="hero-float float-top"><CheckCircle2 size={17}/><span>{tx.active}</span></div>
              <div className="hero-float float-bottom"><FileText size={17}/><span>{tx.requests}</span></div>
            </div>
          </section>

          <div className="section-heading">
            <div><span className="eyebrow">{tx.eyebrow}</span><h2>{tx.title}</h2><p>{tx.intro}</p></div>
          </div>

          <div className="metric-grid">
            <Metric icon={BriefcaseBusiness} label={tx.listings} value={myServices.length} note={tx.allWork}/>
            <Metric icon={CheckCircle2} label={tx.active} value={activeCount} note={tx.listings}/>
            <Metric icon={FileText} label={tx.pending} value={pendingCount} note={tx.requests}/>
            <Metric icon={Check} label={tx.completed} value={completedBookings.length} note={tx.completed}/>
            <Metric icon={Activity} label={tx.earnings} value={money(completedValue)} note={tx.incomeNote}/>
          </div>

          <div className="section-heading section-heading-spaced">
            <div><span className="eyebrow">{tx.quick}</span><h2>{tx.quick}</h2></div>
          </div>
          <div className="action-grid">
            <ActionCard icon={Plus} title={tx.add} text={tx.addText} onClick={onList}/>
            <ActionCard icon={BriefcaseBusiness} title={tx.manage} text={tx.manageText} onClick={() => onNavigate("My work listings")}/>
            <ActionCard icon={FileText} title={tx.requests} text={tx.requestsText} onClick={() => onNavigate("My bookings")}/>
            <ActionCard icon={Compass} title={tx.discover} text={tx.discoverText} onClick={() => onNavigate("Discover work & services")}/>
          </div>

          <section className="table-card" style={{padding: 22}}>
            <div className="section-heading">
              <div><span className="eyebrow">{tx.requests}</span><h2>{tx.recent}</h2></div>
              <button className="text-button" onClick={() => onNavigate("My bookings")}>{tx.viewAll} <ArrowRight size={15}/></button>
            </div>
            {recentBookings.length ? (
              <div style={{display:"grid", gap:12}}>
                {recentBookings.map(item => (
                  <div key={item.id} style={{display:"grid", gridTemplateColumns:"minmax(0,1fr) auto", gap:12, alignItems:"center", padding:"13px 0", borderBottom:"1px solid var(--border, #e7ece9)"}}>
                    <div style={{minWidth:0}}>
                      <strong>{item.title || tx.service}</strong>
                      <div style={{fontSize:13, opacity:.72, marginTop:4}}>{tx.customer}: {item.customer || "—"} · {item.createdAt ? new Date(item.createdAt).toLocaleDateString(language === "hi" ? "hi-IN" : language === "gu" ? "gu-IN" : "en-IN") : "—"}</div>
                    </div>
                    <span className="status-pill">{item.status || "Requested"}</span>
                  </div>
                ))}
              </div>
            ) : <p style={{opacity:.7, margin:0}}>{tx.noBookings}</p>}
          </section>

          <section className="table-card" style={{padding:22}}>
            <div className="section-heading">
              <div><span className="eyebrow">{tx.listings}</span><h2>{tx.allWork}</h2></div>
              <button className="text-button" onClick={() => onNavigate("My work listings")}>{tx.viewListings} <ArrowRight size={15}/></button>
            </div>
            {myServices.length ? (
              <div className="preview-grid">
                {myServices.slice(0,3).map(service => (
                  <article className="preview-card" key={service.id}>
                    <div className="preview-image">
                      {service.image ? <img src={service.image} alt=""/> : <div className="image-placeholder"><BriefcaseBusiness/></div>}
                      <span>{service.category}</span>
                    </div>
                    <div className="preview-copy">
                      <h3>{service.title}</h3>
                      <p><MapPin size={13}/>{service.city || user.city || "—"}</p>
                      <strong>{money(service.price)}</strong>
                    </div>
                  </article>
                ))}
              </div>
            ) : <p style={{opacity:.7, margin:0}}>{tx.noListings}</p>}
          </section>

          <p style={{fontSize:13, opacity:.7, margin:"0 2px"}}><Sparkles size={14} style={{display:"inline", verticalAlign:"-2px"}}/> {tx.workTip}</p>
        </div>
      );
    }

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


function PostImageCarousel({ images = [], imagePositions = [], alt = "Community post photo" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = React.useRef(null);
  const validImages = (Array.isArray(images) ? images : []).filter(Boolean);

  useEffect(() => {
    setActiveIndex(0);
    if (trackRef.current) trackRef.current.scrollTo({ left: 0, behavior: "auto" });
  }, [validImages.length]);

  if (!validImages.length) return null;
  const handleScroll = event => {
    const node = event.currentTarget;
    const width = node.clientWidth || 1;
    setActiveIndex(Math.max(0, Math.min(validImages.length - 1, Math.round(node.scrollLeft / width))));
  };

  return (
    <div className="post-carousel">
      <div className="post-carousel-track" ref={trackRef} onScroll={handleScroll}>
        {validImages.map((src, index) => (
          <div className="post-carousel-slide" key={`${index}-${src.slice(0, 24)}`}>
            <img src={src} alt={`${alt} ${index + 1}`} className="post-carousel-image" style={{ objectPosition: `${imagePositions[index]?.x ?? 50}% ${imagePositions[index]?.y ?? 50}%` }} draggable="false" />
          </div>
        ))}
      </div>
      {validImages.length > 1 && (
        <>
          <span className="post-carousel-counter">{activeIndex + 1} / {validImages.length}</span>
          <div className="post-carousel-dots" aria-label="Photo position">
            {validImages.map((_, index) => (
              <span key={index} className={`post-carousel-dot ${index === activeIndex ? "active" : ""}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Community({
  users = [],
  onOpenProfile = () => {},
  onToggleFollow = () => {},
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
  const [communitySearch, setCommunitySearch] = useState("");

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

  const normalizedCommunitySearch = communitySearch.trim().toLowerCase();
  const visibleCommunityPosts = posts.filter(post => {
    if (post.archived || post.moderationRemoved) return false;
    if (!normalizedCommunitySearch) return true;
    return `${post.author || ""} ${post.text || ""} ${post.city || ""} ${post.role || ""}`
      .toLowerCase()
      .includes(normalizedCommunitySearch);
  });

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
  const translateCommunity = (en, hi, gu) => {
    if (language === "hi") return hi;
    if (language === "gu") return gu;
    return en;
  };
  const followingIds = (user?.followingIds || user?.following || [])
  .map(id => String(id));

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
          <div className="community-intro-copy">
            <span className="eyebrow">APANASPHERE COMMUNITY</span>
            <h2>{t("shareWorld")}</h2>
            <p>{tx.intro}</p>
          </div>

          <div className="community-intro-actions">
            <label className="community-feed-search">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                value={communitySearch}
                onChange={event => setCommunitySearch(event.target.value)}
                placeholder={translateCommunity("Search posts, people or places...", "पोस्ट, लोगों या जगहों को खोजें...", "પોસ્ટ, લોકો અથવા સ્થળો શોધો...")}
                aria-label={translateCommunity("Search community posts", "कम्युनिटी पोस्ट खोजें", "કમ્યુનિટી પોસ્ટ શોધો")}
              />
              {communitySearch && (
                <button
                  type="button"
                  className="community-search-clear"
                  onClick={() => setCommunitySearch("")}
                  aria-label={translateCommunity("Clear search", "खोज हटाएं", "શોધ સાફ કરો")}
                >
                  <X size={16}/>
                </button>
              )}
            </label>

            <button
              type="button"
              className="community-create-icon"
              onClick={onPost}
              aria-label={t("createPost")}
              title={t("createPost")}
            >
              <Plus size={25} strokeWidth={2.5}/>
            </button>
          </div>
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

        {visibleCommunityPosts.map(post => (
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

  {(() => {
    const member = findPostAuthor(post);

    const isOwnPost = post.authorId
      ? String(post.authorId) === String(currentUserId)
      : String(post.author).trim().toLowerCase() ===
        String(user?.name || "").trim().toLowerCase();

    const followingIds = (
      user?.followingIds || user?.following || []
    ).map(id => String(id));

    const isFollowing =
      member?.id && followingIds.includes(String(member.id));

    return (
      <div className="post-author-actions">

        {!isOwnPost && member?.id && (
          <button
            type="button"
            className={`people-follow-button ${isFollowing ? "following" : ""}`}
            onClick={() => onToggleFollow(member.id)}
          >
            {isFollowing
              ? language === "hi"
                ? "फ़ॉलो कर रहे हैं"
                : language === "gu"
                ? "ફોલો કરી રહ્યા છો"
                : "Following"
              : language === "hi"
              ? "फ़ॉलो करें"
              : language === "gu"
              ? "ફોલો કરો"
              : "Follow"}
          </button>
        )}

        {isOwnPost && (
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

                <button
                  onClick={() =>
                    onTogglePostSetting(post.id, "hideLikes")
                  }
                >
                  ❤️ {post.hideLikes ? tx.showLikes : tx.hideLikes}
                </button>

                <button
                  onClick={() =>
                    onTogglePostSetting(post.id, "commentsDisabled")
                  }
                >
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
    );
  })()}
</div>


            {post.text && <p>{post.text}</p>}

            {(post.images?.length ? post.images : (post.image ? [post.image] : [])).length > 0 && (
              <div className="community-post-photos">
                <PostImageCarousel
                  images={post.images?.length ? post.images : [post.image]}
                  imagePositions={post.imagePositions || []}
                  alt={`${post.author || "Community member"} post photo`}
                />
              </div>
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

        {visibleCommunityPosts.length === 0 && (
          <div className="community-search-empty">
            <Search size={25}/>
            <strong>{translateCommunity("No matching posts", "कोई मिलती-जुलती पोस्ट नहीं मिली", "મેળ ખાતી પોસ્ટ મળી નથી")}</strong>
            <p>{translateCommunity("Try another keyword or clear your search.", "दूसरा शब्द आज़माएं या खोज हटाएं।", "બીજો શબ્દ અજમાવો અથવા શોધ સાફ કરો.")}</p>
            <button type="button" onClick={() => setCommunitySearch("")}>{translateCommunity("Clear search", "खोज हटाएं", "શોધ સાફ કરો")}</button>
          </div>
        )}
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
  bookings = [],
  category,
  setCategory,
  search,
  setSearch,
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

      <div className="filter-bar">
        <label className="filter-search">
          <Search size={17}/>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={tx.search}
          />
        </label>

        <label className="filter-select">
          <Filter size={16}/>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {Object.keys(categoryLabels).map(value => (
              <option key={value} value={value}>
                {categoryLabels[value]}
              </option>
            ))}
          </select>
          <ChevronDown size={15}/>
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
          reviews={bookings.filter(booking => String(booking.serviceId) === String(item.id) && booking.review && !booking.review.hidden)}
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


function ServiceCard({ item, reviews = [], onBook, users = [], onOpenProfile = () => {} }) {
  const { language } = useLanguage();
  const serviceImages = (Array.isArray(item.images) && item.images.length ? item.images : item.image ? [item.image] : []);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const activeServiceImage = serviceImages[Math.min(activeImageIndex, Math.max(0, serviceImages.length - 1))];
  const averageReviewRating = reviews.length
    ? (reviews.reduce((sum, booking) => sum + Number(booking.review.rating || 0), 0) / reviews.length).toFixed(1)
    : null;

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
  (item.providerId &&
    String(person.id) === String(item.providerId)) ||
  (item.providerEmail &&
    String(person.email || "").toLowerCase() ===
    String(item.providerEmail).toLowerCase()) ||
  String(person.name || "").trim().toLowerCase() ===
    String(item.provider || "").trim().toLowerCase()
);

const providerPhoto =
  providerUser?.photo ||
  providerUser?.profilePhoto ||
  providerUser?.avatar ||
  "";


  return (
    <article className="service-card">
      <div className="service-photo">
        {activeServiceImage ? (
          <img src={activeServiceImage} alt={`${item.title} photo ${activeImageIndex + 1}`}/>
        ) : (
          <div className="image-placeholder">
            <BriefcaseBusiness size={30}/>
          </div>
        )}

        <span className="availability-pill">
          <i/> {tx.available}
        </span>
      </div>

      {serviceImages.length > 1 && (
        <div style={{ display: "flex", gap: 7, padding: "9px 14px 0", overflowX: "auto" }}>
          {serviceImages.map((image, index) => (
            <button key={index} type="button" onClick={() => setActiveImageIndex(index)} aria-label={`Show service photo ${index + 1}`} style={{ padding: 0, border: activeImageIndex === index ? "2px solid var(--green, #087f68)" : "1px solid var(--border, #dce7e2)", borderRadius: 8, overflow: "hidden", background: "transparent", flex: "0 0 54px", height: 48, cursor: "pointer" }}>
              <img src={image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </button>
          ))}
        </div>
      )}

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
        
<span
  className="avatar avatar-tiny service-provider-avatar"
  style={{
    width: 44,
    height: 44,
    minWidth: 44,
    borderRadius: "50%",
    overflow: "hidden",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center"
  }}
>
  {providerPhoto ? (
    <img
      src={providerPhoto}
      alt={`${item.provider} profile`}
      style={{
        width: "100%",
        height: "100%",
        borderRadius: "50%",
        objectFit: "cover",
        display: "block"
      }}
    />
  ) : (
    initials(item.provider)
  )}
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
            {averageReviewRating ? `${averageReviewRating} (${reviews.length})` : (item.rating || tx.new)}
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


function MyListings({ services, bookings = [], onAdd, onEdit, onRemove }) {
  const { language } = useLanguage();

  const translations = {
    en: {
      eyebrow: "SERVICES MODULE",
      heading: "My service listings",
      intro: "Manage the services you have shared with the community.",
      add: "Add service",
      active: "Active",
      remove: "Remove",
      edit: "Edit",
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
      edit: "अपडेट",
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
      edit: "અપડેટ",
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
              {(() => {
                const serviceReviews = bookings.filter(booking => String(booking.serviceId) === String(item.id) && booking.review && !booking.review.hidden);
                const average = serviceReviews.length ? (serviceReviews.reduce((sum, booking) => sum + Number(booking.review.rating || 0), 0) / serviceReviews.length).toFixed(1) : null;
                return (
                  <div style={{ gridColumn: "1 / -1", width: "100%", borderTop: "1px solid var(--border, #e5ece9)", paddingTop: 12, marginTop: 4 }}>
                    <strong style={{ fontSize: 13 }}>★ {average || "—"} · {serviceReviews.length} {language === "hi" ? "रिव्यू" : language === "gu" ? "રિવ્યૂ" : "reviews"}</strong>
                    {serviceReviews.map(booking => (
                      <div key={booking.id} style={{ marginTop: 9, padding: 10, borderRadius: 10, background: "var(--surface-soft, #f7faf8)" }}>
                        <strong>{booking.review.customer || booking.customer}</strong> · {"★".repeat(Number(booking.review.rating || 0))}
                        <p style={{ margin: "5px 0 0", fontSize: 13 }}>{booking.review.description}</p>
                      </div>
                    ))}
                  </div>
                );
              })()}
<button
  type="button"
  className="service-edit-btn"
  onClick={() => onEdit?.(item.id)}
>
  {tx.edit}
</button>

              <button
                type="button"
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



function Bookings({ bookings = [], admin = false, provider = false, onUpdate = () => {}, onReview = () => {} }) {
  const { language } = useLanguage();

  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [reviewBooking, setReviewBooking] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewDescription, setReviewDescription] = useState("");

  useEffect(() => {
    setReviewRating(5);
    setReviewDescription("");
  }, [selectedBooking?.id]);

  const words = {
    en: {
      eyebrow: "BOOKING MANAGEMENT",
      heading: admin ? "All booking requests" : provider ? "Customer bookings" : "My bookings",
      intro: admin ? "Manage bookings across ApanaSphere." : provider ? "Review and manage customer requests." : "Track and manage your service bookings.",
      all: "All", requested: "Requested", accepted: "Accepted",
      completed: "Completed", declined: "Declined", cancelled: "Cancelled",
      total: "Total bookings", search: "Search service, provider or booking ID...",
      customer: "Customer", provider: "Provider", location: "Location",
      bookingId: "Booking ID", date: "Booking date", price: "Amount",
      status: "Status", details: "Booking details", view: "View details",
      accept: "Accept", decline: "Decline", complete: "Mark completed",
      cancel: "Cancel request", close: "Close", timeline: "Booking timeline",
      description: "Service details", noResults: "No matching bookings found.",
      empty: "No bookings yet",
      emptyText: "Your service booking requests will appear here.",
      requestedAt: "Request submitted",
      updatedAt: "Status updated",
      confirmCancel: "Are you sure you want to cancel this booking request?",
      cancelledMessage: "Booking request cancelled.",
      acceptMessage: "Booking accepted.",
      declineMessage: "Booking declined.",
      completeMessage: "Booking marked as completed.",
      noDescription: "No additional description available."
    },
    hi: {
      eyebrow: "बुकिंग मैनेजमेंट",
      heading: admin ? "सभी बुकिंग अनुरोध" : provider ? "ग्राहकों की बुकिंग" : "मेरी बुकिंग",
      intro: admin ? "ApanaSphere की सभी बुकिंग मैनेज करें।" : provider ? "ग्राहकों के अनुरोध देखें और मैनेज करें।" : "अपनी सर्विस बुकिंग का स्टेटस देखें।",
      all: "सभी", requested: "अनुरोधित", accepted: "स्वीकृत",
      completed: "पूरी हुई", declined: "अस्वीकृत", cancelled: "रद्द",
      total: "कुल बुकिंग", search: "सर्विस, प्रोवाइडर या बुकिंग ID खोजें...",
      customer: "ग्राहक", provider: "प्रोवाइडर", location: "स्थान",
      bookingId: "बुकिंग ID", date: "बुकिंग तारीख", price: "रकम",
      status: "स्थिति", details: "बुकिंग विवरण", view: "विवरण देखें",
      accept: "स्वीकार करें", decline: "अस्वीकार करें",
      complete: "पूरी हुई मार्क करें", cancel: "अनुरोध रद्द करें",
      close: "बंद करें", timeline: "बुकिंग टाइमलाइन",
      description: "सर्विस विवरण", noResults: "कोई मिलती-जुलती बुकिंग नहीं मिली।",
      empty: "अभी कोई बुकिंग नहीं है",
      emptyText: "आपकी सर्विस बुकिंग यहाँ दिखाई देगी।",
      requestedAt: "अनुरोध भेजा गया",
      updatedAt: "स्थिति अपडेट हुई",
      confirmCancel: "क्या आप यह बुकिंग अनुरोध रद्द करना चाहते हैं?",
      cancelledMessage: "बुकिंग अनुरोध रद्द कर दिया गया।",
      acceptMessage: "बुकिंग स्वीकार कर ली गई।",
      declineMessage: "बुकिंग अस्वीकार कर दी गई।",
      completeMessage: "बुकिंग पूरी हुई मार्क कर दी गई।",
      noDescription: "कोई अतिरिक्त विवरण उपलब्ध नहीं है।"
    },
    gu: {
      eyebrow: "બુકિંગ મેનેજમેન્ટ",
      heading: admin ? "તમામ બુકિંગ વિનંતીઓ" : provider ? "ગ્રાહક બુકિંગ" : "મારું બુકિંગ",
      intro: admin ? "ApanaSphere ની તમામ બુકિંગ મેનેજ કરો." : provider ? "ગ્રાહકોની વિનંતીઓ તપાસો અને મેનેજ કરો." : "તમારી સર્વિસ બુકિંગની સ્થિતિ તપાસો.",
      all: "બધા", requested: "વિનંતી કરેલ", accepted: "સ્વીકારેલ",
      completed: "પૂર્ણ", declined: "નકારેલ", cancelled: "રદ",
      total: "કુલ બુકિંગ", search: "સર્વિસ, પ્રોવાઇડર અથવા બુકિંગ ID શોધો...",
      customer: "ગ્રાહક", provider: "પ્રોવાઇડર", location: "સ્થળ",
      bookingId: "બુકિંગ ID", date: "બુકિંગ તારીખ", price: "રકમ",
      status: "સ્થિતિ", details: "બુકિંગ વિગતો", view: "વિગતો જુઓ",
      accept: "સ્વીકારો", decline: "નકારો", complete: "પૂર્ણ કરો",
      cancel: "વિનંતી રદ કરો", close: "બંધ કરો",
      timeline: "બુકિંગ ટાઇમલાઇન",
      description: "સર્વિસ વિગતો", noResults: "કોઈ બુકિંગ મળ્યું નથી.",
      empty: "હજુ કોઈ બુકિંગ નથી",
      emptyText: "તમારી સર્વિસ બુકિંગ અહીં દેખાશે.",
      requestedAt: "વિનંતી મોકલાઈ",
      updatedAt: "સ્થિતિ અપડેટ થઈ",
      confirmCancel: "શું તમે આ બુકિંગ વિનંતી રદ કરવા માંગો છો?",
      cancelledMessage: "બુકિંગ વિનંતી રદ થઈ.",
      acceptMessage: "બુકિંગ સ્વીકારાયું.",
      declineMessage: "બુકિંગ નકારાયું.",
      completeMessage: "બુકિંગ પૂર્ણ થયું.",
      noDescription: "વધારાની કોઈ વિગતો ઉપલબ્ધ નથી."
    }
  };

  const tx = words[language] || words.en;

  const locale =
    language === "hi" ? "hi-IN" :
    language === "gu" ? "gu-IN" : "en-IN";

  const getStatus = item => item.status || "Requested";

  const statusLabels = {
    Requested: tx.requested,
    Accepted: tx.accepted,
    Completed: tx.completed,
    Declined: tx.declined,
    Cancelled: tx.cancelled
  };

  const formatDate = value => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString(locale);
  };

  const statusOptions = [
    { value: "All", label: tx.all },
    { value: "Requested", label: tx.requested },
    { value: "Accepted", label: tx.accepted },
    { value: "Completed", label: tx.completed },
    { value: "Declined", label: tx.declined },
    { value: "Cancelled", label: tx.cancelled }
  ];

  const filteredBookings = bookings.filter(item => {
    const status = getStatus(item);

    const matchesStatus =
      activeFilter === "All" || status === activeFilter;

    const query = searchText.trim().toLowerCase();

    const searchable = [
      item.title,
      item.provider,
      item.customer,
      item.customerEmail,
      item.providerEmail,
      item.city,
      item.customerAddress,
      item.customerLandmark,
      item.id
    ].join(" ").toLowerCase();

    return matchesStatus && (!query || searchable.includes(query));
  });

  const stats = [
    { label: tx.total, count: bookings.length },
    { label: tx.requested, count: bookings.filter(item => getStatus(item) === "Requested").length },
    { label: tx.accepted, count: bookings.filter(item => getStatus(item) === "Accepted").length },
    { label: tx.completed, count: bookings.filter(item => getStatus(item) === "Completed").length },
    { label: tx.declined, count: bookings.filter(item => getStatus(item) === "Declined").length },
    { label: tx.cancelled, count: bookings.filter(item => getStatus(item) === "Cancelled").length }
  ];

  const statusColors = {
    Requested: { background: "#fff4d9", color: "#946200" },
    Accepted: { background: "#e8f2ff", color: "#245caa" },
    Completed: { background: "#e5f5ed", color: "#08734e" },
    Declined: { background: "#fdeaea", color: "#b33b3b" },
    Cancelled: { background: "#f1eeee", color: "#686868" }
  };

  const getTimeline = booking => {
    if (booking.statusHistory?.length) {
      return booking.statusHistory;
    }

    const history = [{
      status: "Requested",
      at: booking.createdAt
    }];

    const current = getStatus(booking);

    if (current !== "Requested") {
      history.push({
        status: current,
        at: booking.statusUpdatedAt || booking.createdAt
      });
    }

    return history;
  };

  function handleAction(booking, status) {
    if (status === "Cancelled" && !window.confirm(tx.confirmCancel)) {
      return;
    }

    onUpdate(booking.id, status);
    setSelectedBooking(null);
  }

  return (
    <div className="page-stack">

      <div className="section-heading">
        <div>
          <span className="eyebrow">{tx.eyebrow}</span>
          <h2>{tx.heading}</h2>
          <p>{tx.intro}</p>
        </div>
      </div>

      {/* Booking statistics */}
      <div className="admin-booking-summary">
        {stats.map(item => (
          <div key={item.label}>
            <span>{item.label}</span>
            <strong>{item.count}</strong>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{
        display: "flex",
        gap: 12,
        flexWrap: "wrap",
        alignItems: "center"
      }}>
        <input
          type="search"
          value={searchText}
          onChange={event => setSearchText(event.target.value)}
          placeholder={tx.search}
          style={{
            flex: "1 1 260px",
            minWidth: 0,
            padding: "13px 15px",
            border: "1px solid var(--border, #dce6e1)",
            borderRadius: 12,
            background: "var(--surface, #fff)",
            color: "var(--text, #263b35)",
            font: "inherit"
          }}
        />
      </div>

      {/* Status filters */}
      <div style={{
        display: "flex",
        gap: 8,
        flexWrap: "wrap"
      }}>
        {statusOptions.map(option => (
          <button
            type="button"
            key={option.value}
            className={activeFilter === option.value ? "primary-button" : "subtle-button"}
            onClick={() => setActiveFilter(option.value)}
          >
            {option.label}
            {" "}
            {option.value === "All"
              ? bookings.length
              : bookings.filter(item => getStatus(item) === option.value).length}
          </button>
        ))}
      </div>

      {/* Booking cards */}
      {filteredBookings.length > 0 ? (
        <div className={`booking-list ${admin ? "admin-booking-list" : ""}`}>

          {filteredBookings.map(item => {
            const status = getStatus(item);
            const canManage = admin || provider;
            const canCancel = !admin && !provider && status === "Requested";
            const canComplete = canManage && status === "Accepted";

            return (
              <article className="booking-row" key={item.id}>

                <div className="booking-icon">
                  <FileText />
                </div>

                <div className="booking-info">
                  <strong>{item.title || "Service booking"}</strong>

                  <div className="admin-booking-details">
                    <span>
                      <b>{provider ? tx.customer : tx.provider}:</b>{" "}
                      {provider ? item.customer || "—" : item.provider || "—"}
                    </span>

                    {item.city && (
                      <span><b>{tx.location}:</b> {item.city}</span>
                    )}
                    {item.customerAddress && (admin || provider || !admin) && (
                      <span><b>{tx.location === "Location" ? "Home address" : tx.location}:</b> {item.customerAddress}</span>
                    )}

                    <span>
                      <b>{tx.date}:</b> {formatDate(item.createdAt)}
                    </span>

                    <span>
                      <b>{tx.bookingId}:</b> {String(item.id).slice(0, 8)}
                    </span>

                    {item.price !== undefined && item.price !== "" && (
                      <span><b>{tx.price}:</b> {money(item.price)}</span>
                    )}
                  </div>
                </div>

                <span
                  className={`booking-status ${status.toLowerCase()}`}
                  style={{
                    ...statusColors[status],
                    padding: "7px 11px",
                    borderRadius: 20,
                    fontWeight: 700,
                    whiteSpace: "nowrap"
                  }}
                >
                  {statusLabels[status] || status}
                </span>

                <div className="booking-buttons" style={{
                  display: "flex",
                  gap: 7,
                  flexWrap: "wrap"
                }}>
                  <button
                    type="button"
                    className="subtle-button"
                    onClick={() => setSelectedBooking(item)}
                  >
                    {tx.view}
                  </button>

                  {!admin && !provider && status === "Completed" && (
                    <button
                      type="button"
                      className={item.review ? "subtle-button" : "primary-button"}
                      onClick={() => {
                        setReviewRating(5);
                        setReviewDescription("");
                        setReviewBooking(item);
                      }}
                    >
                      {item.review
                        ? (language === "hi" ? "रिव्यू देखें" : language === "gu" ? "રિવ્યૂ જુઓ" : "View feedback")
                        : (language === "hi" ? "फीडबैक दें ★" : language === "gu" ? "પ્રતિસાદ આપો ★" : "Give Feedback ★")}
                    </button>
                  )}

                  {canManage && status === "Requested" && (
                    <>
                      <button
                        type="button"
                        className="approve-button"
                        onClick={() => handleAction(item, "Accepted")}
                      >
                        {tx.accept}
                      </button>

                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => handleAction(item, "Declined")}
                      >
                        {tx.decline}
                      </button>
                    </>
                  )}

                  {canComplete && (
                    <button
                      type="button"
                      className="approve-button"
                      onClick={() => handleAction(item, "Completed")}
                    >
                      {tx.complete}
                    </button>
                  )}

                  {canCancel && (
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => handleAction(item, "Cancelled")}
                    >
                      {tx.cancel}
                    </button>
                  )}
                </div>

              </article>
            );
          })}

        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title={bookings.length ? tx.noResults : tx.empty}
          text={bookings.length ? tx.noResults : tx.emptyText}
        />
      )}

      {/* Booking details popup */}
      {selectedBooking && createPortal(
        <Modal
          title={tx.details}
          onClose={() => setSelectedBooking(null)}
        >
          <div style={{
            padding: 22,
            display: "grid",
            gap: 17
          }}>

            <div>
              <span className="eyebrow">APANASPHERE BOOKING</span>
              <h2 style={{ margin: "6px 0" }}>
                {selectedBooking.title || "Service booking"}
              </h2>
              <span
                className="booking-status"
                style={{
                  ...statusColors[getStatus(selectedBooking)],
                  display: "inline-block",
                  padding: "7px 12px",
                  borderRadius: 20,
                  marginTop: 7
                }}
              >
                {statusLabels[getStatus(selectedBooking)] || getStatus(selectedBooking)}
              </span>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 16
            }}>
              <div>
                <small>{tx.bookingId}</small>
                <strong style={{ display: "block", wordBreak: "break-all" }}>
                  {selectedBooking.id}
                </strong>
              </div>

              <div>
                <small>{tx.date}</small>
                <strong style={{ display: "block" }}>
                  {formatDate(selectedBooking.createdAt)}
                </strong>
              </div>

              <div>
                <small>{tx.customer}</small>
                <strong style={{ display: "block" }}>
                  {selectedBooking.customer || "—"}
                </strong>
                <small>{selectedBooking.customerEmail || ""}</small>
              </div>

              <div>
                <small>{tx.provider}</small>
                <strong style={{ display: "block" }}>
                  {selectedBooking.provider || "—"}
                </strong>
                <small>{selectedBooking.providerEmail || ""}</small>
              </div>

              <div>
                <small>{tx.location} / City</small>
                <strong style={{ display: "block" }}>
                  {selectedBooking.city || "—"}
                </strong>
              </div>

              <div>
                <small>Customer home address</small>
                <strong style={{ display: "block", whiteSpace: "pre-wrap" }}>
                  {selectedBooking.customerAddress || "Not provided for this booking"}
                </strong>
                {selectedBooking.customerLandmark && <small>Landmark: {selectedBooking.customerLandmark}</small>}
              </div>

              <div>
                <small>Customer contact</small>
                <strong style={{ display: "block" }}>{selectedBooking.customerPhone || "—"}</strong>
              </div>

              <div>
                <small>Map location</small>
                {selectedBooking.customerLatitude != null && selectedBooking.customerLongitude != null ? (
                  <a href={`https://www.google.com/maps?q=${selectedBooking.customerLatitude},${selectedBooking.customerLongitude}`} target="_blank" rel="noreferrer">Open customer location in Google Maps</a>
                ) : selectedBooking.customerAddress ? (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([selectedBooking.customerAddress, selectedBooking.customerLandmark, selectedBooking.city].filter(Boolean).join(", "))}`} target="_blank" rel="noreferrer">Find address in Google Maps</a>
                ) : <strong style={{ display: "block" }}>—</strong>}
              </div>

              <div>
                <small>{tx.price}</small>
                <strong style={{ display: "block" }}>
                  {money(selectedBooking.price)}
                </strong>
              </div>
            </div>

            <div>
              <strong>{tx.description}</strong>
              <p style={{ lineHeight: 1.6 }}>
                {selectedBooking.description || tx.noDescription}
              </p>
            </div>

            {getStatus(selectedBooking) === "Completed" && !admin && !provider && (
              <section style={{ padding: 16, border: "1px solid var(--border, #e5ece9)", borderRadius: 14, display: "grid", gap: 12 }}>
                <h3 style={{ margin: 0 }}>{language === "hi" ? "रेटिंग और फीडबैक" : language === "gu" ? "રેટિંગ અને પ્રતિસાદ" : "Rate this service"}</h3>
                {selectedBooking.review ? (
                  <div>
                    <strong style={{ color: "#d69b16", fontSize: 20 }}>{"★".repeat(Number(selectedBooking.review.rating || 0))}{"☆".repeat(5 - Number(selectedBooking.review.rating || 0))}</strong>
                    <p style={{ margin: "6px 0 0" }}>{selectedBooking.review.description}</p>
                    <small style={{ color: "var(--muted, #758780)" }}>{language === "hi" ? "आपका रिव्यू सबमिट हो चुका है।" : language === "gu" ? "તમારો રિવ્યૂ સબમિટ થઈ ગયો છે." : "Your review has been submitted."}</small>
                  </div>
                ) : (
                  <>
                    <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
                      {[1, 2, 3, 4, 5].map(value => (
                        <button key={value} type="button" aria-label={`${value} stars`} onClick={() => setReviewRating(value)} style={{ border: 0, background: "transparent", color: value <= reviewRating ? "#d69b16" : "#aab4af", fontSize: 30, cursor: "pointer", padding: 2 }}>★</button>
                      ))}
                    </div>
                    <textarea value={reviewDescription} onChange={event => setReviewDescription(event.target.value)} maxLength={1000} rows={4} placeholder={language === "hi" ? "अपना अनुभव लिखें..." : language === "gu" ? "તમારો અનુભવ લખો..." : "Write your feedback about this service..."} style={{ width: "100%", boxSizing: "border-box", padding: 12, borderRadius: 10, border: "1px solid var(--border, #dce6e1)", background: "var(--surface, #fff)", color: "var(--text, #263b35)", font: "inherit", resize: "vertical" }} />
                    <button type="button" className="primary-button" disabled={!reviewDescription.trim()} onClick={() => { onReview(selectedBooking.id, reviewRating, reviewDescription); setSelectedBooking(current => current ? { ...current, review: { rating: reviewRating, description: reviewDescription.trim(), customer: current.customer, hidden: false } } : current); }}>{language === "hi" ? "रिव्यू सबमिट करें" : language === "gu" ? "રિવ્યૂ સબમિટ કરો" : "Submit review"}</button>
                    <small style={{ color: "var(--muted, #758780)" }}>{language === "hi" ? "एक बुकिंग पर केवल एक रिव्यू दिया जा सकता है।" : language === "gu" ? "એક બુકિંગ માટે માત્ર એક રિવ્યૂ આપી શકાય છે." : "One review is allowed per completed booking."}</small>
                  </>
                )}
              </section>
            )}

            {/* Booking timeline */}
            <div>
              <h3>{tx.timeline}</h3>

              <div style={{
                display: "grid",
                gap: 13,
                paddingLeft: 5
              }}>
                {getTimeline(selectedBooking).map((entry, index) => (
                  <div
                    key={`${entry.status}-${index}`}
                    style={{
                      display: "flex",
                      gap: 12,
                      alignItems: "flex-start"
                    }}
                  >
                    <span style={{
                      width: 11,
                      height: 11,
                      marginTop: 5,
                      borderRadius: "50%",
                      flexShrink: 0,
                      background: statusColors[entry.status]?.color || "#087f68"
                    }} />

                    <div>
                      <strong>
                        {statusLabels[entry.status] || entry.status}
                      </strong>
                      <small style={{ display: "block", opacity: 0.7 }}>
                        {formatDate(entry.at)}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions inside details */}
            <div style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap"
            }}>
              {(admin || provider) && getStatus(selectedBooking) === "Requested" && (
                <>
                  <button
                    type="button"
                    className="approve-button"
                    onClick={() => handleAction(selectedBooking, "Accepted")}
                  >
                    {tx.accept}
                  </button>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => handleAction(selectedBooking, "Declined")}
                  >
                    {tx.decline}
                  </button>
                </>
              )}

              {(admin || provider) && getStatus(selectedBooking) === "Accepted" && (
                <button
                  type="button"
                  className="approve-button"
                  onClick={() => handleAction(selectedBooking, "Completed")}
                >
                  {tx.complete}
                </button>
              )}

              {!admin && !provider && getStatus(selectedBooking) === "Requested" && (
                <button
                  type="button"
                  className="danger-button"
                  onClick={() => handleAction(selectedBooking, "Cancelled")}
                >
                  {tx.cancel}
                </button>
              )}

              <button
                type="button"
                className="subtle-button"
                onClick={() => setSelectedBooking(null)}
              >
                {tx.close}
              </button>
            </div>

          </div>
        </Modal>,
        document.body
      )}

      {reviewBooking && createPortal(
        <QuickBookingFeedback
          booking={reviewBooking}
          language={language}
          onClose={() => setReviewBooking(null)}
          onReview={(id, rating, description) => {
            onReview(id, rating, description);
            setReviewBooking(null);
          }}
          initialRating={reviewRating}
          initialDescription={reviewDescription}
          setRating={setReviewRating}
          setDescription={setReviewDescription}
        />,
        document.body
      )}

    </div>
  );
}



// Quick feedback popup: opens directly from a completed booking card.
function QuickBookingFeedback({ booking, language, onClose, onReview, initialRating, initialDescription, setRating, setDescription }) {
  const rating = initialRating;
  const description = initialDescription;
  const labels = {
    en: { title: "Rate this service", intro: "Your booking is complete. Share your experience.", submitted: "Your feedback has already been submitted.", placeholder: "Write your feedback about this service...", submit: "Submit feedback", one: "Only one review is allowed per completed booking.", close: "Close" },
    hi: { title: "रेटिंग और फीडबैक", intro: "आपकी बुकिंग पूरी हो गई है। अपना अनुभव साझा करें।", submitted: "आपका रिव्यू पहले से सबमिट है।", placeholder: "अपना अनुभव लिखें...", submit: "रिव्यू सबमिट करें", one: "एक बुकिंग पर केवल एक रिव्यू दिया जा सकता है।", close: "बंद करें" },
    gu: { title: "રેટિંગ અને પ્રતિસાદ", intro: "તમારું બુકિંગ પૂર્ણ થયું છે. તમારો અનુભવ શેર કરો.", submitted: "તમારો રિવ્યૂ પહેલેથી સબમિટ થયો છે.", placeholder: "તમારો અનુભવ લખો...", submit: "રિવ્યૂ સબમિટ કરો", one: "એક બુકિંગ માટે માત્ર એક રિવ્યૂ આપી શકાય છે.", close: "બંધ કરો" }
  };
  const tx = labels[language] || labels.en;
  return (
    <Modal title={tx.title} onClose={onClose}>
      <div style={{ padding: 22, display: "grid", gap: 14 }}>
        <div>
          <strong>{booking.title || "Service booking"}</strong>
          <p style={{ margin: "5px 0 0", color: "var(--muted, #758780)" }}>{tx.intro}</p>
        </div>
        {booking.review ? (
          <div>
            <strong style={{ color: "#d69b16", fontSize: 24 }}>
              {"★".repeat(Number(booking.review.rating || 0))}
              {"☆".repeat(5 - Number(booking.review.rating || 0))}
            </strong>
            <p style={{ margin: "7px 0" }}>{booking.review.description}</p>
            <small style={{ color: "var(--muted, #758780)" }}>{tx.submitted}</small>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }} aria-label="Choose a star rating">
              {[1, 2, 3, 4, 5].map(value => (
                <button key={value} type="button" aria-label={`${value} stars`} onClick={() => setRating(value)} style={{ border: 0, background: "transparent", color: value <= rating ? "#d69b16" : "#aab4af", fontSize: 34, cursor: "pointer", padding: 2 }}>★</button>
              ))}
            </div>
            <textarea value={description} onChange={event => setDescription(event.target.value)} maxLength={1000} rows={4} placeholder={tx.placeholder} style={{ width: "100%", boxSizing: "border-box", padding: 12, borderRadius: 10, border: "1px solid var(--border, #dce6e1)", background: "var(--surface, #fff)", color: "var(--text, #263b35)", font: "inherit", resize: "vertical" }} />
            <button type="button" className="primary-button" disabled={!description.trim()} onClick={() => onReview(booking.id, rating, description)}>{tx.submit}</button>
            <small style={{ color: "var(--muted, #758780)" }}>{tx.one}</small>
          </>
        )}
        <button type="button" className="subtle-button" onClick={onClose}>{tx.close}</button>
      </div>
    </Modal>
  );
}

function PeopleSearch({ users = [], currentUser, onToggleFollow, onOpenProfile }) {
  const { language } = useLanguage();
  const tx = (en, hi, gu) => language === "hi" ? hi : language === "gu" ? gu : en;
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
          <span className="eyebrow">{tx("DISCOVER PEOPLE", "लोगों को खोजें", "લોકોને શોધો")}</span>
          <h2>{tx("Find Users & Workers", "यूज़र और वर्कर खोजें", "યુઝર અને વર્કર શોધો")}</h2>
          <p>{tx("Search people and follow their profiles.", "लोगों को खोजें और उनकी प्रोफ़ाइल फ़ॉलो करें।", "લોકોને શોધો અને તેમની પ્રોફાઇલ ફોલો કરો.")}</p>
        </div>
      </div>

      <label className="people-search-input">
        <Search size={20} />
        <input
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder={tx("Search by name or city...", "नाम या शहर से खोजें...", "નામ અથવા શહેરથી શોધો...")}
        />
      </label>

      <div className="people-search-filters">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          {tx("All", "सभी", "બધા")}
        </button>
        <button
          className={filter === "user" ? "active" : ""}
          onClick={() => setFilter("user")}
        >
          {tx("Users", "यूज़र", "યુઝર્સ")}
        </button>
        <button
          className={filter === "worker" ? "active" : ""}
          onClick={() => setFilter("worker")}
        >
          {tx("Workers", "वर्कर्स", "વર્કર્સ")}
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
                  <small>{isWorker ? tx("Worker", "वर्कर", "વર્કર") : tx("User", "यूज़र", "યુઝર")}{person.city ? ` · ${person.city}` : ""}</small>
                </span>
              </button>

              <button
                className={`people-follow-button ${isFollowing ? "following" : ""}`}
                onClick={() => onToggleFollow(person.id)}
              >
                {isFollowing ? tx("Following", "फ़ॉलो कर रहे हैं", "ફોલો કરી રહ્યા છો") : tx("Follow", "फ़ॉलो करें", "ફોલો કરો")}
              </button>
            </article>
          );
        })}

        {people.length === 0 && (
          <div className="notification-empty">
            <Search size={25} />
            <strong>{tx("No people found", "कोई व्यक्ति नहीं मिला", "કોઈ વ્યક્તિ મળી નથી")}</strong>
            <small>{tx("Try another name or select a different filter.", "कोई दूसरा नाम खोजें या अलग फ़िल्टर चुनें।", "બીજું નામ શોધો અથવા અલગ ફિલ્ટર પસંદ કરો.")}</small>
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
  commentDrafts = {}, setCommentDrafts = () => {}, onComment = () => {},
  onEditPost = () => {}, onTogglePostSetting = () => {}, onArchivePost = () => {}
}) {
  const { language } = useLanguage();
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [showSavedPosts, setShowSavedPosts] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [peopleSearch, setPeopleSearch] = useState("");
  const [selectedProfileId, setSelectedProfileId] = useState(null);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [openProfilePostMenu, setOpenProfilePostMenu] = useState(null);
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
              {(post.images?.length ? post.images : (post.image ? [post.image] : [])).length > 0 && (
                <div className="community-post-photos profile-community-post-photos">
                  <PostImageCarousel
                    images={post.images?.length ? post.images : [post.image]}
                    imagePositions={post.imagePositions || []}
                    alt={post.text || "Community post photo"}
                  />
                </div>
              )}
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
          {profilePosts.filter(post => !post.archived && !post.moderationRemoved).map(post => (
            <div className="profile-grid-item" id={`profile-post-${post.id}`} key={post.id}>
              <button type="button" className="profile-grid-tile"
                onClick={() => { setOpenProfilePostMenu(null); setSelectedPostId(post.id); }} aria-label="Open post">
                {post.images?.length ? <img src={post.images[0]} alt={post.text || "Community post"} /> : post.image ? <img src={post.image} alt={post.text || "Community post"} /> : <span className="profile-grid-text">{post.text || "ApanaSphere post"}</span>}
                <span className="profile-grid-overlay"><Heart size={15} fill="currentColor" /> {post.hideLikes ? "—" : (post.likes || 0)} <MessageCircle size={15} /> {(post.comments || []).length}</span>
                {post.images?.length > 1 && <span className="profile-grid-multiple"><Layers size={17}/></span>}
              </button>
              {ownProfile && (
                <div className="profile-grid-menu-wrap">
                  <button type="button" className="profile-grid-more" aria-label="Post options" title="Post options"
                    onClick={event => { event.stopPropagation(); setOpenProfilePostMenu(openProfilePostMenu === post.id ? null : post.id); }}>···</button>
                  {openProfilePostMenu === post.id && (
                    <div className="post-dropdown profile-grid-dropdown" onClick={event => event.stopPropagation()}>
                      <button type="button" onClick={() => { setOpenProfilePostMenu(null); onEditPost(post); }}>✏️ {language === "hi" ? "पोस्ट एडिट करें" : language === "gu" ? "પોસ્ટ એડિટ કરો" : "Edit Post"}</button>
                      <button type="button" onClick={() => { setOpenProfilePostMenu(null); onTogglePostSetting(post.id, "hideLikes"); }}>❤️ {post.hideLikes ? (language === "hi" ? "लाइक काउंट दिखाएँ" : language === "gu" ? "લાઇક કાઉન્ટ બતાવો" : "Show Like Count") : (language === "hi" ? "लाइक काउंट छिपाएँ" : language === "gu" ? "લાઇક કાઉન્ટ છુપાવો" : "Hide Like Count")}</button>
                      <button type="button" onClick={() => { setOpenProfilePostMenu(null); onTogglePostSetting(post.id, "commentsDisabled"); }}>💬 {post.commentsDisabled ? (language === "hi" ? "कमेंट चालू करें" : language === "gu" ? "કમેન્ટ ચાલુ કરો" : "Turn On Comments") : (language === "hi" ? "कमेंट बंद करें" : language === "gu" ? "કમેન્ટ બંધ કરો" : "Turn Off Comments")}</button>
                      <button type="button" onClick={() => { setOpenProfilePostMenu(null); onArchivePost(post.id); }}>📦 {language === "hi" ? "पोस्ट आर्काइव करें" : language === "gu" ? "પોસ્ટ આર્કાઇવ કરો" : "Archive Post"}</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          {!profilePosts.some(post => !post.archived && !post.moderationRemoved) && <p className="profile-follow-empty">{noPostsLabel}</p>}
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


function UserManagement({ users, onRole, onBlock }) {
  const { language } = useLanguage();
  const [searchText, setSearchText] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const labels = {
    en: {
      heading: "User Management",
      intro: "Search members and manage their ApanaSphere module access.",
      search: "Search by name, email or city...",
      all: "All members",
      user: "Users",
      worker: "Workers",
      admin: "Admins",
      member: "Member",
      email: "Email",
      city: "City",
      role: "Module access",
      joined: "Joined",
      noResults: "No matching members found.",
      total: "Total members",
      change: "Role updated successfully."
    },
    hi: {
      heading: "यूज़र मैनेजमेंट",
      intro: "सदस्यों को खोजें और उनका मॉड्यूल एक्सेस मैनेज करें।",
      search: "नाम, ईमेल या शहर से खोजें...",
      all: "सभी सदस्य",
      user: "यूज़र",
      worker: "वर्कर",
      admin: "एडमिन",
      member: "सदस्य",
      email: "ईमेल",
      city: "शहर",
      role: "मॉड्यूल एक्सेस",
      joined: "जुड़े",
      noResults: "कोई सदस्य नहीं मिला।",
      total: "कुल सदस्य",
      change: "रोल अपडेट हो गया।"
    },
    gu: {
      heading: "યુઝર મેનેજમેન્ટ",
      intro: "સભ્યો શોધો અને તેમનો મોડ્યુલ ઍક્સેસ મેનેજ કરો.",
      search: "નામ, ઈમેલ અથવા શહેરથી શોધો...",
      all: "બધા સભ્યો",
      user: "યુઝર",
      worker: "વર્કર",
      admin: "એડમિન",
      member: "સભ્ય",
      email: "ઈમેલ",
      city: "શહેર",
      role: "મોડ્યુલ ઍક્સેસ",
      joined: "જોડાયા",
      noResults: "કોઈ સભ્ય મળ્યો નથી.",
      total: "કુલ સભ્યો",
      change: "રોલ અપડેટ થયો."
    }
  };

  const tx = labels[language] || labels.en;

  const filteredUsers = users.filter(user => {
    const query = searchText.toLowerCase();

    const matchesSearch =
      `${user.name || ""} ${user.email || ""} ${user.city || ""}`
        .toLowerCase()
        .includes(query);

    const matchesRole =
      roleFilter === "all" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const workers = users.filter(user => user.role === "services").length;
  const regularUsers = users.filter(user => user.role === "user").length;
  const admins = users.filter(user => user.role === "admin").length;

  return (
    <div className="page-stack">
      <div className="section-heading">
        <div>
          <span className="eyebrow">ADMIN MODULE</span>
          <h2>{tx.heading}</h2>
          <p>{tx.intro}</p>
        </div>
      </div>

      <div className="metric-grid">
        <Metric
          icon={Users}
          label={tx.total}
          value={users.length}
          note="ApanaSphere accounts"
        />
        <Metric
          icon={CircleUserRound}
          label={tx.user}
          value={regularUsers}
          note="Community members"
        />
        <Metric
          icon={BriefcaseBusiness}
          label={tx.worker}
          value={workers}
          note="Service providers"
        />
        <Metric
          icon={ShieldCheck}
          label={tx.admin}
          value={admins}
          note="Platform admins"
        />
      </div>

      <div className="section-heading section-heading-spaced">
        <div>
          <h2>{tx.member}</h2>
          <p>{filteredUsers.length} / {users.length} {tx.total}</p>
        </div>
      </div>

      <div className="admin-user-toolbar">
        <input
          type="search"
          value={searchText}
          onChange={event => setSearchText(event.target.value)}
          placeholder={tx.search}
          className="admin-search-input"
        />

        <select
          value={roleFilter}
          onChange={event => setRoleFilter(event.target.value)}
          className="admin-filter-select"
        >
          <option value="all">{tx.all}</option>
          <option value="user">{tx.user}</option>
          <option value="services">{tx.worker}</option>
         
        </select>
      </div>

      <div className="table-card">
        <div className="table-head">
          <strong>{tx.member}</strong>
          <strong>{tx.email}</strong>
          <strong>{tx.city}</strong>
          <strong>{tx.role}</strong>
          <strong>{tx.joined}</strong>
        </div>

        {filteredUsers.map(user => (
          <div className="table-row admin-user-row" key={user.id}>
            <div className="member-cell">
              <div className="avatar avatar-tiny">
                {initials(user.name)}
              </div>
              <strong>{user.name || "Member"}</strong>
            </div>

            <span>{user.email}</span>
            <span>{user.city || "—"}</span>

            <select
              value={user.role || "user"}
              disabled={user.role === "admin"}
             onChange={event => {
  const newRole = event.target.value;
  const oldRole = user.role || "user";

  if (newRole === oldRole) return;

  const confirmed = window.confirm(
   language === "hi"
  ? `क्या आप ${user.name} की भूमिका ${oldRole} से ${newRole} करना चाहते हैं?`
  : language === "gu"
    ? `શું તમે ${user.name} નો રોલ ${oldRole} થી ${newRole} કરવા માંગો છો?`
    : `Are you sure you want to change ${user.name}'s role from ${oldRole} to ${newRole}?`
  );

  if (confirmed) {
    onRole(user.id, newRole);
  }
}}
              aria-label={`Change role for ${user.name}`}
            >
              <option value="user">{tx.user}</option>
              <option value="services">{tx.worker}</option>
              <option value="admin">{tx.admin}</option>
           </select>

{user.role !== "admin" && (
  <button
    type="button"
    onClick={() => {
      const action = user.blocked ? "unblock" : "block";

      if (
        window.confirm(
         language === "hi"
  ? `क्या आप ${user.name} का अकाउंट ${user.blocked ? "अनब्लॉक" : "ब्लॉक"} करना चाहते हैं?`
  : language === "gu"
    ? `શું તમે ${user.name} નું એકાઉન્ટ ${user.blocked ? "અનબ્લોક" : "બ્લોક"} કરવા માંગો છો?`
    : `Are you sure you want to ${action} ${user.name}'s account?`
        )
      ) {
        onBlock(user.id, !user.blocked);
      }
    }}
    style={{
      marginTop: "6px",
      padding: "5px 10px",
      borderRadius: "6px",
      cursor: "pointer"
    }}
  >
   {user.blocked
  ? language === "hi"
    ? "अनब्लॉक"
    : language === "gu"
      ? "અનબ્લોક"
      : "Unblock"
  : language === "hi"
    ? "ब्लॉक"
    : language === "gu"
      ? "બ્લોક"
      : "Block"}
  </button>
)}

<span>
  {user.createdAt
                ? new Date(user.createdAt).toLocaleDateString(
                    language === "hi"
                      ? "hi-IN"
                      : language === "gu"
                        ? "gu-IN"
                        : "en-IN"
                  )
                : "—"}
            </span>
          </div>
        ))}

               {filteredUsers.length === 0 && (
          <div className="empty-state">
            <Users size={25} />
            <p>{tx.noResults}</p>
          </div>
        )}
      </div>

     
      {/* Blocked Users List */}
      <div className="section-heading section-heading-spaced">
        <div>
          <h2>
            {language === "hi"
              ? "ब्लॉक किए गए यूज़र"
              : language === "gu"
                ? "બ્લોક કરેલા યુઝર્સ"
                : "Blocked Users"}
          </h2>
          <p>
            {users.filter(user => user.blocked && user.role !== "admin").length}{" "}
            {language === "hi"
              ? "ब्लॉक किए गए अकाउंट"
              : language === "gu"
                ? "બ્લોક કરેલા એકાઉન્ટ"
                : "blocked accounts"}
          </p>
        </div>
      </div>

      <div className="table-card">
        {users.filter(user => user.blocked && user.role !== "admin").map(user => (
          <div className="table-row admin-user-row" key={user.id}>
            <div className="member-cell">
              <div className="avatar avatar-tiny">
                {initials(user.name)}
              </div>
              <strong>{user.name || "Member"}</strong>
            </div>

            <span>{user.email}</span>
            <span>{user.city || "—"}</span>
            <span>
              {language === "hi"
                ? "ब्लॉक"
                : language === "gu"
                  ? "બ્લોક"
                  : "Blocked"}
            </span>

            <button
              type="button"
              onClick={() => {
                if (window.confirm(
                  language === "hi"
                    ? `क्या आप ${user.name} को अनब्लॉक करना चाहते हैं?`
                    : language === "gu"
                      ? `શું તમે ${user.name} ને અનબ્લોક કરવા માંગો છો?`
                      : `Are you sure you want to unblock ${user.name}?`
                )) {
                  onBlock(user.id, false);
                }
              }}
            >
              {language === "hi"
                ? "अनब्लॉक"
                : language === "gu"
                  ? "અનબ્લોક"
                  : "Unblock"}
            </button>
          </div>
        ))}

        {users.filter(user => user.blocked && user.role !== "admin").length === 0 && (
          <div className="empty-state">
            <Users size={25} />
            <p>
              {language === "hi"
                ? "कोई ब्लॉक यूज़र नहीं मिला।"
                : language === "gu"
                  ? "કોઈ બ્લોક કરેલો યુઝર મળ્યો નથી."
                  : "No blocked users found."}
            </p>
          </div>
        )}
      </div>

    </div>
  );
}



function AdminAnalytics({ users, services, posts, bookings }) {
  const { language } = useLanguage();
  const words = {
    en: { heading: "Platform analytics", intro: "A live snapshot of activity across ApanaSphere.", members: "Total members", workers: "Service providers", listings: "Total listings", posts: "Community posts", bookings: "Total bookings", active: "Active listings", hidden: "Hidden listings", approved: "Completed bookings", pending: "Pending bookings", rejected: "Cancelled bookings", last7: "New members · last 7 days", noData: "No activity recorded", all: "All members", user: "Community users", admin: "Admins", worker: "Providers", bookingStatus: "Booking status", listingStatus: "Listing status" },
    hi: { heading: "प्लेटफ़ॉर्म एनालिटिक्स", intro: "ApanaSphere की गतिविधियों की लाइव झलक।", members: "कुल सदस्य", workers: "सेवा प्रदाता", listings: "कुल लिस्टिंग", posts: "कम्युनिटी पोस्ट", bookings: "कुल बुकिंग", active: "सक्रिय लिस्टिंग", hidden: "छिपी लिस्टिंग", approved: "पूरी हुई बुकिंग", pending: "लंबित बुकिंग", rejected: "रद्द बुकिंग", last7: "पिछले 7 दिनों में नए सदस्य", noData: "अभी कोई गतिविधि दर्ज नहीं", all: "सभी सदस्य", user: "कम्युनिटी यूज़र", admin: "एडमिन", worker: "प्रदाता", bookingStatus: "बुकिंग स्थिति", listingStatus: "लिस्टिंग स्थिति" },
    gu: { heading: "પ્લેટફોર્મ એનાલિટિક્સ", intro: "ApanaSphere પરની પ્રવૃત્તિઓની લાઇવ ઝલક.", members: "કુલ સભ્યો", workers: "સેવા પ્રદાતાઓ", listings: "કુલ લિસ્ટિંગ", posts: "કમ્યુનિટી પોસ્ટ", bookings: "કુલ બુકિંગ", active: "સક્રિય લિસ્ટિંગ", hidden: "છુપાવેલ લિસ્ટિંગ", approved: "પૂર્ણ બુકિંગ", pending: "બાકી બુકિંગ", rejected: "રદ બુકિંગ", last7: "છેલ્લા 7 દિવસમાં નવા સભ્યો", noData: "હજુ કોઈ પ્રવૃત્તિ નોંધાઈ નથી", all: "બધા સભ્યો", user: "કમ્યુનિટી યુઝર્સ", admin: "એડમિન", worker: "પ્રોવાઇડર્સ", bookingStatus: "બુકિંગ સ્થિતિ", listingStatus: "લિસ્ટિંગ સ્થિતિ" }
  };
  const tx = words[language] || words.en;
  const regularUsers = users.filter(x => x.role === "user").length;
  const providers = users.filter(x => x.role === "services").length;
  const admins = users.filter(x => x.role === "admin").length;
  const activeServices = services.filter(x => x.status === "active").length;
  const hiddenServices = services.filter(x => x.status !== "active").length;
  const completed = bookings.filter(x => String(x.status || "").toLowerCase() === "completed").length;
  const cancelled = bookings.filter(x => String(x.status || "").toLowerCase() === "cancelled").length;
  const pending = bookings.length - completed - cancelled;
  const today = new Date();
  const dayLabels = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    return d;
  });
  const daily = dayLabels.map(d => {
    const count = users.filter(u => {
      const created = u.createdAt ? new Date(u.createdAt) : null;
      return created && !Number.isNaN(created.getTime()) && created.toDateString() === d.toDateString();
    }).length;
    return { label: d.toLocaleDateString(language === "hi" ? "hi-IN" : language === "gu" ? "gu-IN" : "en-IN", { weekday: "short" }), count };
  });
  const maxDaily = Math.max(1, ...daily.map(x => x.count));
  const cards = [
    { icon: Users, label: tx.members, value: users.length, note: `${regularUsers} ${tx.user} · ${admins} ${tx.admin}` },
    { icon: BriefcaseBusiness, label: tx.workers, value: providers, note: tx.worker },
    { icon: Layers, label: tx.listings, value: services.length, note: `${activeServices} ${tx.active}` },
    { icon: MessageCircle, label: tx.posts, value: posts.filter(x => !x.moderationRemoved).length, note: tx.all },
    { icon: FileText, label: tx.bookings, value: bookings.length, note: `${completed} ${tx.approved}` }
  ];
  return (
    <div className="page-stack">
      <div className="section-heading"><div><span className="eyebrow">ADMIN MODULE</span><h2>{tx.heading}</h2><p>{tx.intro}</p></div></div>
      <div className="metric-grid">
        {cards.map(({ icon: Icon, label, value, note }) => <Metric key={label} icon={Icon} label={label} value={value} note={note} />)}
      </div>
      <div className="grid-two">
        <section className="table-card" style={{ padding: 22 }}>
          <div className="section-heading"><div><h2>{tx.last7}</h2></div></div>
          <div style={{ display: "flex", alignItems: "end", gap: 12, minHeight: 190, paddingTop: 18 }}>
            {daily.map((item, i) => <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, minWidth: 0 }}>
              <strong style={{ fontSize: 12 }}>{item.count}</strong>
              <div style={{ width: "100%", height: 125, display: "flex", alignItems: "end", background: "var(--soft, #e9f5f0)", borderRadius: 8, overflow: "hidden" }}>
                <div style={{ width: "100%", height: `${Math.max(item.count ? 8 : 2, item.count / maxDaily * 100)}%`, background: "var(--green, #087f68)", borderRadius: 8 }} />
              </div>
              <span style={{ fontSize: 11, opacity: .75 }}>{item.label}</span>
            </div>)}
          </div>
        </section>
        <section className="table-card" style={{ padding: 22 }}>
          <div className="section-heading"><div><h2>{tx.bookingStatus}</h2></div></div>
          {[{ label: tx.approved, value: completed }, { label: tx.pending, value: pending }, { label: tx.rejected, value: cancelled }].map((item, i) => <div key={item.label} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "14px 0", borderBottom: "1px solid var(--border, #e7ece9)" }}><span>{item.label}</span><strong>{item.value}</strong></div>)}
          <div className="section-heading section-heading-spaced"><div><h2>{tx.listingStatus}</h2></div></div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}><span>{tx.active}</span><strong>{activeServices}</strong></div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}><span>{tx.hidden}</span><strong>{hiddenServices}</strong></div>
              </section>
      </div>

      {/* Additional platform growth insights */}
      <AdminOverviewInsights
        users={users}
        services={services}
        bookings={bookings}
      />

    </div>
  );
}


function AdminOverviewInsights({ users = [], services = [], bookings = [] }) {
  const { language } = useLanguage();
  const copy = {
    en: {
      title: "Platform growth insights", intro: "A clear view of registrations, work categories and city-wise activity.",
      users: "Total users", providers: "Service providers", services: "Total services", bookings: "Total bookings",
      monthly: "Monthly registrations", categories: "Most popular work categories", cities: "City-wise user statistics",
      growth: "Platform growth report", current: "This month", previous: "Last month",
      newUsers: "New users", newServices: "New services", newBookings: "New bookings", noData: "No data available yet",
      usersSuffix: "users", change: "Change"
    },
    hi: {
      title: "प्लेटफ़ॉर्म ग्रोथ इनसाइट्स", intro: "रजिस्ट्रेशन, काम की श्रेणियों और शहर के अनुसार गतिविधि देखें।",
      users: "कुल यूज़र", providers: "सेवा प्रदाता", services: "कुल सेवाएँ", bookings: "कुल बुकिंग",
      monthly: "मासिक रजिस्ट्रेशन", categories: "सबसे लोकप्रिय काम की श्रेणियाँ", cities: "शहर के अनुसार यूज़र आँकड़े",
      growth: "प्लेटफ़ॉर्म ग्रोथ रिपोर्ट", current: "इस महीने", previous: "पिछले महीने",
      newUsers: "नए यूज़र", newServices: "नई सेवाएँ", newBookings: "नई बुकिंग", noData: "अभी डेटा उपलब्ध नहीं है",
      usersSuffix: "यूज़र", change: "बदलाव"
    },
    gu: {
      title: "પ્લેટફોર્મ ગ્રોથ ઇન્સાઇટ્સ", intro: "રજિસ્ટ્રેશન, કામની કેટેગરી અને શહેર પ્રમાણેની પ્રવૃત્તિ જુઓ.",
      users: "કુલ યુઝર્સ", providers: "સેવા પ્રદાતાઓ", services: "કુલ સેવાઓ", bookings: "કુલ બુકિંગ",
      monthly: "માસિક રજિસ્ટ્રેશન", categories: "સૌથી લોકપ્રિય કામની કેટેગરી", cities: "શહેર પ્રમાણે યુઝર આંકડા",
      growth: "પ્લેટફોર્મ ગ્રોથ રિપોર્ટ", current: "આ મહિને", previous: "ગયા મહિને",
      newUsers: "નવા યુઝર્સ", newServices: "નવી સેવાઓ", newBookings: "નવું બુકિંગ", noData: "હજુ ડેટા ઉપલબ્ધ નથી",
      usersSuffix: "યુઝર્સ", change: "ફેરફાર"
    }
  };
  const tx = copy[language] || copy.en;
  const locale = language === "hi" ? "hi-IN" : language === "gu" ? "gu-IN" : "en-IN";

  const toDate = value => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };
  const userOnly = users.filter(item => item.role !== "admin");
  const providerCount = users.filter(item => item.role === "services").length;
  const regularUserCount = users.filter(item => item.role === "user").length;
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const inRange = (items, start, end) => items.filter(item => {
    const date = toDate(item.createdAt);
    return date && date >= start && date < end;
  }).length;

  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const next = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    return {
      label: date.toLocaleDateString(locale, { month: "short" }),
      count: inRange(userOnly, date, next)
    };
  });
  const maxMonthly = Math.max(1, ...monthly.map(item => item.count));

  const categoryMap = {};
  services.forEach(item => {
    const category = String(item.category || "Other").trim() || "Other";
    categoryMap[category] = (categoryMap[category] || 0) + 1;
  });
  const categories = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]).slice(0, 6);

  const cityMap = {};
  userOnly.forEach(item => {
    const city = String(item.city || item.location || "Not specified").trim() || "Not specified";
    cityMap[city] = (cityMap[city] || 0) + 1;
  });
  const cities = Object.entries(cityMap).sort((a, b) => b[1] - a[1]).slice(0, 6);

  const growthRows = [
    { label: tx.newUsers, current: inRange(userOnly, monthStart, nextMonth), previous: inRange(userOnly, previousMonth, monthStart) },
    { label: tx.newServices, current: inRange(services, monthStart, nextMonth), previous: inRange(services, previousMonth, monthStart) },
    { label: tx.newBookings, current: inRange(bookings, monthStart, nextMonth), previous: inRange(bookings, previousMonth, monthStart) }
  ];
  const growthText = (current, previous) => {
    if (current === previous) return "0%";
    if (previous === 0) return current > 0 ? "+100%*" : "0%";
    const value = Math.round(((current - previous) / previous) * 100);
    return `${value > 0 ? "+" : ""}${value}%`;
  };
  const cardStyle = { padding: 20, minWidth: 0 };
  const muted = { color: "var(--muted, #758780)", fontSize: 12 };
  const line = { borderBottom: "1px solid var(--border, #e7ece9)", padding: "12px 0" };

  return (
    <section className="page-stack" style={{ gap: 16, marginTop: 26 }}>
      <div className="section-heading">
        <div><span className="eyebrow">ADMIN ANALYTICS</span><h2>{tx.title}</h2><p>{tx.intro}</p></div>
      </div>

      <div className="metric-grid">
        <Metric icon={Users} label={tx.users} value={regularUserCount} note={`${regularUserCount} ${tx.usersSuffix}`} />
        <Metric icon={BriefcaseBusiness} label={tx.providers} value={providerCount} note={tx.providers} />
        <Metric icon={Layers} label={tx.services} value={services.length} note={tx.services} />
        <Metric icon={FileText} label={tx.bookings} value={bookings.length} note={tx.bookings} />
      </div>

      <div className="grid-two">
        <section className="table-card" style={cardStyle}>
          <div className="section-heading"><div><h2>{tx.monthly}</h2></div></div>
          <div style={{ display: "flex", alignItems: "end", gap: 10, minHeight: 175, paddingTop: 16 }}>
            {monthly.map((item, index) => (
              <div key={`${item.label}-${index}`} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}>
                <strong style={{ fontSize: 12 }}>{item.count}</strong>
                <div style={{ width: "100%", height: 112, display: "flex", alignItems: "end", overflow: "hidden", borderRadius: 8, background: "var(--soft, #e9f5f0)" }}>
                  <div style={{ width: "100%", height: `${item.count ? Math.max(7, item.count / maxMonthly * 100) : 2}%`, background: "var(--green, #087f68)", borderRadius: 8 }} />
                </div>
                <span style={{ ...muted, fontSize: 11 }}>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="table-card" style={cardStyle}>
          <div className="section-heading"><div><h2>{tx.categories}</h2></div></div>
          {categories.length ? categories.map(([name, count]) => (
            <div key={name} style={line}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 7 }}><strong>{name}</strong><strong>{count}</strong></div>
              <div style={{ height: 7, borderRadius: 20, background: "var(--soft, #e9f5f0)", overflow: "hidden" }}>
                <div style={{ width: `${count / Math.max(1, categories[0][1]) * 100}%`, height: "100%", borderRadius: 20, background: "var(--green, #087f68)" }} />
              </div>
            </div>
          )) : <p style={muted}>{tx.noData}</p>}
        </section>

        <section className="table-card" style={cardStyle}>
          <div className="section-heading"><div><h2>{tx.cities}</h2></div></div>
          {cities.length ? cities.map(([city, count]) => (
            <div key={city} style={{ ...line, display: "flex", justifyContent: "space-between", gap: 12 }}><span>{city}</span><strong>{count} {tx.usersSuffix}</strong></div>
          )) : <p style={muted}>{tx.noData}</p>}
        </section>

        <section className="table-card" style={cardStyle}>
          <div className="section-heading"><div><h2>{tx.growth}</h2></div></div>
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr .7fr .7fr .7fr", gap: 8, padding: "10px 0", ...muted }}>
            <span>{tx.change}</span><span>{tx.current}</span><span>{tx.previous}</span><span>{tx.change}</span>
          </div>
          {growthRows.map(item => (
            <div key={item.label} style={{ ...line, display: "grid", gridTemplateColumns: "1.2fr .7fr .7fr .7fr", gap: 8, alignItems: "center" }}>
              <strong style={{ fontSize: 13 }}>{item.label}</strong><span>{item.current}</span><span>{item.previous}</span><strong style={{ color: item.current >= item.previous ? "var(--green, #087f68)" : "#b45309" }}>{growthText(item.current, item.previous)}</strong>
            </div>
          ))}
          <p style={{ ...muted, marginTop: 10 }}>* {language === "hi" ? "पिछले महीने कोई रिकॉर्ड नहीं था।" : language === "gu" ? "ગયા મહિને કોઈ રેકોર્ડ નહોતો." : "No records in the previous month."}</p>
        </section>
      </div>
    </section>
  );
}



function ServiceModeration({ services = [], bookings = [], onModerateReview = () => {}, onStatus, onReport }) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState("listings");
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedService, setSelectedService] = useState(null);
  const [activity, setActivity] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("apanasphere_moderation_activity_v1") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("apanasphere_moderation_activity_v1", JSON.stringify(activity.slice(0, 100)));
    } catch { /* storage may be unavailable */ }
  }, [activity]);

  const words = {
    en: {
      eyebrow: "ADMIN MODULE", heading: "Work moderation", intro: "Review, approve and manage marketplace service listings.",
      total: "Total services", pending: "Pending review", approved: "Approved", rejected: "Rejected", hidden: "Hidden",
      listings: "Service listings", reported: "Reported services", activity: "Activity log", search: "Search service, provider, category or city...",
      all: "All services", allPending: "Pending review", allApproved: "Approved", allRejected: "Rejected", allHidden: "Hidden",
      service: "Service", provider: "Provider", city: "City", price: "Price", status: "Status", actions: "Actions",
      view: "View details", hide: "Hide listing", show: "Show listing", approve: "Approve", reject: "Reject", markReported: "Mark as reported", clearReport: "Clear report",
      noServices: "No services match your search.", noReported: "No reported services.", noActivity: "No moderation activity yet.",
      details: "Service details", description: "Description", category: "Category", date: "Created", close: "Close", reportedLabel: "Reported",
      active: "Active", hiddenLabel: "Hidden", pendingLabel: "Pending", rejectedLabel: "Rejected", confirmHide: "Hide this service listing?"
    },
    hi: {
      eyebrow: "एडमिन मॉड्यूल", heading: "वर्क मॉडरेशन", intro: "मार्केटप्लेस की सेवाओं की समीक्षा और प्रबंधन करें।",
      total: "कुल सेवाएँ", pending: "समीक्षा बाकी", approved: "स्वीकृत", rejected: "अस्वीकृत", hidden: "छिपी हुई",
      listings: "सर्विस लिस्टिंग", reported: "रिपोर्ट की गई सेवाएँ", activity: "एक्टिविटी लॉग", search: "सेवा, प्रदाता, श्रेणी या शहर खोजें...",
      all: "सभी सेवाएँ", allPending: "समीक्षा बाकी", allApproved: "स्वीकृत", allRejected: "अस्वीकृत", allHidden: "छिपी हुई",
      service: "सेवा", provider: "प्रदाता", city: "शहर", price: "कीमत", status: "स्थिति", actions: "एक्शन",
      view: "विवरण देखें", hide: "लिस्टिंग छिपाएँ", show: "लिस्टिंग दिखाएँ", approve: "स्वीकृत करें", reject: "अस्वीकृत करें", markReported: "रिपोर्ट चिह्नित करें", clearReport: "रिपोर्ट हटाएँ",
      noServices: "आपकी खोज से कोई सेवा नहीं मिली।", noReported: "कोई रिपोर्ट की गई सेवा नहीं है।", noActivity: "अभी कोई मॉडरेशन गतिविधि नहीं है।",
      details: "सेवा का विवरण", description: "विवरण", category: "श्रेणी", date: "बनाई गई", close: "बंद करें", reportedLabel: "रिपोर्ट की गई",
      active: "सक्रिय", hiddenLabel: "छिपी हुई", pendingLabel: "लंबित", rejectedLabel: "अस्वीकृत", confirmHide: "क्या आप यह सेवा छिपाना चाहते हैं?"
    },
    gu: {
      eyebrow: "એડમિન મોડ્યુલ", heading: "વર્ક મૉડરેશન", intro: "માર્કેટપ્લેસની સેવાઓની સમીક્ષા અને વ્યવસ્થાપન કરો.",
      total: "કુલ સેવાઓ", pending: "સમીક્ષા બાકી", approved: "મંજૂર", rejected: "નકારેલ", hidden: "છુપાવેલ",
      listings: "સર્વિસ લિસ્ટિંગ", reported: "રિપોર્ટ કરેલી સેવાઓ", activity: "એક્ટિવિટી લૉગ", search: "સેવા, પ્રોવાઇડર, કેટેગરી અથવા શહેર શોધો...",
      all: "બધી સેવાઓ", allPending: "સમીક્ષા બાકી", allApproved: "મંજૂર", allRejected: "નકારેલ", allHidden: "છુપાવેલ",
      service: "સેવા", provider: "પ્રોવાઇડર", city: "શહેર", price: "કિંમત", status: "સ્થિતિ", actions: "એક્શન",
      view: "વિગતો જુઓ", hide: "લિસ્ટિંગ છુપાવો", show: "લિસ્ટિંગ બતાવો", approve: "મંજૂર કરો", reject: "નકારો", markReported: "રિપોર્ટ ચિહ્નિત કરો", clearReport: "રિપોર્ટ દૂર કરો",
      noServices: "તમારી શોધ મુજબ કોઈ સેવા મળી નથી.", noReported: "કોઈ રિપોર્ટ કરેલી સેવા નથી.", noActivity: "હજુ કોઈ મૉડરેશન પ્રવૃત્તિ નથી.",
      details: "સેવાની વિગતો", description: "વર્ણન", category: "કેટેગરી", date: "બનાવ્યાની તારીખ", close: "બંધ કરો", reportedLabel: "રિપોર્ટ કરેલ",
      active: "સક્રિય", hiddenLabel: "છુપાવેલ", pendingLabel: "બાકી", rejectedLabel: "નકારેલ", confirmHide: "શું તમે આ સેવા છુપાવવા માંગો છો?"
    }
  };
  const tx = words[language] || words.en;
  const isReported = item => Boolean(item.reported || item.isReported || (Array.isArray(item.reports) && item.reports.length));
  const getStatus = item => String(item.status || "active").toLowerCase();
  const counts = {
    total: services.length,
    pending: services.filter(item => ["pending", "pending review", "requested"].includes(getStatus(item))).length,
    approved: services.filter(item => ["active", "approved"].includes(getStatus(item))).length,
    rejected: services.filter(item => getStatus(item) === "rejected").length,
    hidden: services.filter(item => getStatus(item) === "hidden").length
  };
  const filteredServices = services.filter(item => {
    const text = `${item.title || ""} ${item.provider || ""} ${item.category || ""} ${item.city || ""}`.toLowerCase();
    const matchesSearch = text.includes(searchText.toLowerCase());
    const status = getStatus(item);
    const matchesStatus = statusFilter === "all" ||
      (statusFilter === "approved" && ["active", "approved"].includes(status)) ||
      (statusFilter === "pending" && ["pending", "pending review", "requested"].includes(status)) ||
      status === statusFilter;
    return matchesSearch && matchesStatus && (activeTab !== "reported" || isReported(item));
  });

  function addActivity(message, service) {
    setActivity(prev => [{
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      message,
      service: service?.title || "Service listing",
      provider: service?.provider || "—",
      createdAt: new Date().toISOString()
    }, ...prev].slice(0, 100));
  }
  function changeStatus(item, status) {
    if (status === "hidden" && !window.confirm(tx.confirmHide)) return;
    onStatus?.(item.id, status);
    const label = status === "hidden" ? tx.hide : status === "active" ? tx.show : status === "approved" ? tx.approve : status === "rejected" ? tx.reject : status;
    addActivity(`${label}: ${item.title || "Service"}`, item);
    if (selectedService?.id === item.id) setSelectedService({ ...item, status });
  }
  function toggleReport(item) {
    const next = !isReported(item);
    onReport?.(item.id, next);
    addActivity(`${next ? tx.markReported : tx.clearReport}: ${item.title || "Service"}`, item);
    setSelectedService({ ...item, reported: next });
  }
  const statCards = [
    [tx.total, counts.total], [tx.pending, counts.pending], [tx.approved, counts.approved], [tx.rejected, counts.rejected], [tx.hidden, counts.hidden]
  ];
  const filterOptions = [
    ["all", tx.all, counts.total], ["pending", tx.allPending, counts.pending], ["approved", tx.allApproved, counts.approved], ["rejected", tx.allRejected, counts.rejected], ["hidden", tx.allHidden, counts.hidden]
  ];
  const pillStyle = (active) => ({ border: `1px solid ${active ? "var(--green, #087f68)" : "var(--border, #e5ece9)"}`, background: active ? "var(--soft-green, #e9f5f0)" : "var(--surface, #fff)", color: active ? "var(--green, #087f68)" : "var(--muted, #758780)", borderRadius: 999, padding: "9px 15px", fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" });
  const buttonStyle = { border: "1px solid var(--border, #e5ece9)", background: "var(--surface, #fff)", color: "var(--text, #263b35)", borderRadius: 9, padding: "8px 11px", fontWeight: 700, cursor: "pointer", fontSize: 12 };

  return (
    <div className="page-stack" style={{ gap: 22 }}>
      <div className="section-heading">
        <div><span className="eyebrow">{tx.eyebrow}</span><h2>{tx.heading}</h2><p>{tx.intro}</p></div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))", gap: 13 }}>
        {statCards.map(([label, value]) => (
          <div key={label} className="table-card" style={{ padding: "17px 18px", minHeight: 94 }}>
            <div style={{ color: "var(--muted, #758780)", fontSize: 13, fontWeight: 700 }}>{label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "var(--text, #263b35)", marginTop: 8 }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
        <button type="button" style={pillStyle(activeTab === "listings")} onClick={() => setActiveTab("listings")}>{tx.listings}</button>
        <button type="button" style={pillStyle(activeTab === "reported")} onClick={() => { setActiveTab("reported"); setStatusFilter("all"); }}>{tx.reported} ({services.filter(isReported).length})</button>
        <button type="button" style={pillStyle(activeTab === "activity")} onClick={() => setActiveTab("activity")}>{tx.activity} ({activity.length})</button>
        <button type="button" style={pillStyle(activeTab === "reviews")} onClick={() => setActiveTab("reviews")}>{language === "hi" ? "रिव्यू" : language === "gu" ? "રિવ્યૂ" : "Reviews"} ({bookings.filter(item => item.review).length})</button>
      </div>

      {activeTab === "reviews" ? (
        <div className="table-card" style={{ padding: 20, display: "grid", gap: 12 }}>
          {bookings.filter(item => item.review).length ? bookings.filter(item => item.review).map(item => (
            <article key={item.id} style={{ padding: 14, border: "1px solid var(--border, #e5ece9)", borderRadius: 12, opacity: item.review.hidden ? 0.7 : 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                <div><strong>{item.title || "Service"}</strong><div style={{ color: "var(--muted, #758780)", fontSize: 12, marginTop: 4 }}>{item.review.customer || item.customer} → {item.provider}</div></div>
                <strong style={{ color: "#d69b16" }}>{"★".repeat(Number(item.review.rating || 0))}{"☆".repeat(5 - Number(item.review.rating || 0))}</strong>
              </div>
              <p style={{ margin: "10px 0", lineHeight: 1.6 }}>{item.review.description}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <small style={{ color: "var(--muted, #758780)" }}>{item.review.hidden ? "Hidden" : "Visible"} · {item.review.createdAt ? new Date(item.review.createdAt).toLocaleDateString("en-IN") : ""}</small>
                <button type="button" style={buttonStyle} onClick={() => onModerateReview(item.id, !item.review.hidden)}>{item.review.hidden ? "Restore review" : "Hide review"}</button>
              </div>
            </article>
          )) : <div className="empty-state"><Star size={26}/><p>No reviews submitted yet.</p></div>}
        </div>
      ) : activeTab === "activity" ? (
        <div className="table-card" style={{ padding: 20 }}>
          {activity.length ? activity.map(item => (
            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "14px 0", borderBottom: "1px solid var(--border, #e7ece9)", flexWrap: "wrap" }}>
              <div><strong>{item.message}</strong><div style={{ color: "var(--muted, #758780)", fontSize: 12, marginTop: 5 }}>{item.service} · {item.provider}</div></div>
              <small style={{ color: "var(--muted, #758780)" }}>{new Date(item.createdAt).toLocaleString(language === "hi" ? "hi-IN" : language === "gu" ? "gu-IN" : "en-IN")}</small>
            </div>
          )) : <div className="empty-state"><Activity size={26}/><p>{tx.noActivity}</p></div>}
          {activity.length > 0 && <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 14 }}><button type="button" style={buttonStyle} onClick={() => setActivity([])}>Clear activity log</button></div>}
        </div>
      ) : (
        <>
          <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
            <input value={searchText} onChange={event => setSearchText(event.target.value)} placeholder={tx.search} style={{ flex: "1 1 320px", minWidth: 220, maxWidth: 500, padding: "14px 16px", border: "1px solid var(--border, #e5ece9)", borderRadius: 12, background: "var(--surface, #fff)", color: "var(--text, #263b35)", font: "inherit" }} />
            {activeTab === "listings" && <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{filterOptions.map(([key, label, count]) => <button type="button" key={key} style={pillStyle(statusFilter === key)} onClick={() => setStatusFilter(key)}>{label} ({count})</button>)}</div>}
          </div>

          <div className="table-card" style={{ overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: 850 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1.15fr .8fr .7fr .8fr 1.3fr", gap: 14, padding: "15px 18px", background: "var(--surface-soft, #f7faf8)", color: "var(--muted, #758780)", fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".06em" }}>
                  <span>{tx.service}</span><span>{tx.provider}</span><span>{tx.city}</span><span>{tx.price}</span><span>{tx.status}</span><span>{tx.actions}</span>
                </div>
                {filteredServices.map(item => {
                  const status = getStatus(item);
                  const statusLabel = status === "hidden" ? tx.hiddenLabel : status === "pending" || status === "pending review" || status === "requested" ? tx.pendingLabel : status === "rejected" ? tx.rejectedLabel : tx.approved;
                  return <div key={item.id} style={{ display: "grid", gridTemplateColumns: "1.4fr 1.15fr .8fr .7fr .8fr 1.3fr", gap: 14, alignItems: "center", padding: "15px 18px", borderTop: "1px solid var(--border, #e7ece9)", fontSize: 13 }}>
                    <div><strong>{item.title || "Untitled service"}</strong><div style={{ color: "var(--muted, #758780)", fontSize: 11, marginTop: 4 }}>{item.category || "—"}</div></div>
                    <span>{item.provider || "—"}</span><span>{item.city || "—"}</span><span>{money(item.price)}</span>
                    <span style={{ display: "inline-flex", width: "fit-content", padding: "6px 10px", borderRadius: 99, background: status === "hidden" || status === "rejected" ? "#fcebea" : status === "pending" ? "#fff4dc" : "#e7f5ef", color: status === "hidden" || status === "rejected" ? "#b54740" : status === "pending" ? "#986b16" : "#087f68", fontWeight: 800, fontSize: 11 }}>{statusLabel}</span>
                    <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                      <button type="button" style={buttonStyle} onClick={() => setSelectedService(item)}>{tx.view}</button>
                      <button type="button" style={buttonStyle} onClick={() => changeStatus(item, status === "hidden" ? "active" : "hidden")}>{status === "hidden" ? tx.show : tx.hide}</button>
                    </div>
                  </div>;
                })}
                {filteredServices.length === 0 && <div className="empty-state" style={{ padding: 34 }}><BriefcaseBusiness size={26}/><p>{activeTab === "reported" ? tx.noReported : tx.noServices}</p></div>}
              </div>
            </div>
          </div>
        </>
      )}

      {selectedService && createPortal(
        <div
          role="presentation"
          onMouseDown={event => event.target === event.currentTarget && setSelectedService(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2147483000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 18,
            background: "rgba(16, 32, 27, 0.58)",
            backdropFilter: "blur(5px)",
            WebkitBackdropFilter: "blur(5px)",
            overflowY: "auto"
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={tx.details}
            style={{
              position: "relative",
              zIndex: 2147483001,
              display: "block",
              visibility: "visible",
              opacity: 1,
              transform: "none",
              width: "min(620px, calc(100vw - 36px))",
              maxWidth: 620,
              maxHeight: "calc(100vh - 36px)",
              overflowY: "auto",
              margin: "auto",
              borderRadius: 18,
              background: "var(--surface, #ffffff)",
              color: "var(--text, #263b35)",
              border: "1px solid var(--border, #e5ece9)",
              boxShadow: "0 24px 80px rgba(0,0,0,.28)"
            }}
          >
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              padding: "19px 22px",
              borderBottom: "1px solid var(--border, #e5ece9)",
              background: "var(--surface, #ffffff)",
              position: "sticky",
              top: 0,
              zIndex: 1
            }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>{tx.details}</h2>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label={tx.close}
                style={{
                  border: "1px solid var(--border, #e5ece9)",
                  background: "var(--surface, #ffffff)",
                  color: "var(--text, #263b35)",
                  borderRadius: 10,
                  width: 38,
                  height: 38,
                  cursor: "pointer",
                  fontSize: 22,
                  lineHeight: 1
                }}
              >×</button>
            </div>

            <div style={{ padding: 22, display: "grid", gap: 17 }}>
              <div>
                <h3 style={{ margin: "0 0 5px", fontSize: 19 }}>{selectedService.title || "Untitled service"}</h3>
                <span style={{ color: "var(--muted, #758780)" }}>{selectedService.category || "—"}</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}>
                <div><small style={{ color: "var(--muted, #758780)" }}>{tx.provider}</small><div><strong>{selectedService.provider || "—"}</strong></div></div>
                <div><small style={{ color: "var(--muted, #758780)" }}>{tx.city}</small><div><strong>{selectedService.city || "—"}</strong></div></div>
                <div><small style={{ color: "var(--muted, #758780)" }}>{tx.price}</small><div><strong>{money(selectedService.price)}</strong></div></div>
                <div><small style={{ color: "var(--muted, #758780)" }}>{tx.status}</small><div><strong>{getStatus(selectedService)}</strong></div></div>
              </div>

              <div>
                <small style={{ color: "var(--muted, #758780)" }}>{tx.description}</small>
                <p style={{ margin: "5px 0 0", lineHeight: 1.65 }}>{selectedService.description || "—"}</p>
              </div>

              {selectedService.createdAt && (
                <div>
                  <small style={{ color: "var(--muted, #758780)" }}>{tx.date}</small>
                  <div>{new Date(selectedService.createdAt).toLocaleDateString("en-IN")}</div>
                </div>
              )}

              <div style={{ display: "flex", gap: 9, flexWrap: "wrap", paddingTop: 8 }}>
                <button type="button" className="subtle-button" onClick={() => toggleReport(selectedService)}>
                  {isReported(selectedService) ? tx.clearReport : tx.markReported}
                </button>
                <button type="button" className="primary-button" onClick={() => changeStatus(selectedService, getStatus(selectedService) === "hidden" ? "active" : "hidden")}>
                  {getStatus(selectedService) === "hidden" ? tx.show : tx.hide}
                </button>
              </div>
            </div>
          </section>
        </div>,
        document.body
      )}
    </div>
  );
}


function PostModeration({ posts, onRemove, onRestore }) {
  const { language } = useLanguage();
  const [searchText, setSearchText] = useState("");

  const words = {
    en: {
      title: "Community Post Moderation",
      intro: "Review community posts and manage inappropriate content.",
      search: "Search posts by author or content...",
      author: "Author",
      content: "Post content",
      date: "Published",
      action: "Action",
      remove: "Remove post",
      restore: "Restore post",
      empty: "No posts found.",
      confirm: "Are you sure you want to remove this post?"
    },
    hi: {
      title: "कम्युनिटी पोस्ट मॉडरेशन",
      intro: "कम्युनिटी पोस्ट देखें और अनुचित पोस्ट को मैनेज करें।",
      search: "लेखक या पोस्ट से खोजें...",
      author: "लेखक",
      content: "पोस्ट",
      date: "तारीख",
      action: "एक्शन",
      remove: "पोस्ट हटाएँ",
      restore: "पोस्ट वापस लाएँ",
      empty: "कोई पोस्ट नहीं मिली।",
      confirm: "क्या आप इस पोस्ट को हटाना चाहते हैं?"
    },
    gu: {
      title: "કમ્યુનિટી પોસ્ટ મૉડરેશન",
      intro: "કમ્યુનિટી પોસ્ટ તપાસો અને અયોગ્ય પોસ્ટ મેનેજ કરો.",
      search: "લેખક અથવા પોસ્ટથી શોધો...",
      author: "લેખક",
      content: "પોસ્ટ",
      date: "તારીખ",
      action: "એક્શન",
      remove: "પોસ્ટ દૂર કરો",
      restore: "પોસ્ટ પાછી લાવો",
      empty: "કોઈ પોસ્ટ મળી નથી.",
      confirm: "શું તમે આ પોસ્ટ દૂર કરવા માંગો છો?"
    }
  };

  const tx = words[language] || words.en;

  const filteredPosts = posts.filter(post =>
    `${post.author || ""} ${post.text || ""}`
      .toLowerCase()
      .includes(searchText.toLowerCase())
  );

  return (
    <div className="page-stack">
      <div className="section-heading">
        <div>
          <span className="eyebrow">ADMIN MODULE</span>
          <h2>{tx.title}</h2>
          <p>{tx.intro}</p>
        </div>
      </div>

      <input
        type="search"
        className="admin-search-input"
        value={searchText}
        onChange={event => setSearchText(event.target.value)}
        placeholder={tx.search}
      />

      <div className="table-card">
        <div className="table-head admin-post-head">
          <strong>{tx.author}</strong>
          <strong>{tx.content}</strong>
          <strong>{tx.date}</strong>
          <strong>{tx.action}</strong>
        </div>

        {filteredPosts.map(post => (
          <div className="table-row admin-post-row" key={post.id}>
            <strong>{post.author || "Member"}</strong>

            <span className="admin-post-content">
              {post.text || (post.image ? "Image post" : "Post")}
            </span>

            <span>
              {post.createdAt
                ? new Date(post.createdAt).toLocaleDateString("en-IN")
                : "—"}
            </span>

            {post.moderationRemoved ? (
              <button
                type="button"
                className="subtle-button"
                onClick={() => onRestore(post.id)}
              >
                {tx.restore}
              </button>
            ) : (
              <button
                type="button"
                className="subtle-button"
                onClick={() => {
                  if (window.confirm(tx.confirm)) {
                    onRemove(post.id);
                  }
                }}
              >
                {tx.remove}
              </button>
            )}
          </div>
        ))}

        {filteredPosts.length === 0 && (
          <div className="empty-state">
            <FileText size={25} />
            <p>{tx.empty}</p>
          </div>
        )}
      </div>
    </div>
  );
}


function MessagesPage({ users = [], currentUser, onOpenProfile = () => {} }) {
  const storageKey = `apanasphere_messages_v1_${String(currentUser?.id || currentUser?.username || "member")}`;
  const [threads, setThreads] = useState(() => readStore(storageKey, []));
  const [activeThreadId, setActiveThreadId] = useState(() => {
    const saved = readStore(storageKey, []);
    return saved[0]?.id || null;
  });
  const [searchText, setSearchText] = useState("");
  const [draft, setDraft] = useState("");
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [attachment, setAttachment] = useState("");
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  useEffect(() => writeStore(storageKey, threads), [storageKey, threads]);

  const contacts = users.filter(person =>
    String(person.id) !== String(currentUser?.id) &&
    !person.blocked &&
    `${person.name || ""} ${person.username || ""} ${person.city || ""}`.toLowerCase().includes(searchText.toLowerCase())
  );
  const activeThread = threads.find(thread => thread.id === activeThreadId) || null;
  const activePerson = activeThread
    ? users.find(person => String(person.id) === String(activeThread.memberId)) || activeThread.memberSnapshot
    : null;
  const visibleThreads = threads.filter(thread => {
    const person = users.find(item => String(item.id) === String(thread.memberId)) || thread.memberSnapshot;
    return `${person?.name || ""} ${person?.username || ""} ${thread.messages?.at(-1)?.text || ""}`.toLowerCase().includes(searchText.toLowerCase());
  }).sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));

  function openThread(person) {
    let found = threads.find(thread => String(thread.memberId) === String(person.id));
    if (!found) {
      found = {
        id: `local-${currentUser.id}-${person.id}`,
        memberId: person.id,
        memberSnapshot: { id: person.id, name: person.name || person.username || "Member", username: person.username || "", city: person.city || "", photo: person.photo || person.avatar || "" },
        messages: [],
        updatedAt: new Date().toISOString()
      };
      setThreads(previous => [found, ...previous]);
    }
    setActiveThreadId(found.id);
    setShowNewMessage(false);
    setSearchText("");
    setMobileChatOpen(true);
  }

  function sendMessage(event) {
    event.preventDefault();
    if (!activeThread || (!draft.trim() && !attachment)) return;
    const message = {
      id: crypto.randomUUID(),
      senderId: currentUser.id,
      text: draft.trim(),
      image: attachment,
      createdAt: new Date().toISOString(),
      seen: true
    };
    setThreads(previous => previous.map(thread => thread.id === activeThread.id
      ? { ...thread, messages: [...(thread.messages || []), message], updatedAt: message.createdAt }
      : thread));
    setDraft("");
    setAttachment("");
  }

  function handleAttachment(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > 2 * 1024 * 1024) {
      window.alert("Please choose an image smaller than 2 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAttachment(String(reader.result || ""));
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function deleteThread() {
    if (!activeThread) return;
    setThreads(previous => previous.filter(thread => thread.id !== activeThread.id));
    setActiveThreadId(null);
    setMobileChatOpen(false);
  }

  const formatTime = value => value ? new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
  const formatDate = value => value ? new Date(value).toLocaleDateString([], { day: "numeric", month: "short" }) : "";
  const displayName = person => person?.name || person?.username || "ApanaSphere Member";
  const photoOf = person => person?.photo || person?.avatar || "";

  return (
    <section className={`messages-page ${mobileChatOpen ? "chat-open" : ""}`}>
      <aside className="messages-inbox">
        <div className="messages-inbox-head">
          <div>
            <span className="eyebrow">APANASPHERE CHAT</span>
            <h2>Messages</h2>
            <p>Connect with people in your community.</p>
          </div>
          <button type="button" className="messages-new-button" onClick={() => setShowNewMessage(true)} aria-label="New message" title="New message"><UserRoundPlus size={19}/></button>
        </div>
        <label className="messages-search"><Search size={17}/><input value={searchText} onChange={event => setSearchText(event.target.value)} placeholder="Search people or chats..." /></label>
        <div className="messages-list-heading"><strong>Chats</strong><span>{threads.length}</span></div>
        <div className="messages-thread-list">
          {visibleThreads.map(thread => {
            const person = users.find(item => String(item.id) === String(thread.memberId)) || thread.memberSnapshot;
            const last = thread.messages?.at(-1);
            return <button type="button" key={thread.id} className={`messages-thread ${activeThreadId === thread.id ? "active" : ""}`} onClick={() => { setActiveThreadId(thread.id); setMobileChatOpen(true); }}>
              <span className="messages-avatar">{photoOf(person) ? <img src={photoOf(person)} alt=""/> : displayName(person).slice(0,1).toUpperCase()}<i/></span>
              <span className="messages-thread-copy"><strong>{displayName(person)}</strong><small>{last?.text || (last?.image ? "Photo" : "Start a conversation")}</small></span>
              <span className="messages-thread-meta"><small>{last ? formatTime(last.createdAt) : ""}</small>{last?.senderId === currentUser.id && <CheckCheck size={14}/>}</span>
            </button>;
          })}
          {!visibleThreads.length && <div className="messages-empty-list"><MessageCircle size={25}/><strong>No chats yet</strong><span>Start a conversation with someone from your community.</span><button type="button" onClick={() => setShowNewMessage(true)}>New message</button></div>}
        </div>
        <div className="messages-local-note">Messages are saved on this device in this frontend preview. Server delivery will be added with the Django messaging backend.</div>
      </aside>

      <div className="messages-conversation">
        {activeThread && activePerson ? <>
          <header className="messages-chat-head">
            <button type="button" className="messages-back-button" onClick={() => setMobileChatOpen(false)} aria-label="Back to chats"><ArrowLeft size={19}/></button>
            <button type="button" className="messages-person-button" onClick={() => onOpenProfile(activePerson.id)}>
              <span className="messages-avatar">{photoOf(activePerson) ? <img src={photoOf(activePerson)} alt=""/> : displayName(activePerson).slice(0,1).toUpperCase()}<i/></span>
              <span><strong>{displayName(activePerson)}</strong><small>{activePerson.city || "ApanaSphere member"}</small></span>
            </button>
            <div className="messages-chat-actions"><button type="button" title="Voice call (coming soon)" onClick={() => window.alert("Voice calling will be available in a future update.")}><Phone size={18}/></button><button type="button" title="Video call (coming soon)" onClick={() => window.alert("Video calling will be available in a future update.")}><Video size={18}/></button><button type="button" title="Delete conversation" onClick={deleteThread}><MoreHorizontal size={20}/></button></div>
          </header>
          <div className="messages-chat-body">
            <div className="messages-profile-intro"><span className="messages-avatar messages-avatar-large">{photoOf(activePerson) ? <img src={photoOf(activePerson)} alt=""/> : displayName(activePerson).slice(0,1).toUpperCase()}</span><strong>{displayName(activePerson)}</strong><small>@{activePerson.username || "member"} · ApanaSphere</small><button type="button" onClick={() => onOpenProfile(activePerson.id)}>View profile</button></div>
            {(activeThread.messages || []).map((message, index) => <div key={message.id} className={`messages-line ${String(message.senderId) === String(currentUser.id) ? "mine" : "theirs"}`}>
              <div className="messages-bubble">{message.image && <img className="messages-attachment" src={message.image} alt="Shared attachment"/>}{message.text && <p>{message.text}</p>}<small>{formatTime(message.createdAt)}{String(message.senderId) === String(currentUser.id) && <span>{message.seen ? " · Seen" : " · Sent"}</span>}</small></div>
            </div>)}
            {!activeThread.messages?.length && <div className="messages-first-hint"><MessageSquareText size={25}/><strong>Say hello to {displayName(activePerson).split(" ")[0]}</strong><span>This is the beginning of your conversation.</span></div>}
          </div>
          <form className="messages-composer" onSubmit={sendMessage}>
            {attachment && <div className="messages-attachment-preview"><img src={attachment} alt="Attachment preview"/><button type="button" onClick={() => setAttachment("")} aria-label="Remove attachment"><X size={15}/></button></div>}
            <label className="messages-attach-button" title="Attach an image"><Paperclip size={19}/><input type="file" accept="image/*" onChange={handleAttachment}/></label>
            <input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Write a message..." aria-label="Write a message" />
            <button type="button" className="messages-emoji-button" title="Emoji" onClick={() => setDraft(value => `${value}😊`)}><Smile size={19}/></button>
            <button type="submit" className="messages-send-button" disabled={!draft.trim() && !attachment} aria-label="Send message"><Send size={18}/></button>
          </form>
        </> : <div className="messages-welcome"><div className="messages-welcome-icon"><MessageSquareText size={34}/></div><h2>Your messages</h2><p>Send a message to start a conversation and build connections.</p><button type="button" className="primary-button" onClick={() => setShowNewMessage(true)}> <UserRoundPlus size={17}/> New message</button></div>}
      </div>

      {showNewMessage && <div className="messages-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setShowNewMessage(false)}><section className="messages-new-modal"><header><div><strong>New message</strong><small>Choose someone to chat with</small></div><button type="button" onClick={() => setShowNewMessage(false)} aria-label="Close"><X size={19}/></button></header><label className="messages-search"><Search size={17}/><input autoFocus value={searchText} onChange={event => setSearchText(event.target.value)} placeholder="Search members..."/></label><div className="messages-contact-list">{contacts.map(person => <button type="button" key={person.id} onClick={() => openThread(person)}><span className="messages-avatar">{photoOf(person) ? <img src={photoOf(person)} alt=""/> : displayName(person).slice(0,1).toUpperCase()}</span><span><strong>{displayName(person)}</strong><small>{person.city || person.username || "ApanaSphere member"}</small></span><MessageCircle size={17}/></button>)}{!contacts.length && <p>No other member is available in this local preview yet. Once the members directory API is connected, registered ApanaSphere users will appear here.</p>}</div></section></div>}
    </section>
  );
}

function LivePage({ currentUser }) {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [title, setTitle] = useState("");
  const [privacy, setPrivacy] = useState("public");
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream]);

  useEffect(() => {
    if (!isLive) return undefined;
    const timer = window.setInterval(() => setElapsed(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isLive]);

  useEffect(() => () => {
    if (stream) stream.getTracks().forEach(track => track.stop());
  }, [stream]);

  async function startLivePreview() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access is not supported here. Open the site using HTTPS or localhost in a supported browser.");
      return;
    }
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: true
      });
      setStream(media);
      setIsLive(true);
      setElapsed(0);
    } catch (err) {
      setError(err?.name === "NotAllowedError"
        ? "Camera or microphone permission was denied. Allow access in your browser settings and try again."
        : "Could not start the camera. Check that it is connected and not being used by another app.");
    }
  }

  function stopLivePreview() {
    if (stream) stream.getTracks().forEach(track => track.stop());
    setStream(null);
    setIsLive(false);
    setIsMuted(false);
    setElapsed(0);
  }

  function toggleMute() {
    const next = !isMuted;
    stream?.getAudioTracks().forEach(track => { track.enabled = !next; });
    setIsMuted(next);
  }

  const time = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;
  const name = currentUser?.name || currentUser?.username || "ApanaSphere Member";

  return (
    <section className="live-page">
      <div className="live-page-heading">
        <div>
          <span className="eyebrow">APANASPHERE LIVE</span>
          <h2>Go Live</h2>
          <p>Connect with your community through a live video session.</p>
        </div>
        <span className="live-no-reels"><Radio size={15}/> Live video only</span>
      </div>

      <div className="live-layout">
        <div className="live-preview-card">
          <div className="live-video-stage">
            {stream ? <video ref={videoRef} autoPlay muted playsInline /> : (
              <div className="live-camera-placeholder">
                <span><Camera size={36}/></span>
                <strong>Your camera preview</strong>
                <small>Camera will start when you select Go Live.</small>
              </div>
            )}
            {isLive && <div className="live-status-pill"><i/> LIVE <span>{time}</span></div>}
            {isLive && <div className="live-host-label"><span className="live-host-avatar">{name.slice(0, 1).toUpperCase()}</span><span><strong>{name}</strong><small>Hosting on ApanaSphere</small></span></div>}
          </div>
          <div className="live-preview-actions">
            {isLive ? (
              <>
                <button type="button" className="live-control-button" onClick={toggleMute}>{isMuted ? <MicOff size={18}/> : <Mic size={18}/>} {isMuted ? "Unmute" : "Mute"}</button>
                <button type="button" className="live-end-button" onClick={stopLivePreview}><StopCircle size={18}/> End live</button>
              </>
            ) : (
              <button type="button" className="live-start-button" onClick={startLivePreview}><Radio size={18}/> Go Live</button>
            )}
          </div>
          {error && <p className="live-error" role="alert">{error}</p>}
        </div>

        <aside className="live-setup-card">
          <div className="live-setup-heading"><span><Settings2 size={18}/></span><div><strong>Live setup</strong><small>Prepare your session</small></div></div>
          <label className="live-field-label">Live title</label>
          <input className="live-title-input" value={title} onChange={event => setTitle(event.target.value)} placeholder="What would you like to share?" maxLength={90} disabled={isLive}/>
          <label className="live-field-label">Who can view?</label>
          <select className="live-privacy-select" value={privacy} onChange={event => setPrivacy(event.target.value)} disabled={isLive}>
            <option value="public">Everyone</option>
            <option value="followers">Followers only</option>
          </select>
          <div className="live-info-row"><UsersRound size={17}/><span><strong>Audience</strong><small>{privacy === "public" ? "Public session" : "Followers only"}</small></span></div>
          <div className="live-info-row"><Camera size={17}/><span><strong>Camera & microphone</strong><small>Browser permission required</small></span></div>
          <div className="live-preview-warning"><Info size={17}/><p><strong>Frontend preview only</strong> — this currently opens your camera on this device. Other users cannot watch yet. Real multi-user broadcasting, comments and live notifications require a streaming service and Django backend integration.</p></div>
        </aside>
      </div>
    </section>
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

