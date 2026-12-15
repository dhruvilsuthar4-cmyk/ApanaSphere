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
  const [postImage, setPostImage] = useState("");
  const [openComments, setOpenComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [serviceForm, setServiceForm] = useState({ title: "", category: "Home services", price: "", city: "", description: "" });
const [authForm, setAuthForm] = useState({
  name: "",
  username: "",
  email: "",
  password: "",
  password2: "",
  role: "user",
  city: ""
});  const [bookingService, setBookingService] = useState(null);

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

  if (!postText.trim() && !postImage) return;

  const newPost = {
    id: crypto.randomUUID(),
    authorId: currentUser.id,
    authorEmail: currentUser.email,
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
  };

  setPosts(prev => {
    const updatedPosts = [newPost, ...prev];
    writeStore(STORAGE.posts, updatedPosts);
    return updatedPosts;
  });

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

  if (
    !serviceForm.title.trim() ||
    !serviceForm.price ||
    !serviceForm.city.trim()
  ) {
    return;
  }

  const newService = {
    id: crypto.randomUUID(),
    ...serviceForm,
    provider: currentUser.name,
    providerId: currentUser.id,
    providerEmail: currentUser.email,
    price: Number(serviceForm.price),
    rating: 0,
    image: "",
    status: "active",
    createdAt: Date.now()
  };

  setServices(prev => {
    const updatedServices = [newService, ...prev];
    writeStore(STORAGE.services, updatedServices);
    return updatedServices;
  });

  setServiceForm({
    title: "",
    category: "Home services",
    price: "",
    city: "",
    description: ""
  });

  setShowService(false);
  navigate("Discover work & services");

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
        ["booking", "Booking Notifications", "बुकिंग नोटिफिकेशन", "બુકિંગ નોટિફિકેશન"]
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
      onList={() => setShowService(true)}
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
  const [showPassword, setShowPassword] = useState(false);
  const [googleMessage, setGoogleMessage] = useState("");

  const text = {
    en: {
      tagline: "YOUR COMMUNITY, YOUR OPPORTUNITIES",
      headline: "Good work starts with a good connection.",
      intro: "Meet your community, discover trusted services and turn local opportunities into meaningful progress.",
      community: "Community", services: "Services", trusted: "Trusted access",
      footer: "Built for a stronger, connected community", welcome: "WELCOME BACK",
      join: "JOIN THE COMMUNITY", signIn: "Sign in to ApanaSphere",
      create: "Create your account", continue: "Continue to your workspace",
      choose: "Choose how you want to use ApanaSphere. You can update your profile later.",
      name: "Full name", enterName: "Enter your name", city: "City", cityHint: "e.g. Surat",
      module: "Choose your module", user: "User – community and bookings",
      work: "Work – offer your services", email: "Email address", password: "Password",
      emailHint: "you@example.com", username: "Username",
      usernameHint: "Choose a username", usernameLoginHint: "Enter your username",
      confirmPassword: "Confirm password", confirmPasswordHint: "Re-enter your password",
      secureNote: "Sign in with your registered username and password.",
      passwordHint: "At least 6 characters",
      newUser: "New to ApanaSphere?", existing: "Already have an account?",
      createAccount: "Create an account", admin: "Admin demo access",
      google: "Continue with Google", safe: "Your data is safe with us",
      legal: "By continuing, you agree to use ApanaSphere respectfully and responsibly."
    },
    hi: {
      tagline: "आपका समुदाय, आपके अवसर", headline: "अच्छे काम की शुरुआत अच्छे संपर्क से होती है।",
      intro: "अपने समुदाय से जुड़ें, भरोसेमंद सेवाएँ खोजें और स्थानीय अवसरों को प्रगति में बदलें।",
      community: "समुदाय", services: "सेवाएँ", trusted: "सुरक्षित पहुँच",
      footer: "एक मजबूत, जुड़े हुए समुदाय के लिए बनाया गया", welcome: "वापसी पर स्वागत है",
      join: "समुदाय से जुड़ें", signIn: "ApanaSphere में लॉगिन करें", create: "अपना अकाउंट बनाएँ",
      continue: "अपने वर्कस्पेस में आगे बढ़ें", choose: "ApanaSphere का उपयोग कैसे करना चाहते हैं, चुनें।",
      name: "पूरा नाम", enterName: "अपना नाम लिखें", city: "शहर", cityHint: "जैसे सूरत",
      module: "अपना मॉड्यूल चुनें", user: "यूज़र – समुदाय और बुकिंग", work: "वर्क – अपनी सेवाएँ दें",
      email: "ईमेल पता", password: "पासवर्ड", emailHint: "you@example.com",
      username: "यूज़रनेम", usernameHint: "यूज़रनेम चुनें",
      usernameLoginHint: "अपना यूज़रनेम लिखें",
      confirmPassword: "पासवर्ड की पुष्टि करें", confirmPasswordHint: "पासवर्ड फिर से लिखें",
      secureNote: "अपने रजिस्टर्ड यूज़रनेम और पासवर्ड से लॉगिन करें।",
      passwordHint: "कम से कम 6 अक्षर", newUser: "ApanaSphere पर नए हैं?",
      existing: "पहले से अकाउंट है?", createAccount: "अकाउंट बनाएँ", admin: "एडमिन डेमो एक्सेस",
      google: "Google से जारी रखें", safe: "आपका डेटा सुरक्षित है",
      legal: "आगे बढ़कर आप ApanaSphere का जिम्मेदारी से उपयोग करने के लिए सहमत हैं।"
    },
    gu: {
      tagline: "તમારો સમુદાય, તમારી તકો", headline: "સારા કામની શરૂઆત સારા સંપર્કથી થાય છે.",
      intro: "તમારા સમુદાય સાથે જોડાઓ, વિશ્વસનીય સેવાઓ શોધો અને સ્થાનિક તકોને પ્રગતિમાં ફેરવો.",
      community: "સમુદાય", services: "સેવાઓ", trusted: "વિશ્વસનીય ઍક્સેસ",
      footer: "મજબૂત અને જોડાયેલા સમુદાય માટે બનાવેલું", welcome: "ફરી સ્વાગત છે",
      join: "સમુદાયમાં જોડાઓ", signIn: "ApanaSphere માં સાઇન ઇન કરો", create: "તમારું એકાઉન્ટ બનાવો",
      continue: "તમારા વર્કસ્પેસમાં આગળ વધો", choose: "ApanaSphere નો ઉપયોગ કેવી રીતે કરવો તે પસંદ કરો.",
      name: "પૂરું નામ", enterName: "તમારું નામ લખો", city: "શહેર", cityHint: "જેમ કે સુરત",
      module: "તમારો મોડ્યુલ પસંદ કરો", user: "યુઝર – સમુદાય અને બુકિંગ", work: "વર્ક – તમારી સેવાઓ આપો",
      email: "ઈમેલ સરનામું", password: "પાસવર્ડ", emailHint: "you@example.com",
      username: "યુઝરનેમ", usernameHint: "યુઝરનેમ પસંદ કરો",
      usernameLoginHint: "તમારું યુઝરનેમ લખો",
      confirmPassword: "પાસવર્ડની પુષ્ટિ કરો", confirmPasswordHint: "પાસવર્ડ ફરીથી લખો",
      secureNote: "તમારા નોંધાયેલા યુઝરનેમ અને પાસવર્ડથી સાઇન ઇન કરો.",
      passwordHint: "ઓછામાં ઓછા 6 અક્ષરો", newUser: "ApanaSphere પર નવા છો?",
      existing: "પહેલેથી એકાઉન્ટ છે?", createAccount: "એકાઉન્ટ બનાવો", admin: "એડમિન ડેમો ઍક્સેસ",
      google: "Google સાથે ચાલુ રાખો", safe: "તમારો ડેટા સુરક્ષિત છે",
      legal: "આગળ વધીને તમે ApanaSphere નો જવાબદારીપૂર્વક ઉપયોગ કરવા સંમત થાઓ છો."
    }
  };
  const tx = text[language] || text.en;
  const headlineParts = language === "en" ? tx.headline.split("connection.") : null;

  return (
    <div className="auth-page redesigned-auth">
      <header className="auth-topnav">
        <a className="auth-nav-brand" href="#auth-home" aria-label="ApanaSphere home">
          <img src="/apanasphere-logo.jpg" alt="ApanaSphere" />
        </a>
        <nav aria-label="Main navigation">
          <a className="active" href="#auth-home"><Home size={16}/> Home</a>
          <a href="#auth-features"><Users size={16}/> Features</a>
          <a href="#auth-about"><Info size={16}/> About</a>
          <a href="#auth-contact"><Phone size={16}/> Contact</a>
        </nav>
        <button className="auth-get-started" type="button"
          onClick={() => document.getElementById("auth-form-card")?.scrollIntoView({ behavior: "smooth" })}>
          Get Started <ArrowUpRight size={17}/>
        </button>
      </header>

      <main className="auth-main" id="auth-home">
        <section className="auth-story redesigned-story">
          <div className="auth-story-copy">
            <div className="auth-hero-brand">
              <img src="/apanasphere-logo.jpg" alt="ApanaSphere" />
              <p>Social Connection <b>+</b> Paid Work <b>+</b> Community Services</p>
            </div>
            <span className="eyebrow light-eyebrow">{tx.tagline}</span>
            <h1>{headlineParts ? <>{headlineParts[0]}<em>connection.</em></> : tx.headline}</h1>
            <p>{tx.intro}</p>
            <div className="auth-feature-row" id="auth-features">
              <span><Users size={17}/> {tx.community}</span>
              <span><BriefcaseBusiness size={17}/> {tx.services}</span>
              <span><ShieldCheck size={17}/> {tx.trusted}</span>
            </div>
          </div>

          <div className="auth-phone-wrap" aria-label="ApanaSphere app preview">
            <div className="phone-rays"><i/><i/><i/></div>
            <div className="auth-phone">
              <div className="phone-notch"/>
              <div className="phone-logo">A</div>
              <div className="phone-card"><Users/><b>Connect</b><small>with Community</small></div>
              <div className="phone-card mint"><BriefcaseBusiness/><b>Find Work</b><small>&amp; Services</small></div>
              <div className="phone-card"><ShieldCheck/><b>Build Trust</b><small>Together</small></div>
            </div>
          </div>

          <div className="auth-skyline" aria-hidden="true">
            <span>⌂　⌂　♧　⌂　♧　⌂　⌂　♧　⌂</span>
          </div>
          <div className="auth-story-foot" id="auth-about">
            <span>♥ {tx.footer}</span><span>© ApanaSphere 2026</span>
          </div>
        </section>

        <section className="auth-panel redesigned-panel" id="auth-contact">
          <div className="auth-card redesigned-card" id="auth-form-card">
            <div className="auth-card-logo">
              <img src="/apanasphere-logo.jpg" alt="ApanaSphere" />
            </div>
            <span className="eyebrow">{mode === "login" ? tx.welcome : tx.join}</span>
            <h2>{mode === "login" ? tx.signIn : tx.create}</h2>
            <p className="auth-subtitle">{mode === "login" ? tx.continue : tx.choose}</p>

            <form onSubmit={onSubmit} className="auth-form redesigned-form">
              {mode === "register" && (
                <>
                  <label>{tx.name}
                    <input
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder={tx.enterName}
                      autoComplete="name"
                      required
                    />
                  </label>
                  <label>
                    <span className="auth-label"><CircleUserRound size={16}/> {tx.username}</span>
                    <input
                      type="text"
                      value={form.username}
                      onChange={e => setForm({ ...form, username: e.target.value })}
                      placeholder={tx.usernameHint}
                      autoComplete="username"
                      required
                    />
                  </label>
                  <label>
                    <span className="auth-label"><Mail size={16}/> {tx.email}</span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      placeholder={tx.emailHint}
                      autoComplete="email"
                      required
                    />
                  </label>
                </>
              )}

              {mode === "login" && (
                <label>
                  <span className="auth-label"><CircleUserRound size={16}/> {tx.username}</span>
                  <input
                    type="text"
                    value={form.username}
                    onChange={e => setForm({ ...form, username: e.target.value })}
                    placeholder={tx.usernameLoginHint}
                    autoComplete="username"
                    required
                  />
                </label>
              )}

              <label>
                <span className="auth-label"><LockKeyhole size={16}/> {tx.password}</span>
                <span className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    minLength="6"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    placeholder={tx.passwordHint}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(value => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}
                  </button>
                </span>
              </label>

              {mode === "register" && (
                <label>
                  <span className="auth-label"><LockKeyhole size={16}/> {tx.confirmPassword}</span>
                  <input
                    type="password"
                    minLength="6"
                    value={form.password2}
                    onChange={e => setForm({ ...form, password2: e.target.value })}
                    placeholder={tx.confirmPasswordHint}
                    autoComplete="new-password"
                    required
                  />
                </label>
              )}

              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="primary-button auth-submit" type="submit">
                {mode === "login" ? tx.signIn : tx.createAccount}<ArrowRight size={17}/>
              </button>
            </form>

            <p className="auth-switch">
              {mode === "login" ? tx.newUser : tx.existing}{" "}
              <button type="button" onClick={() => {
                setGoogleMessage("");
                setMode(mode === "login" ? "register" : "login");
              }}>
                {mode === "login" ? tx.createAccount : tx.signIn}
              </button>
            </p>
            <div className="demo-access">
              <ShieldCheck size={17}/>
              <div><strong>{tx.safe}</strong><span>{tx.secureNote}</span></div>
            </div>
            <p className="auth-legal">{tx.legal}</p>
          </div>
        </section>
      </main>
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

        {posts.filter(post => !post.archived && !post.moderationRemoved).map(post => (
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
          {profilePosts.filter(post => !post.archived && !post.moderationRemoved).map(post => (
            <button type="button" className="profile-grid-tile" id={`profile-post-${post.id}`} key={post.id}
              onClick={() => setSelectedPostId(post.id)} aria-label="Open post">
              {post.image ? <img src={post.image} alt={post.text || "Community post"} /> : <span className="profile-grid-text">{post.text || "ApanaSphere post"}</span>}
              <span className="profile-grid-overlay"><Heart size={15} fill="currentColor" /> {post.hideLikes ? "—" : (post.likes || 0)} <MessageCircle size={15} /> {(post.comments || []).length}</span>
              {post.images?.length > 1 && <span className="profile-grid-multiple"><Layers size={17}/></span>}
            </button>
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



function ServiceModeration({ services = [], onStatus, onReport }) {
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
      </div>

      {activeTab === "activity" ? (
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

