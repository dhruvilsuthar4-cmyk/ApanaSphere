
import React, { useEffect, useRef, useState } from "react";
import {
  UserRound, Camera, ShieldCheck, LockKeyhole,
  Eye, Bookmark, Trash2, Save, X, Upload,
  CheckCircle2, AlertCircle, MapPin, Mail,
  Phone, EyeOff, Archive, ArchiveRestore
} from "lucide-react";

import { getProfile, saveProfile } from "./profileStorage";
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
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("edit");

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
      const leave = window.confirm(t("unsavedChanges"));
      if (!leave) return;
    }
    onClose?.();
  };

  const validateProfile = () => {
    if (!profile.fullName.trim()) {
      setError(t("enterFullNameError"));
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
      setError(t("validEmailError"));
      return false;
    }

    if (
      profile.phone &&
      !/^[+0-9()\-\s]{7,18}$/.test(profile.phone)
    ) {
      setError(t("validPhoneError"));
      return false;
    }

    if (profile.bio.length > 300) {
      setError(t("bioLengthError"));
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
    setMessage(t("profileUpdated"));
  };

  const handlePhoto = event => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];

    if (!allowed.includes(file.type)) {
      setError(t("allowedImageTypes"));
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError(t("imageSizeError"));
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateField("photo", reader.result);
      setMessage(t("photoPreviewUpdated"));
    };

    reader.onerror = () => setError(t("imageReadError"));
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const savePhoto = () => {
    if (!profile.photo) {
      setError(t("uploadPhotoFirst"));
      return;
    }

    const image = new Image();

    image.onload = () => {
      const size = 512;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;

      const ctx = canvas.getContext("2d");

      const scale =
        Math.max(size / image.width, size / image.height) * zoom;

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
      setMessage(t("photoUpdated"));
    };

    image.onerror = () => setError(t("imageProcessError"));
    image.src = profile.photo;
  };

  const removePhoto = () => {
    if (!window.confirm(t("confirmRemovePhoto"))) return;

    const updated = { ...profile, photo: "" };

    setProfile(updated);
    saveProfile(currentUserId, updated);
    setOriginalProfile(updated);
    onProfileUpdate?.(updated);
    setMessage(t("photoRemoved"));
  };

  const changePassword = () => {
    if (!passwords.current || !passwords.next || !passwords.confirm) {
      setError(t("fillPasswordFields"));
      return;
    }

    if (passwords.next.length < 8) {
      setError(t("passwordLengthError"));
      return;
    }

    if (passwords.next !== passwords.confirm) {
      setError(t("passwordMismatch"));
      return;
    }

    setError(t("passwordBackendRequired"));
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
      setError(t("deleteConfirmError"));
      return;
    }

    const finalCheck = window.confirm(t("finalDeleteConfirm"));
    if (!finalCheck) return;

    if (onAccountDelete) {
      onAccountDelete();
      return;
    }

    setError(t("deleteBackendRequired"));
  };

  const avatar = profile.photo || defaultAvatar;

  const privacyOptions = [
    ["showEmail", "showEmailProfile", "allowEmailView"],
    ["showPhone", "showPhoneProfile", "allowPhoneView"],
    ["showActivity", "showActivityProfile", "allowActivityView"]
  ];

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
              <img src={avatar} alt={t("profilePhoto")} />
              <div>
                <strong>{profile.fullName || t("yourName")}</strong>
                <span>{profile.email || t("yourEmail")}</span>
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
                  <h3>{t("personalInformation")}</h3>
                  <p>{t("updateProfileDetails")}</p>
                </div>

                <div className="ps-form-grid">
                  <label>
                    {t("fullName")}
                    <span className="ps-input-icon">
                      <UserRound size={16} />
                      <input
                        value={profile.fullName}
                        onChange={e =>
                          updateField("fullName", e.target.value)
                        }
                        placeholder={t("enterFullName")}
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
                        onChange={e =>
                          updateField("email", e.target.value)
                        }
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
                        onChange={e =>
                          updateField("phone", e.target.value)
                        }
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
                        onChange={e =>
                          updateField("location", e.target.value)
                        }
                        placeholder={t("cityState")}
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
                    placeholder={t("tellAboutYourself")}
                  />
                  <small>
                    {profile.bio.length}/300 {t("characters")}
                  </small>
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
                  <h3>{t("profilePhotoTitle")}</h3>
                  <p>{t("chooseClearPhoto")}</p>
                </div>

                <div className="ps-photo-box">
                  <div className="ps-photo-preview">
                    <img
                      src={avatar}
                      alt={t("photoPreview")}
                      style={{ transform: `scale(${zoom})` }}
                    />
                  </div>

                  <div className="ps-photo-info">
                    <h4>{t("photoPreview")}</h4>
                    <p>{t("photoFormat")}</p>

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
                      <Trash2 size={15} /> {t("removePhoto")}
                    </button>
                  </div>
                </div>

                <div className="ps-zoom-control">
                  <label>{t("previewZoomCrop")}</label>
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

                <p className="ps-hint">{t("photoZoomHint")}</p>

                <button className="ps-primary" onClick={savePhoto}>
                  <Save size={16} /> {t("savePhoto")}
                </button>
              </section>
            )}

            {activeTab === "security" && (
              <section>
                <div className="ps-section-heading">
                  <h3>{t("accountSecurityTitle")}</h3>
                  <p>{t("managePassword")}</p>
                </div>

                <div className="ps-security-card">
                  <ShieldCheck size={24} />
                  <div>
                    <strong>{t("changePassword")}</strong>
                    <p>{t("currentPasswordHelp")}</p>
                  </div>
                </div>

                <label className="ps-full-label">
                  {t("currentPassword")}
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={passwords.current}
                    onChange={e =>
                      setPasswords({ ...passwords, current: e.target.value })
                    }
                  />
                </label>

                <label className="ps-full-label">
                  {t("newPassword")}
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={passwords.next}
                    onChange={e =>
                      setPasswords({ ...passwords, next: e.target.value })
                    }
                  />
                </label>

                <label className="ps-full-label">
                  {t("confirmNewPassword")}
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={passwords.confirm}
                    onChange={e =>
                      setPasswords({ ...passwords, confirm: e.target.value })
                    }
                  />
                </label>

                <button
                  className="ps-text-button"
                  onClick={() => setShowPasswords(!showPasswords)}
                >
                  {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
                  {showPasswords ? t("hidePasswords") : t("showPasswords")}
                </button>

                <button className="ps-primary" onClick={changePassword}>
                  <LockKeyhole size={16} /> {t("updatePassword")}
                </button>

                <div className="ps-account-info">
                  <h4>{t("accountInformation")}</h4>
                  <p><b>{t("name")}:</b> {profile.fullName || t("notSet")}</p>
                  <p><b>{t("email")}:</b> {profile.email || t("notSet")}</p>
                  <p><b>{t("userId")}:</b> {String(currentUserId)}</p>
                </div>
              </section>
            )}

            {activeTab === "privacy" && (
              <section>
                <div className="ps-section-heading">
                  <h3>{t("privacySettings")}</h3>
                  <p>{t("chooseInformation")}</p>
                </div>

                {privacyOptions.map(([key, title, description]) => (
                  <div className="ps-privacy-row" key={key}>
                    <div>
                      <strong>{t(title)}</strong>
                      <p>{t(description)}</p>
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
                  <p>{t("savedPostsHelp")}</p>
                </div>

                <div className="ps-saved-placeholder">
                  <Bookmark size={25} />
                  <strong>{t("openSavedPosts")}</strong>
                  <p>{t("viewManageSaved")}</p>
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
                  <h3>{t("archivedPosts")}</h3>
                  <p>{t("archivedPostsHelp")}</p>
                </div>

                <div style={{ display: "grid", gap: "16px" }}>
                  {archivedPosts.length === 0 ? (
                    <div className="ps-saved-placeholder">
                      <Archive size={25} />
                      <strong>{t("noArchivedPosts")}</strong>
                      <p>{t("archivedPostsInfo")}</p>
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
                          {post.text || t("photoPost")}
                        </p>

                        {post.image && (
                          <img
                            src={post.image}
                            alt={t("archivedPostImage")}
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
                  <p>{t("deleteWarning")}</p>
                </div>

                <label className="ps-full-label">
                  {t("typeDelete")}
                  <input
                    value={deleteText}
                    onChange={e => setDeleteText(e.target.value)}
                    placeholder={t("deletePlaceholder")}
                  />
                </label>

                <label className="ps-check-label">
                  <input
                    type="checkbox"
                    checked={deleteConfirmed}
                    onChange={e => setDeleteConfirmed(e.target.checked)}
                  />
                  {t("deleteAcknowledgement")}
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
