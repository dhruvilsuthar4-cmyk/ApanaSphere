
from django.urls import path

from .views import (
    PostListCreateView,
    PostDetailView,
    FeedView,
    LikeToggleView,
    CommentListCreateView,
    CommentRepliesView,
    CommentDeleteView,
    FollowToggleView,
    FollowersListView,
    FollowingListView,
    SavedPostToggleView,
    MySavedPostsView,
    MyPostsView,
)

urlpatterns = [
    # Posts
    path("posts/", PostListCreateView.as_view(), name="social-post-list-create"),
    path("posts/<int:pk>/", PostDetailView.as_view(), name="social-post-detail"),
    path("posts/mine/", MyPostsView.as_view(), name="social-my-posts"),

    # Feed
    path("feed/", FeedView.as_view(), name="social-feed"),

    # Likes
    path("posts/<int:post_id>/like/", LikeToggleView.as_view(), name="social-like-toggle"),

    # Comments
    path("posts/<int:post_id>/comments/", CommentListCreateView.as_view(), name="social-comments"),
    path(
        "posts/<int:post_id>/comments/<int:comment_id>/replies/",
        CommentRepliesView.as_view(),
        name="social-comment-replies"
    ),
    path("comments/<int:comment_id>/", CommentDeleteView.as_view(), name="social-comment-delete"),

    # Follow
    path("users/<int:user_id>/follow/", FollowToggleView.as_view(), name="social-follow-toggle"),
    path("users/<int:user_id>/followers/", FollowersListView.as_view(), name="social-followers"),
    path("users/<int:user_id>/following/", FollowingListView.as_view(), name="social-following"),

    # Saved posts
    path("posts/<int:post_id>/save/", SavedPostToggleView.as_view(), name="social-save-toggle"),
    path("saved/", MySavedPostsView.as_view(), name="social-saved-posts"),
]
