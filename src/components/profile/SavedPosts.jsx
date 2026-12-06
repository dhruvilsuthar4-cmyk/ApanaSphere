
import React, { useEffect, useState } from "react";
import { Bookmark, BookmarkX, Heart, MessageCircle, ArrowLeft } from "lucide-react";
import {
  getSavedPosts,
  removeSavedPost
} from "./profileStorage";

import "./../../styles/profile-settings.css";

export default function SavedPosts({
  currentUserId = "guest",
  onBack
}) {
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
          <span className="ps-eyebrow">YOUR COLLECTION</span>
          <h2>Saved Posts</h2>
          <p>All the community posts you have bookmarked.</p>
        </div>

        {onBack && (
          <button className="ps-secondary" onClick={onBack}>
            <ArrowLeft size={16} /> Back
          </button>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="saved-empty">
          <div className="saved-empty-icon">
            <Bookmark size={32} />
          </div>
          <h3>No saved posts yet</h3>
          <p>
            When you bookmark a community post, it will appear here.
          </p>
          {onBack && (
            <button className="ps-primary" onClick={onBack}>
              Explore Community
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
                  alt="Saved post"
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
                    <strong>{post.author || post.name || "Community member"}</strong>
                    <small>
                      {post.date || post.createdAt || "Recently shared"}
                    </small>
                  </div>
                </div>

                <p className="saved-description">
                  {post.description || post.text || post.content || "No description available."}
                </p>

                <div className="saved-card-footer">
                  <span>
                    <Heart size={14} /> {post.likes || 0}
                  </span>
                  <span>
                    <MessageCircle size={14} /> {post.comments || 0}
                  </span>

                  <button onClick={() => unsave(post.id)}>
                    <BookmarkX size={15} /> Unsave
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
