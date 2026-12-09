import React, { useEffect, useMemo, useState } from "react";

import {
  Activity, ArrowRight, Archive, ArchiveRestore, Bell, Bookmark,
  BriefcaseBusiness, Check, CheckCircle2, ChevronDown,
  CircleUserRound, Compass, FileText, Filter, Heart, Home,
  Languages, LogOut, MapPin, Menu, MessageCircle, Moon, Plus, Search,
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
const starterServices = [
  { id: "s1", title: "Electrical repair", category: "Home services", provider: "Amit Patel", city: "Ahmedabad", price: 500, unit: "visit", rating: 4.9, description: "Home electrical inspection, repairs and installation.", image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=900&auto=format&fit=crop&q=85", status: "active" },
  { id: "s2", title: "Home cleaning", category: "Home services", provider: "Karan Shah", city: "Gandhinagar", price: 700, unit: "session", rating: 4.8, description: "Reliable home and apartment cleaning service.", image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=900&auto=format&fit=crop&q=85", status: "active" },
  { id: "s3", title: "Website development", category: "Digital services", provider: "Rahul Patel", city: "Surat", price: 1500, unit: "project", rating: 4.9, description: "Responsive business websites and landing pages.", image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&auto=format&fit=crop&q=85", status: "active" },
  { id: "s4", title: "Interior design consultation", category: "Creative services", provider: "Priya Sharma", city: "Ahmedabad", price: 1200, unit: "hour", rating: 4.9, description: "Practical interior planning for homes and small offices.", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&auto=format&fit=crop&q=85", status: "active" }
];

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

  function notify(message) { setToast(message); }
  function addNotification(recipientId, title, message, type, page = "Overview", postId = null) {
  if (!recipientId) return;

  setNotifications(prev => [
    {
      id: crypto.randomUUID(),
      recipientId,
      title,
      message,
      type,
      page,
      postId,
      read: false,
      createdAt: new Date().toISOString()
    },
    ...prev
  ]);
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

  function submitAuth(event) {
    event.preventDefault();
    setAuthError("");
    const email = authForm.email.trim().toLowerCase();
    if (!email || !authForm.password) return setAuthError("Enter your email and password.");
    if (authMode === "register") {
      if (!authForm.name.trim()) return setAuthError("Please enter your name.");
      if (users.some(user => user.email.toLowerCase() === email)) return setAuthError("An account with this email already exists.");
      const user = { id: crypto.randomUUID(), name: authForm.name.trim(), email, password: authForm.password, role: authForm.role, city: authForm.city.trim() || "Not added", createdAt: new Date().toISOString() };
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
    "New Booking Request",
    `${currentUser.name} requested ${bookingService.title}.`,
    "booking",
    "My bookings"
  );
}
    setBookings(prev => [{ id: crypto.randomUUID(), serviceId: bookingService.id, title: bookingService.title, provider: bookingService.provider, customer: currentUser.name, customerEmail: currentUser.email, status: "Requested", createdAt: new Date().toISOString() }, ...prev]);
    setBookingService(null);
    notify("Booking request sent. You can track it in My bookings.");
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
        "Booking Update",
        `Your booking for ${booking.title} is now ${status}.`,
        "booking",
        "My bookings"
      );
    }
  }

  notify(`Booking ${status.toLowerCase()}.`);
}

  if (!currentUser) {
    return <AuthScreen mode={authMode} setMode={mode => { setAuthMode(mode); setAuthError(""); }} form={authForm} setForm={setAuthForm} error={authError} onSubmit={submitAuth} />;
  }

  const navItems = isAdmin
    ? [{ label: "Overview", icon: Home }, { label: "User management", icon: Users }, { label: "Work moderation", icon: BriefcaseBusiness }, { label: "Bookings", icon: FileText }]
    : isProvider
      ? [{ label: "Overview", icon: Home }, { label: "Discover work & services", icon: Compass }, { label: "My work listings", icon: BriefcaseBusiness }, { label: "Community", icon: Users }, { label: "My bookings", icon: FileText }, { label: "Profile", icon: CircleUserRound }]
      : [{ label: "Overview", icon: Home }, { label: "Community", icon: Users }, { label: "Discover work & services", icon: Compass }, { label: "My bookings", icon: FileText }, { label: "Profile", icon: CircleUserRound }];

  return (
    <div className="app-shell">
      <main className="main-area">
        <header className="topbar">
          <button className="header-brand" onClick={() => navigate("Overview")} aria-label="ApanaSphere home"><img className="brand-logo" src="/apanasphere-logo.jpg" alt="ApanaSphere" /></button>
          <div className="topbar-heading"><span className="eyebrow">{isAdmin ? "ADMIN MODULE" : isProvider ? "WORK MODULE" : "YOUR COMMUNITY"}</span><h1>{({
  "Overview": t("overview"),
  "Community": t("community"),
  "Discover work & services": t("discover"),
  "My bookings": t("bookings"),
  "Profile": t("profile")
}[page] || page)}</h1></div>
          <div className="topbar-tools">
            {page === "Discover work & services" && <label className="top-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t("search")}/></label>}
           <button
  className="icon-button theme-toggle"
  onClick={toggleTheme}
  aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
  title={theme === "light" ? "Dark Mode" : "Light Mode"}
>
  {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
</button>

<div className="language-wrapper">
  <button
    className="icon-button language-button"
    onClick={() => setLanguageMenuOpen(prev => !prev)}
    title="Change language"
    aria-label="Change language"
  >
    <Languages size={19} />
  </button>

  {languageMenuOpen && (
    <div className="language-dropdown">
      <strong>Choose Language</strong>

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
          <strong>Notifications</strong>
          <small>
            {notifications.filter(item =>
              String(item.recipientId) === String(currentUser.id) && !item.read
            ).length} unread
          </small>
        </div>

        <button onClick={markAllNotificationsRead}>
          Mark all read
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

                if (item.postId) {
                  setSharedPostId(item.postId);
                }

                navigate(item.page || "Overview");
              }}
            >
              <span className={`notification-icon ${item.type}`}>
                {item.type === "like" ? <Heart size={18} />
                  : item.type === "comment" ? <MessageCircle size={18} />
                  : <FileText size={18} />}
              </span>

              <span className="notification-content">
                <strong>{item.title}</strong>
                <small>{item.message}</small>
                <small>
                  {new Date(item.createdAt).toLocaleString()}
                </small>
              </span>

              {!item.read && <span className="notification-unread-dot" />}
            </button>
          ))}

        {notifications.filter(item =>
          String(item.recipientId) === String(currentUser.id)
        ).length === 0 && (
          <div className="notification-empty">
            <Bell size={25} />
            <strong>No notifications yet</strong>
            <small>New likes, comments and booking updates will appear here.</small>
          </div>
        )}
      </div>

      <div className="notification-panel-footer">
        <button onClick={clearAllNotifications}>
          Clear all notifications
        </button>
      </div>
    </div>
  )}
</div>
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
            <button className="icon-button signout-button" onClick={logout} aria-label="Sign out" title="Sign out"><LogOut size={18}/></button>
          </div>
        </header>

        <div className="page-content">
          {page === "Overview" && <Overview user={currentUser} users={users} provider={isProvider} admin={isAdmin} posts={posts} services={services} bookings={bookings} onNavigate={navigate} onPost={() => setShowPost(true)} onList={() => setShowService(true)} onBook={requestBooking}/>}
          {page === "Community" && (
  <Community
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
          {page === "Discover work & services" && <ServicesPage services={visibleServices} category={category} setCategory={setCategory} search={search} setSearch={setSearch} onBook={requestBooking} provider={isProvider} onList={() => setShowService(true)}/>}
          {page === "My work listings" && <MyListings services={services.filter(item => item.provider === currentUser.name)} onAdd={() => setShowService(true)} onRemove={id => { setServices(prev => prev.filter(item => item.id !== id)); notify("Listing removed."); }}/>}
          {page === "My bookings" && <Bookings bookings={bookings.filter(item => isAdmin || item.customerEmail === currentUser.email || item.provider === currentUser.name)} admin={isAdmin} provider={isProvider} onUpdate={updateBooking}/>}
          {page === "Profile" && (
  <ProfilePage
  archivedPosts={posts.filter(post =>
  post.archived &&
  (post.authorId
    ? String(post.authorId) === String(currentUser.id)
    : post.author === currentUser.name)
)}
onRestorePost={restorePost}
    user={currentUser}
    posts={posts.filter(item => item.author === currentUser.name)}
    bookings={bookings.filter(item => item.customerEmail === currentUser.email)}
    currentUserId={currentUser.id || currentUser.email}
onProfileUpdate={handleProfileUpdate}
   
  />
)}
          {page === "User management" && <UserManagement users={users} onRole={(id, role) => { setUsers(prev => prev.map(item => item.id === id ? { ...item, role } : item)); notify("User role updated."); }} />}
          {page === "Work moderation" && <ServiceModeration services={services} onStatus={(id, status) => { setServices(prev => prev.map(item => item.id === id ? { ...item, status } : item)); notify(`Listing ${status}.`); }}/>}
          {page === "Bookings" && <Bookings bookings={bookings} admin provider onUpdate={updateBooking}/>}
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

     {editingPost && (
  <Modal
    title="Edit your post"
    onClose={() => setEditingPost(null)}
  >
    <form onSubmit={saveEditedPost} className="modal-form">
      <label>
        Edit your text
        <textarea
          rows="4"
          value={editPostText}
          onChange={event => setEditPostText(event.target.value)}
          placeholder="Write something..."
        />
      </label>

      <label className="upload-label">
        <span><Plus size={17}/> Change photo</span>
        <input
          type="file"
          accept="image/*"
          onChange={handleEditPostImage}
        />
      </label>

      {editPostImage && (
        <div className="upload-preview">
          <img src={editPostImage} alt="Post preview"/>
          <button
            type="button"
            className="icon-button"
            onClick={() => setEditPostImage("")}
          >
            <X size={16}/>
          </button>
        </div>
      )}

      <button className="primary-button" type="submit">
        <Check size={17}/> Save Changes
      </button>
    </form>
  </Modal>
)} {showPost && <Modal title="Create a post" onClose={() => { setShowPost(false); setPostImage(""); }}><form onSubmit={publishPost} className="modal-form"><label>What's on your mind?<textarea rows="4" value={postText} onChange={e => setPostText(e.target.value)} placeholder="Share a moment, idea, update or opportunity..."/></label><label className="upload-label"><span><Plus size={17}/> Add photos</span><input type="file" accept="image/*" onChange={handlePostImage}/></label>{postImage && <div className="upload-preview"><img src={postImage} alt="Post preview"/><button type="button" className="icon-button" onClick={() => setPostImage("")} aria-label="Remove image"><X size={16}/></button></div>}<p className="form-hint">One image up to 3 MB. You can publish text-only posts too.</p><button className="primary-button" type="submit"><Send size={17}/> Publish post</button></form></Modal>}
      {showService && <Modal title="Create a service listing" onClose={() => setShowService(false)}><form onSubmit={publishService} className="modal-form"><label>Service name<input value={serviceForm.title} onChange={e => setServiceForm({...serviceForm,title:e.target.value})} placeholder="e.g. Home electrical repair" required/></label><div className="form-row"><label>Category<select value={serviceForm.category} onChange={e => setServiceForm({...serviceForm,category:e.target.value})}><option>Home services</option><option>Digital services</option><option>Creative services</option><option>Professional services</option></select></label><label>Starting price (₹)<input type="number" min="1" value={serviceForm.price} onChange={e => setServiceForm({...serviceForm,price:e.target.value})} required/></label></div><label>City<input value={serviceForm.city} onChange={e => setServiceForm({...serviceForm,city:e.target.value})} placeholder="Your city" required/></label><label>Description<textarea rows="3" value={serviceForm.description} onChange={e => setServiceForm({...serviceForm,description:e.target.value})} placeholder="Describe what is included..."/></label><button className="primary-button" type="submit"><Plus size={17}/> Publish service</button></form></Modal>}
      {bookingService && <Modal title="Request this service" onClose={() => setBookingService(null)}><div className="booking-confirm"><span className="service-icon"><Wrench size={22}/></span><h3>{bookingService.title}</h3><p>Provider: {bookingService.provider} · {bookingService.city}</p><strong>{money(bookingService.price)} / {bookingService.unit || "service"}</strong></div><form onSubmit={confirmBooking} className="modal-form"><p className="form-hint">Your request will be sent to the provider. Payment is not collected in this demo.</p><button className="primary-button" type="submit"><Check size={17}/> Confirm booking request</button></form></Modal>}
      {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
    </div>
  );
}

function roleLabel(role) { return role === "admin" ? "Administrator" : role === "services" ? "Worker" : "Community user"; }

function AuthScreen({ mode, setMode, form, setForm, error, onSubmit }) {
  return <div className="auth-page">
    <section className="auth-story">
      <div className="auth-brand"><img className="auth-logo" src="/apanasphere-logo.jpg" alt="ApanaSphere" /></div>
      <div className="auth-story-copy"><span className="eyebrow light-eyebrow">YOUR COMMUNITY, YOUR OPPORTUNITIES</span><h1>Good work starts with a good connection.</h1><p>Meet your community, discover trusted services and turn local opportunities into meaningful progress.</p><div className="auth-feature-row"><span><Users size={17}/> Community</span><span><BriefcaseBusiness size={17}/> Services</span><span><ShieldCheck size={17}/> Trusted access</span></div></div>
      <div className="auth-story-foot"><span>Built around people and possibilities.</span><span>© ApanaSphere 2026</span></div>
    </section>
    <section className="auth-panel"><div className="auth-card"><div className="auth-mobile-brand"><img className="auth-logo" src="/apanasphere-logo.jpg" alt="ApanaSphere" /></div><span className="eyebrow">{mode === "login" ? "WELCOME BACK" : "JOIN THE COMMUNITY"}</span><h2>{mode === "login" ? "Sign in to ApanaSphere" : "Create your account"}</h2><p className="auth-subtitle">{mode === "login" ? "Continue to your workspace." : "Choose how you want to use ApanaSphere. You can update your profile later."}</p>
      <form onSubmit={onSubmit} className="auth-form">
        {mode === "register" && <><label>Full name<input value={form.name} onChange={e => setForm({...form,name:e.target.value})} placeholder="Enter your name" required/></label><label>City<input value={form.city} onChange={e => setForm({...form,city:e.target.value})} placeholder="e.g. Surat"/></label><label>Choose your module<select value={form.role} onChange={e => setForm({...form,role:e.target.value})}><option value="user">User – community and bookings</option><option value="services">Work – offer your services</option></select></label></>}
        <label>Email address<input type="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})} placeholder="you@example.com" required/></label>
        <label>Password<input type="password" minLength="6" value={form.password} onChange={e => setForm({...form,password:e.target.value})} placeholder="At least 6 characters" required/></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button auth-submit" type="submit">{mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={17}/></button>
      </form>
      <p className="auth-switch">{mode === "login" ? "New to ApanaSphere?" : "Already have an account?"} <button onClick={() => setMode(mode === "login" ? "register" : "login")}>{mode === "login" ? "Create an account" : "Sign in"}</button></p>
      <div className="demo-access"><ShieldCheck size={16}/><div><strong>Admin demo access</strong><span>admin@mic.local · Admin@123</span></div></div>
      <p className="auth-legal">By continuing, you agree to use ApanaSphere respectfully and responsibly.</p>
    </div></section>
  </div>;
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
  const { t } = useLanguage();
  const [openPostMenu, setOpenPostMenu] = useState(null);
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
    // Mobile and supported desktop browsers
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard?.writeText) {
      // Fallback: copy post text and link
      await navigator.clipboard.writeText(
        `${shareData.text}\n\n${shareUrl}`
      );

      alert("Post link copied successfully!");
    } else {
      window.prompt("Copy this post link:", shareUrl);
    }
  } catch (error) {
    if (error.name === "AbortError") {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        `${shareData.text}\n\n${shareUrl}`
      );
      alert("Post link copied successfully!");
    } catch {
      alert("Unable to share this post. Please try again.");
    }
  }
}; return <div className="community-layout"><div className="community-main"><div className="community-intro"><div><span className="eyebrow">APANASPHERE COMMUNITY</span><h2>{t("shareWorld")}</h2><p>Moments, ideas and opportunities from your community.</p></div><button className="primary-button" onClick={onPost}><Plus size={17}/>{t("createPost")}</button></div><div className="composer-card"><div className="avatar">{initials(user.name)}</div><button onClick={onPost}>What's happening, {user.name.split(" ")[0]}?</button><button className="composer-photo" onClick={onPost}><Plus size={16}/> Photo</button></div>{posts.filter(post => !post.archived).map(post => <article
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
><div className="post-author"><div className="avatar">{initials(post.author)}</div><div><strong>{post.author}</strong><span>{post.role} · {post.city || "ApanaSphere community"}</span></div>{(post.authorId
  ? String(post.authorId) === String(currentUserId)
  : post.author === user.name
) && (
  <div className="post-menu-wrapper">
    <button
      type="button"
      className="icon-button post-more"
      aria-label="More options"
      onClick={() =>
        setOpenPostMenu(openPostMenu === post.id ? null : post.id)
      }
    >
      <span>···</span>
    </button>

    {openPostMenu === post.id && (
      <div className="post-dropdown">
        <button onClick={() => onEditPost(post)}>
          ✏️ Edit Post
        </button>

        <button onClick={() =>
          onTogglePostSetting(post.id, "hideLikes")
        }>
          ❤️ {post.hideLikes ? "Show Like Count" : "Hide Like Count"}
        </button>

        <button onClick={() =>
          onTogglePostSetting(post.id, "commentsDisabled")
        }>
          💬 {post.commentsDisabled ? "Turn On Comments" : "Turn Off Comments"}
        </button>

        <button onClick={() => onArchivePost(post.id)}>
          📦 Archive Post
        </button>
      </div>
    )}
  </div>
)}</div>{post.text && <p>{post.text}</p>}{post.image && <img className="post-photo" src={post.image} alt="Community post"/>}<div className="post-meta">
  <span>
    {post.hideLikes ? "Likes hidden" : `${post.likes || 0} likes`}
  </span>
  <span>{(post.comments || []).length} comments</span>
</div><div className="post-actions"><button onClick={() => onLike(post.id)} className={post.liked ? "liked" : ""}><Heart size={18} fill={post.liked ? "currentColor" : "none"}/>Like</button><button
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
  {post.commentsDisabled ? "Comments off" : "Comment"}
</button><button
  type="button"
  onClick={() => handleSharePost(post)}
  title="Share this post"
>
  <Send size={17} />
  Share
</button><BookmarkButton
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
/></div>{openComments[post.id] && !post.commentsDisabled && (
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
        placeholder="Write a comment..."
      />
      <button type="submit" aria-label="Send comment">
        <Send size={17}/>
      </button>
    </form>
  </div>
)}</article>)}</div><aside className="community-aside"><div className="aside-card"><span className="eyebrow">COMMUNITY GUIDELINES</span><h3>Make this a helpful space.</h3><p>Share useful updates, respect other members and keep service information clear.</p><div className="guideline-row"><CheckCircle2 size={16}/> Be respectful</div><div className="guideline-row"><CheckCircle2 size={16}/> Share authentic work</div><div className="guideline-row"><CheckCircle2 size={16}/> Protect personal details</div></div><div className="aside-card soft-aside"><Sparkles size={19}/><h3>Small connections create big opportunities.</h3><p>Discover people and services from your local community.</p></div></aside></div>;
}

function ServicesPage({ services, category, setCategory, search, setSearch, onBook, provider, onList }) {
  return <div className="page-stack"><section className="service-banner"><span className="eyebrow light-eyebrow">APANASPHERE WORK</span><h2>Find the right people for the right work.</h2><p>Explore local professionals and services shared by the community.</p>{provider && <button className="hero-button" onClick={onList}><Plus size={16}/> Add your service</button>}</section><div className="filter-bar"><label className="filter-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search service, provider or city"/></label><label className="filter-select"><Filter size={16}/><select value={category} onChange={e => setCategory(e.target.value)}><option>All categories</option><option>Home services</option><option>Digital services</option><option>Creative services</option><option>Professional services</option></select><ChevronDown size={15}/></label><span className="result-count">{services.length} services found</span></div>{services.length ? <div className="service-grid">{services.map(item => <ServiceCard key={item.id} item={item} onBook={onBook}/>)}</div> : <EmptyState icon={Search} title="No matching services" text="Try another keyword or category."/ >}</div>;
}
function ServiceCard({ item, onBook }) {
  return <article className="service-card"><div className="service-photo">{item.image ? <img src={item.image} alt={item.title}/> : <div className="image-placeholder"><BriefcaseBusiness size={30}/></div>}<span className="availability-pill"><i/> Available</span></div><div className="service-card-body"><span className="eyebrow">{item.category}</span><h3>{item.title}</h3><p>{item.description || "Professional service available in your area."}</p><div className="service-provider"><div className="avatar avatar-tiny">{initials(item.provider)}</div><span>{item.provider}<small><MapPin size={12}/>{item.city}</small></span><span className="rating"><Star size={13} fill="currentColor"/>{item.rating || "New"}</span></div><div className="service-card-footer"><strong>{money(item.price)}<small> / {item.unit || "service"}</small></strong><button className="primary-button compact-button" onClick={() => onBook(item)}>Request <ArrowRight size={15}/></button></div></div></article>;
}
function MyListings({ services, onAdd, onRemove }) {
  return <div className="page-stack"><div className="section-heading"><div><span className="eyebrow">SERVICES MODULE</span><h2>My service listings</h2><p>Manage the services you have shared with the community.</p></div><button className="primary-button" onClick={onAdd}><Plus size={17}/> Add service</button></div>{services.length ? <div className="listing-list">{services.map(item => <div className="listing-row" key={item.id}><div className="listing-icon"><BriefcaseBusiness/></div><div className="listing-copy"><strong>{item.title}</strong><span>{item.category} · {item.city}</span></div><strong>{money(item.price)}</strong><span className="status-pill">Active</span><button className="danger-button" onClick={() => onRemove(item.id)}>Remove</button></div>)}</div> : <EmptyState icon={BriefcaseBusiness} title="No listings yet" text="Publish your first service to start receiving requests." action={<button className="primary-button" onClick={onAdd}><Plus size={16}/> Create listing</button>}/>}</div>;
}
function Bookings({ bookings, admin, provider, onUpdate }) {
  return <div className="page-stack"><div className="section-heading"><div><span className="eyebrow">SERVICE ACTIVITY</span><h2>{admin ? "All booking requests" : provider ? "Customer requests" : "My bookings"}</h2><p>{admin ? "Monitor requests across the marketplace." : provider ? "Review and update requests for your services." : "Track the status of your service requests."}</p></div></div>{bookings.length ? <div className="booking-list">{bookings.map(item => <article className="booking-row" key={item.id}><div className="booking-icon"><FileText/></div><div className="booking-info"><strong>{item.title}</strong><span>{provider ? `Customer: ${item.customer}` : `Provider: ${item.provider}`} · {new Date(item.createdAt).toLocaleDateString()}</span></div><span className={`booking-status ${item.status.toLowerCase()}`}>{item.status}</span>{(admin || provider) && item.status === "Requested" && <div className="booking-buttons"><button className="approve-button" onClick={() => onUpdate(item.id,"Accepted")}>Accept</button><button className="danger-button" onClick={() => onUpdate(item.id,"Declined")}>Decline</button></div>}</article>)}</div> : <EmptyState icon={FileText} title="No bookings yet" text="Your service requests will appear here when someone books a listing."/>}</div>;
}

function ProfilePage({
  user,
  posts,
  bookings,
  currentUserId,
  onProfileUpdate,
  archivedPosts = [],
  onRestorePost = () => {}
}) {
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [showSavedPosts, setShowSavedPosts] = useState(false);
  const [showArchivedPosts, setShowArchivedPosts] = useState(false);

  if (showSavedPosts) {
    return (
      <SavedPosts
        currentUserId={currentUserId}
        onBack={() => setShowSavedPosts(false)}
      />
    );
  }

  return (
    <div className="profile-page">
      <section className="profile-cover" />

      <div className="profile-details">
        <div className="avatar avatar-profile">
          {user.photo ? (
            <img
              src={user.photo}
              alt="Profile"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: "50%"
              }}
            />
          ) : (
            initials(user.name)
          )}
        </div>

        <div>
          <h2>{user.name}</h2>
          <p>{roleLabel(user.role)} · {user.city}</p>
          <span>{user.email}</span>
        </div>

        <button
          type="button"
          className="profile-settings-trigger"
          onClick={() => setShowProfileSettings(true)}
        >
          <Settings size={17} />
          Settings
        </button>
      </div>

      <div className="profile-stat-row">
        <div>
          <strong>{posts.length}</strong>
          <span>Posts</span>
        </div>
        <div>
          <strong>{bookings.length}</strong>
          <span>Bookings</span>
        </div>
        <div>
          <strong>
            {user.role === "admin"
              ? "Admin"
              : user.role === "services"
              ? "Work"
              : "User"}
          </strong>
          <span>Module</span>
        </div>
      </div>

           {showProfileSettings && (
        <ProfileSettings
          user={user}
          currentUserId={currentUserId}
          onProfileUpdate={onProfileUpdate}
          onClose={() => setShowProfileSettings(false)}
          archivedPosts={archivedPosts}
          onRestorePost={onRestorePost}
          onOpenSavedPosts={() => {
            setShowProfileSettings(false);
            setShowSavedPosts(true);
          }}
        />
      )}
    </div>
  );
}

function UserManagement({ users, onRole }) {
  return <div className="page-stack"><div className="section-heading"><div><span className="eyebrow">ADMIN MODULE</span><h2>User management</h2><p>Review registered accounts and manage module access.</p></div></div><div className="table-card"><div className="table-head"><strong>Member</strong><strong>Email</strong><strong>Module access</strong><strong>Joined</strong></div>{users.map(user => <div className="table-row" key={user.id}><div className="member-cell"><div className="avatar avatar-tiny">{initials(user.name)}</div><strong>{user.name}</strong></div><span>{user.email}</span><select value={user.role} disabled={user.role === "admin"} onChange={e => onRole(user.id,e.target.value)}><option value="user">User</option><option value="services">Work (worker)</option><option value="admin">Admin</option></select><span>{new Date(user.createdAt).toLocaleDateString()}</span></div>)}</div></div>;
}
function ServiceModeration({ services, onStatus }) {
  return <div className="page-stack"><div className="section-heading"><div><span className="eyebrow">ADMIN MODULE</span><h2>Service moderation</h2><p>Keep marketplace listings accurate and appropriate.</p></div></div><div className="table-card"><div className="table-head service-table-head"><strong>Service</strong><strong>Provider</strong><strong>Price</strong><strong>Status</strong><strong>Action</strong></div>{services.map(item => <div className="table-row service-table-row" key={item.id}><strong>{item.title}</strong><span>{item.provider}</span><span>{money(item.price)}</span><span className="status-pill">{item.status}</span><button className="subtle-button" onClick={() => onStatus(item.id,item.status === "active" ? "hidden" : "active")}>{item.status === "active" ? "Hide listing" : "Restore"}</button></div>)}</div></div>;
}
function EmptyState({ icon: Icon, title, text, action }) {
  return <div className="empty-state"><span><Icon size={25}/></span><h3>{title}</h3><p>{text}</p>{action}</div>;
}
function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><section className="modal-card" role="dialog" aria-modal="true" aria-label={title}><div className="modal-header"><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button></div>{children}</section></div>;
}
