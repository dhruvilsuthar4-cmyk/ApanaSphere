import React, { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import {
  isPostSaved,
  toggleSavedPost
} from "./profileStorage";
import { useLanguage } from "../../language";

export default function BookmarkButton({
  post,
  currentUserId = "guest"
}) {
  const { t } = useLanguage();
  const [saved, setSaved] = useState(() =>
    isPostSaved(currentUserId, post.id)
  );

  useEffect(() => {
    setSaved(isPostSaved(currentUserId, post.id));
  }, [currentUserId, post.id]);

  const handleBookmark = () => {
    const updated = toggleSavedPost(currentUserId, {
      ...post,
      savedAt: new Date().toISOString()
    });

    setSaved(
      updated.some(item => String(item.id) === String(post.id))
    );
  };

  return (
    <button
      type="button"
      onClick={handleBookmark}
      className={`apana-bookmark-button ${saved ? "is-saved" : ""}`}
      aria-label={saved ? t("removeSavedPost") : t("savePost")}
      title={saved ? t("removeFromSaved") : t("savePost")}
    >
      <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
      <span>{saved ? t("saved") : t("save")}</span>
    </button>
  );
}
