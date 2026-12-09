
import React, { useEffect, useRef, useState } from "react";
import {
  UserRound, Camera, ShieldCheck, LockKeyhole,
  Eye, Bookmark, Trash2, Save, X, Upload,
  CheckCircle2, AlertCircle, MapPin, Mail,
  Phone, ImagePlus, EyeOff, Archive, ArchiveRestore
} from "lucide-react";

import {
  getProfile,
  saveProfile
} from "./profileStorage";

import "./../../styles/profile-settings.css";
import { useLanguage } from "../../language";

const sections = [
  { id: "edit", label: "editProfile", icon: UserRound },
  { id: "photo", label: "profilePhoto", icon: Camera },
  { id: "security", label: "accountSecurity", icon: ShieldCheck },
  { id: "privacy", label: "privacySettings", icon: Eye },
  { id: "saved", label: "savedPosts", icon: Bookmark },
  { id: "archived", label: "archivedPosts", icon: Archive },
  { id: "delete", label: "deleteAccount", icon: Trash2 }
];

const defaultAvatar =
  "https://ui-avatars.com/api/?name=Apana+User&background=e4f2e8&color=245b3d&size=256";

export default function ProfileSettings({
  user = {},
  currentUserId = user.id || user.email || "guest",
  onProfileUpdate,
  onClose,
  onOpenSavedPosts,
  onAccountDelete,
  archivedPosts = [],
  onRestorePost = () => {}
}) {
  const [activeTab, setActiveTab] = useState("edit");
  const { t } = useLanguage();
  const [profile, setProfile] = useState(() =>
    getProfile(currentUserId, {
      fullName: user.fullName || user.name || "",
      email: user.email || "",
      bio: user.bio || "",
      location: user.location || "",
      phone: user.phone || "",
      photo: user.photo || user.avatar || ""
    })
  );

  const [originalProfile, setOriginalProfile] = useState(profile);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: ""
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [privacy, setPrivacy] = useState(() => {
  try {
    return {
      showEmail: false,
      showPhone: false,
      showActivity: true,
      ...JSON.parse(
        localStorage.getItem(`apanasphere_privacy_${currentUserId}`) || "{}"
      )
    };
  } catch {
    return {
      showEmail: false,
      showPhone: false,
      showActivity: true
    };
  }
});
  const [deleteText, setDeleteText] = useState("");
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);

  const fileRef = useRef(null);

  useEffect(() => {
    const loaded = getProfile(currentUserId, {
      fullName: user.fullName || user.name || "",
      email: user.email || "",
      bio: user.bio || "",
      location: user.location || "",
      phone: user.phone || "",
      photo: user.photo || user.avatar || ""
    });

    setProfile(loaded);
    setOriginalProfile(loaded);
  }, [currentUserId]);

  const updateField = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    setMessage("");
    setError("");
  };

  const hasUnsavedChanges =
    JSON.stringify(profile) !== JSON.stringify(originalProfile);

  const closeSettings = () => {
    if (hasUnsavedChanges) {
      const leave = window.confirm(
        "You have unsaved changes. Leave without saving?"
      );
      if (!leave) return;
    }
    onClose?.();
  };

  const validateProfile = () => {
    if (!profile.fullName.trim()) {
      setError("Please enter your full name.");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
      setError("Please enter a valid email address.");
      return false;
    }

    if (
      profile.phone &&
      !/^[+0-9()\-\s]{7,18}$/.test(profile.phone)
    ) {
      setError("Please enter a valid phone number.");
      return false;
    }

    if (profile.bio.length > 300) {
      setError("Bio must be 300 characters or less.");
      return false;
    }

    return true;
  };

  const handleSaveProfile = () => {
    if (!validateProfile()) return;

    saveProfile(currentUserId, profile);
    setOriginalProfile(profile);
    onProfileUpdate?.(profile);
    setError("");
    setMessage("Profile updated successfully!");
  };

  const handlePhoto = event => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowed.includes(file.type)) {
      setError("Only JPG, JPEG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be less than 2 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateField("photo", reader.result);
      setMessage("Photo preview updated. Click Save Photo to apply.");
    };

    reader.onerror = () => setError("Unable to read this image.");
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const savePhoto = () => {
  if (!profile.photo) {
    setError("Please upload a photo first.");
    return;
  }

  const image = new Image();

  image.onload = () => {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");

    const scale = Math.max(
      size / image.width,
      size / image.height
    ) * zoom;

    const width = image.width * scale;
    const height = image.height * scale;

    const x = (size - width) / 2;
    const y = (size - height) / 2;

    ctx.drawImage(image, x, y, width, height);

    const croppedPhoto = canvas.toDataURL("image/jpeg", 0.88);
    const updated = { ...profile, photo: croppedPhoto };

    setProfile(updated);
    saveProfile(currentUserId, updated);
    setOriginalProfile(updated);
    onProfileUpdate?.(updated);

    setZoom(1);
    setError("");
    setMessage("Profile photo cropped and updated successfully!");
  };

  image.onerror = () => setError("Could not process this image.");
  image.src = profile.photo;
};
  const removePhoto = () => {
    if (!window.confirm("Remove your current profile photo?")) return;
    updateField("photo", "");
    const updated = { ...profile, photo: "" };
    setProfile(updated);
    saveProfile(currentUserId, updated);
    setOriginalProfile(updated);
    onProfileUpdate?.(updated);
    setMessage("Profile photo removed.");
  };

  const changePassword = () => {
    if (!passwords.current || !passwords.next || !passwords.confirm) {
      setError("Please fill in all password fields.");
      return;
    }

    if (passwords.next.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (passwords.next !== passwords.confirm) {
      setError("New password and confirmation do not match.");
      return;
    }

    setError(
      "Password changes require your Django backend API. This demo does not store passwords."
    );
  };

  const handlePrivacyChange = key => {
    setPrivacy(prev => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem(
        `apanasphere_privacy_${currentUserId}`,
        JSON.stringify(updated)
      );
      return updated;
    });
  };

  const handleDelete = () => {
    if (!deleteConfirmed || deleteText !== "DELETE") {
      setError('Type DELETE and tick the confirmation box to continue.');
      return;
    }

    const finalCheck = window.confirm(
      "FINAL CONFIRMATION: Permanently delete this account?"
    );

    if (!finalCheck) return;

    if (onAccountDelete) {
      onAccountDelete();
      return;
    }

    setError(
      "Connect the Django account deletion API before enabling permanent deletion."
    );
  };

  const avatar = profile.photo || defaultAvatar;

  return (
    <div className="ps-overlay">
      <div className="ps-container">
        <header className="ps-header">
          <div>
            <span className="ps-eyebrow">{t("account")}</span>
            <h2>{t("profileSettings")}</h2>
            <p>{t("manageProfile")}</p>
          </div>

          <button className="ps-close" onClick={closeSettings}>
            <X size={20} />
          </button>
        </header>

        <div className="ps-layout">
          <aside className="ps-sidebar">
            <div className="ps-mini-profile">
              <img src={avatar} alt="Profile" />
              <div>
                <strong>{profile.fullName || "Your Name"}</strong>
                <span>{profile.email || "Your email"}</span>
              </div>
            </div>

            <nav>
              {sections.map(item => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.id}
                    className={
                      activeTab === item.id ? "ps-nav active" : "ps-nav"
                    }
                  onClick={() => {
  setActiveTab(item.id);
  setError("");
  setMessage("");
}}
                  >
                    <Icon size={17} />
                   {t(item.label)}
                  </button>
                );
              })}
            </nav>

            <div className="ps-sidebar-note">
              <ShieldCheck size={18} />
              <strong>{t("accountControl")}</strong>
              <span>{t("keepInformation")}</span>
            </div>
          </aside>

          <main className="ps-content">
            {message && (
              <div className="ps-message success">
                <CheckCircle2 size={17} /> {message}
              </div>
            )}

            {error && (
              <div className="ps-message error">
                <AlertCircle size={17} /> {error}
              </div>
            )}

            {activeTab === "edit" && (
              <section>
                <div className="ps-section-heading">
                  <h3>	{t("personalInformation")}</h3>
                  <p>Update the details shown on your ApanaSphere profile.</p>
                </div>

                <div className="ps-form-grid">
                  <label>
                    {t("fullName")}
                    <span className="ps-input-icon">
                      <UserRound size={16} />
                      <input
                        value={profile.fullName}
                        onChange={e => updateField("fullName", e.target.value)}
                        placeholder="Enter your full name"
                      />
                    </span>
                  </label>

                  <label>
                    	{t("emailAddress")}
                    <span className="ps-input-icon">
                      <Mail size={16} />
                      <input
                        type="email"
                        value={profile.email}
                        onChange={e => updateField("email", e.target.value)}
                        placeholder="you@example.com"
                      />
                    </span>
                  </label>

                  <label>
                   {t("phoneNumber")}
                    <span className="ps-input-icon">
                      <Phone size={16} />
                      <input
                        type="tel"
                        value={profile.phone}
                        onChange={e => updateField("phone", e.target.value)}
                        placeholder="+91 98765 43210"
                      />
                    </span>
                  </label>

                  <label>
                  {t("location")}
                    <span className="ps-input-icon">
                      <MapPin size={16} />
                      <input
                        value={profile.location}
                        onChange={e => updateField("location", e.target.value)}
                        placeholder="City, State"
                      />
                    </span>
                  </label>
                </div>

                <label className="ps-full-label">
                  {t("aboutBio")}
                  <textarea
                    rows="5"
                    maxLength={300}
                    value={profile.bio}
                    onChange={e => updateField("bio", e.target.value)}
                    placeholder="Tell the community a little about yourself..."
                  />
                  <small>{profile.bio.length}/300 characters</small>
                </label>

                <div className="ps-footer-actions">
                  <button className="ps-primary" onClick={handleSaveProfile}>
                    <Save size={16} /> {t("updateProfile")}
                  </button>
                </div>
              </section>
            )}

            {activeTab === "photo" && (
              <section>
                <div className="ps-section-heading">
                  <h3> {t("profilePhotoTitle")}</h3>
                  <p>Choose a clear photo so people can recognise you.</p>
                </div>

                <div className="ps-photo-box">
                  <div className="ps-photo-preview">
                    <img
                      src={avatar}
                      alt="Profile preview"
                      style={{ transform: `scale(${zoom})` }}
                    />
                  </div>

                  <div className="ps-photo-info">
                    <h4>{t("photoPreview")}</h4>
                    <p>JPG, JPEG, PNG or WEBP. Maximum size 2 MB.</p>

                    <button
                      className="ps-primary"
                      onClick={() => fileRef.current?.click()}
                    >
                      <Upload size={16} /> {t("uploadNewPhoto")}
                    </button>

                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={handlePhoto}
                    />

                    <button className="ps-secondary" onClick={removePhoto}>
                      <Trash2 size={15} />  {t("removePhoto")}
                    </button>
                  </div>
                </div>

                <div className="ps-zoom-control">
                  <label>Preview zoom / crop</label>
                  <input
                    type="range"
                    min="1"
                    max="1.8"
                    step="0.05"
                    value={zoom}
                    onChange={e => setZoom(Number(e.target.value))}
                  />
                  <span>{Math.round(zoom * 100)}%</span>
                </div>

                <p className="ps-hint">
                  The zoom control adjusts the preview. For a permanent
                  server-side crop, connect an image-processing endpoint.
                </p>

                <button className="ps-primary" onClick={savePhoto}>
                  <Save size={16} /> Save Photo
                </button>
              </section>
            )}

            {activeTab === "security" && (
              <section>
                <div className="ps-section-heading">
                  <h3>{t("accountSecurityTitle")}</h3>
                  <p>Manage your password and account information.</p>
                </div>

                <div className="ps-security-card">
                  <ShieldCheck size={24} />
                  <div>
                    <strong>{t("changePassword")}</strong>
                    <p>Use your current password to set a new one.</p>
                  </div>
                </div>

                <label className="ps-full-label">
                  {t("currentPassword")}
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={passwords.current}
                    onChange={e => setPasswords({
                      ...passwords, current: e.target.value
                    })}
                  />
                </label>

                <label className="ps-full-label">
                {t("newPassword")}
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={passwords.next}
                    onChange={e => setPasswords({
                      ...passwords, next: e.target.value
                    })}
                  />
                </label>

                <label className="ps-full-label">
                 {t("confirmNewPassword")}
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={passwords.confirm}
                    onChange={e => setPasswords({
                      ...passwords, confirm: e.target.value
                    })}
                  />
                </label>

                <button
                  className="ps-text-button"
                  onClick={() => setShowPasswords(!showPasswords)}
                >
                  {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
                  {showPasswords ? "Hide passwords" : "Show passwords"}
                </button>

                <button className="ps-primary" onClick={changePassword}>
                  <LockKeyhole size={16} /> {t("updatePassword")}
                </button>

                <div className="ps-account-info">
                  <h4>{t("accountInformation")}</h4>
                  <p><b>Name:</b> {profile.fullName || "Not set"}</p>
                  <p><b>Email:</b> {profile.email || "Not set"}</p>
                  <p><b>User ID:</b> {String(currentUserId)}</p>
                </div>
              </section>
            )}

            {activeTab === "privacy" && (
              <section>
                <div className="ps-section-heading">
                  <h3>Privacy settings</h3>
                  <p>Choose what information you want to share.</p>
                </div>

                {[
                  ["showEmail", "Show email on profile", "Allow other members to view your email."],
                  ["showPhone", "Show phone number", "Allow other members to view your phone number."],
                  ["showActivity", "Show community activity", "Allow members to see your public posts."]
                ].map(([key, title, description]) => (
                  <div className="ps-privacy-row" key={key}>
                    <div>
                      <strong>{title}</strong>
                      <p>{description}</p>
                    </div>
                    <button
                      className={privacy[key] ? "ps-toggle on" : "ps-toggle"}
                      onClick={() => handlePrivacyChange(key)}
                      aria-pressed={privacy[key]}
                    >
                      <span />
                    </button>
                  </div>
                ))}
              </section>
            )}

            {activeTab === "saved" && (
              <section>
                <div className="ps-section-heading">
                  <h3>{t("savedPosts")}</h3>
                  <p>Your bookmarked community posts are available here.</p>
                </div>
                <div className="ps-saved-placeholder">
                  <Bookmark size={25} />
                  <strong>{t("openSavedPosts")}</strong>
                  <p>View and manage posts you have bookmarked.</p>
                  <button
                    className="ps-primary"
                    onClick={onOpenSavedPosts}
                  >
                    {t("viewSavedPosts")}
                  </button>
                </div>
              </section>
            )}
            {activeTab === "archived" && (
  <section>
    <div className="ps-section-heading">
      <h3>A{t("archivedPosts")}</h3>
      <p>Your archived community posts are private to you. You can restore them anytime.</p>
    </div>

    <div style={{ display: "grid", gap: "16px" }}>
      {archivedPosts.length === 0 ? (
        <div className="ps-saved-placeholder">
          <Archive size={25} />
          <strong>{t("noArchivedPosts")}</strong>
          <p>Posts you archive from the Community will appear here.</p>
        </div>
      ) : (
        archivedPosts.map(post => (
          <article
            key={post.id}
            style={{
              border: "1px solid #e3ebe6",
              borderRadius: "12px",
              padding: "16px",
              background: "#fff"
            }}
          >
            <p style={{ whiteSpace: "pre-wrap", marginTop: 0 }}>
              {post.text || "Photo post"}
            </p>

            {post.image && (
              <img
                src={post.image}
                alt="Archived post"
                style={{
                  width: "100%",
                  maxHeight: "240px",
                  objectFit: "cover",
                  borderRadius: "10px",
                  marginBottom: "12px"
                }}
              />
            )}

            <button
              type="button"
              className="ps-primary"
              onClick={() => onRestorePost(post.id)}
            >
              <ArchiveRestore size={16} />
              {t("restorePost")}
            </button>
          </article>
        ))
      )}
    </div>
  </section>
)}

            {activeTab === "delete" && (
              <section>
                <div className="ps-danger-card">
                  <Trash2 size={25} />
                  <h3>{t("deleteAccount")}</h3>
                  <p>
                    Account deletion is permanent. Your profile and account
                    data may become unavailable. This action must be handled
                    by the Django backend.
                  </p>
                </div>

                <label className="ps-full-label">
                  Type DELETE to confirm
                  <input
                    value={deleteText}
                    onChange={e => setDeleteText(e.target.value)}
                    placeholder="Type DELETE"
                  />
                </label>

                <label className="ps-check-label">
                  <input
                    type="checkbox"
                    checked={deleteConfirmed}
                    onChange={e => setDeleteConfirmed(e.target.checked)}
                  />
                  I understand that this action cannot be undone.
                </label>

                <button
                  className="ps-delete-button"
                  onClick={handleDelete}
                >
                  <Trash2 size={16} /> {t("permanentlyDelete")}
                </button>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
