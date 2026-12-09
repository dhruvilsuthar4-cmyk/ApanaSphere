
import React, { useEffect, useState } from "react";
import {
  Bookmark,
  BookmarkX,
  Heart,
  MessageCircle,
  ArrowLeft
} from "lucide-react";

import {
  getSavedPosts,
  removeSavedPost
} from "./profileStorage";

import "./../../styles/profile-settings.css";
import { useLanguage } from "../../language";

export default function SavedPosts({
  currentUserId = "guest",
  onBack
}) {
  const { t } = useLanguage();

  const [posts, setPosts] = useState(() =>
    getSavedPosts(currentUserId)
  );

  useEffect(() => {
    setPosts(getSavedPosts(currentUserId));
  }, [currentUserId]);

  const unsave = postId => {
    const updated = removeSavedPost(currentUserId, postId);
    setPosts(updated);
  };

  return (
    <div className="saved-page">
      <div className="saved-heading">
        <div>
          <span className="ps-eyebrow">
            {t("savedCollection")}
          </span>

          <h2>{t("savedPosts")}</h2>

          <p>{t("allBookmarkedPosts")}</p>
        </div>

        {onBack && (
          <button className="ps-secondary" onClick={onBack}>
            <ArrowLeft size={16} />
            {t("back")}
          </button>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="saved-empty">
          <div className="saved-empty-icon">
            <Bookmark size={32} />
          </div>

          <h3>{t("noSavedPosts")}</h3>

          <p>{t("savedPostsEmptyHelp")}</p>

          {onBack && (
            <button className="ps-primary" onClick={onBack}>
              {t("exploreCommunity")}
            </button>
          )}
        </div>
      ) : (
        <div className="saved-grid">
          {posts.map(post => (
            <article className="saved-card" key={post.id}>
              {post.image && (
                <img
                  className="saved-post-image"
                  src={post.image}
                  alt={t("savedPostImage")}
                />
              )}

              <div className="saved-card-body">
                <div className="saved-author">
                  <div className="saved-author-avatar">
                    {(post.author || post.name || "U")
                      .slice(0, 1)
                      .toUpperCase()}
                  </div>

                  <div>
                    <strong>
                      {post.author || post.name || t("communityMember")}
                    </strong>

                    <small>
                      {post.date || post.createdAt || t("recentlyShared")}
                    </small>
                  </div>
                </div>

                <p className="saved-description">
                  {post.description ||
                    post.text ||
                    post.content ||
                    t("noDescription")}
                </p>

                <div className="saved-card-footer">
                  <span>
                    <Heart size={14} />
                    {post.likes || 0}
                  </span>

                  <span>
                    <MessageCircle size={14} />
                    {post.comments || 0}
                  </span>

                  <button onClick={() => unsave(post.id)}>
                    <BookmarkX size={15} />
                    {t("unsave")}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
