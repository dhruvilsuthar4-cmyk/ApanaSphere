
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Post, Like, Comment, Follow, SavedPost
from .serializers import (
    PostSerializer,
    CommentSerializer,
    FollowSerializer,
    SavedPostSerializer,
)

User = get_user_model()


# --------------------------------------------------
# ACTIVE USER PROTECTION
# --------------------------------------------------

def ensure_active_user(user):
    if not user.is_authenticated or not user.is_active:
        raise PermissionDenied(
            "Your account is inactive or suspended."
        )


# --------------------------------------------------
# POST VISIBILITY
# --------------------------------------------------

def visible_posts_for(user):
    queryset = Post.objects.filter(
        is_active=True,
        author__is_active=True
    )

    if not user or not user.is_authenticated:
        return queryset.filter(
            visibility=Post.Visibility.PUBLIC
        )

    return queryset.filter(
        Q(visibility=Post.Visibility.PUBLIC) |
        Q(author=user)
    )


def get_accessible_post(user, post_id):
    return get_object_or_404(
        visible_posts_for(user),
        pk=post_id
    )


# --------------------------------------------------
# POSTS
# --------------------------------------------------

class PostListCreateView(generics.ListCreateAPIView):
    serializer_class = PostSerializer
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly
    ]

    def get_queryset(self):
        user = self.request.user
        queryset = visible_posts_for(user)

        author_id = self.request.query_params.get("author")

        if author_id:
            queryset = queryset.filter(
                author_id=author_id
            )

        post_type = self.request.query_params.get("type")

        if post_type in Post.PostType.values:
            queryset = queryset.filter(
                post_type=post_type
            )

        return queryset.select_related("author")

    def perform_create(self, serializer):
        ensure_active_user(self.request.user)

        serializer.save(
            author=self.request.user
        )


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PostSerializer
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly
    ]

    def get_queryset(self):
        return visible_posts_for(
            self.request.user
        ).select_related("author")

    def perform_update(self, serializer):
        ensure_active_user(self.request.user)

        if serializer.instance.author_id != self.request.user.id:
            raise PermissionDenied(
                "You can only edit your own posts."
            )

        serializer.save()

    def perform_destroy(self, instance):
        ensure_active_user(self.request.user)

        if instance.author_id != self.request.user.id:
            raise PermissionDenied(
                "You can only delete your own posts."
            )

        instance.is_active = False
        instance.save(
            update_fields=["is_active", "updated_at"]
        )


# --------------------------------------------------
# FEED
# --------------------------------------------------

class FeedView(generics.ListAPIView):
    serializer_class = PostSerializer
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def get_queryset(self):
        user = self.request.user

        followed_user_ids = Follow.objects.filter(
            follower=user,
            following__is_active=True
        ).values("following_id")

        return (
            Post.objects.filter(
                is_active=True,
                visibility=Post.Visibility.PUBLIC,
                author__is_active=True
            )
            .filter(
                Q(author=user) |
                Q(author_id__in=followed_user_ids)
            )
            .select_related("author")
        )


# --------------------------------------------------
# LIKES
# --------------------------------------------------

class LikeToggleView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def post(self, request, post_id):
        ensure_active_user(request.user)

        post = get_accessible_post(
            request.user,
            post_id
        )

        like, created = Like.objects.get_or_create(
            user=request.user,
            post=post
        )

        return Response(
            {
                "message": (
                    "Post liked successfully."
                    if created else
                    "Post already liked."
                ),
                "is_liked": True,
                "likes_count": post.likes.count(),
            },
            status=(
                status.HTTP_201_CREATED
                if created else
                status.HTTP_200_OK
            )
        )

    def delete(self, request, post_id):
        ensure_active_user(request.user)

        post = get_accessible_post(
            request.user,
            post_id
        )

        deleted_count, _ = Like.objects.filter(
            user=request.user,
            post=post
        ).delete()

        return Response(
            {
                "message": (
                    "Post unliked successfully."
                    if deleted_count else
                    "Post was not liked."
                ),
                "is_liked": False,
                "likes_count": post.likes.count(),
            },
            status=status.HTTP_200_OK
        )


# --------------------------------------------------
# COMMENTS
# --------------------------------------------------

class CommentListCreateView(generics.ListCreateAPIView):
    serializer_class = CommentSerializer
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly
    ]

    def get_queryset(self):
        post = get_accessible_post(
            self.request.user,
            self.kwargs["post_id"]
        )

        return Comment.objects.filter(
            post=post,
            is_active=True,
            parent__isnull=True,
            user__is_active=True
        ).select_related("user", "post")

    def perform_create(self, serializer):
        ensure_active_user(self.request.user)

        post = get_accessible_post(
            self.request.user,
            self.kwargs["post_id"]
        )

        serializer.save(
            user=self.request.user,
            post=post
        )


class CommentRepliesView(generics.ListAPIView):
    serializer_class = CommentSerializer
    permission_classes = [
        permissions.AllowAny
    ]

    def get_queryset(self):
        post = get_accessible_post(
            self.request.user,
            self.kwargs["post_id"]
        )

        parent = get_object_or_404(
            Comment,
            pk=self.kwargs["comment_id"],
            post=post,
            is_active=True,
            parent__isnull=True
        )

        return parent.replies.filter(
            is_active=True,
            user__is_active=True
        ).select_related("user", "post")


class CommentDeleteView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def delete(self, request, comment_id):
        ensure_active_user(request.user)

        comment = get_object_or_404(
            Comment.objects.select_related("post"),
            pk=comment_id,
            is_active=True
        )

        post = get_accessible_post(
            request.user,
            comment.post_id
        )

        if (
            comment.user_id != request.user.id
            and post.author_id != request.user.id
        ):
            raise PermissionDenied(
                "You cannot delete this comment."
            )

        with transaction.atomic():
            now = timezone.now()

            if comment.parent_id is None:
                Comment.objects.filter(
                    parent=comment,
                    is_active=True
                ).update(
                    is_active=False,
                    updated_at=now
                )

            comment.is_active = False
            comment.save(
                update_fields=["is_active", "updated_at"]
            )

        return Response(
            {"message": "Comment deleted successfully."},
            status=status.HTTP_200_OK
        )


# --------------------------------------------------
# FOLLOW / UNFOLLOW
# --------------------------------------------------

class FollowToggleView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def post(self, request, user_id):
        ensure_active_user(request.user)

        target_user = get_object_or_404(
            User,
            pk=user_id,
            is_active=True
        )

        if target_user == request.user:
            raise ValidationError(
                "You cannot follow yourself."
            )

        follow, created = Follow.objects.get_or_create(
            follower=request.user,
            following=target_user
        )

        return Response(
            {
                "message": (
                    "User followed successfully."
                    if created else
                    "Already following this user."
                ),
                "is_following": True,
            },
            status=(
                status.HTTP_201_CREATED
                if created else
                status.HTTP_200_OK
            )
        )

    def delete(self, request, user_id):
        ensure_active_user(request.user)

        target_user = get_object_or_404(
            User,
            pk=user_id
        )

        deleted_count, _ = Follow.objects.filter(
            follower=request.user,
            following=target_user
        ).delete()

        return Response(
            {
                "message": (
                    "User unfollowed successfully."
                    if deleted_count else
                    "You were not following this user."
                ),
                "is_following": False,
            },
            status=status.HTTP_200_OK
        )


# --------------------------------------------------
# FOLLOWERS / FOLLOWING
# --------------------------------------------------

class FollowersListView(generics.ListAPIView):
    serializer_class = FollowSerializer
    permission_classes = [
        permissions.AllowAny
    ]

    def get_queryset(self):
        user_id = self.kwargs["user_id"]

        get_object_or_404(
            User,
            pk=user_id,
            is_active=True
        )

        return Follow.objects.filter(
            following_id=user_id,
            following__is_active=True,
            follower__is_active=True
        ).select_related(
            "follower",
            "following"
        )


class FollowingListView(generics.ListAPIView):
    serializer_class = FollowSerializer
    permission_classes = [
        permissions.AllowAny
    ]

    def get_queryset(self):
        user_id = self.kwargs["user_id"]

        get_object_or_404(
            User,
            pk=user_id,
            is_active=True
        )

        return Follow.objects.filter(
            follower_id=user_id,
            following__is_active=True,
            follower__is_active=True
        ).select_related(
            "follower",
            "following"
        )


# --------------------------------------------------
# SAVED POSTS
# --------------------------------------------------

class SavedPostToggleView(APIView):
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def post(self, request, post_id):
        ensure_active_user(request.user)

        post = get_accessible_post(
            request.user,
            post_id
        )

        saved, created = SavedPost.objects.get_or_create(
            user=request.user,
            post=post
        )

        return Response(
            {
                "message": (
                    "Post saved successfully."
                    if created else
                    "Post already saved."
                ),
                "is_saved": True,
            },
            status=(
                status.HTTP_201_CREATED
                if created else
                status.HTTP_200_OK
            )
        )

    def delete(self, request, post_id):
        ensure_active_user(request.user)

        post = get_accessible_post(
            request.user,
            post_id
        )

        deleted_count, _ = SavedPost.objects.filter(
            user=request.user,
            post=post
        ).delete()

        return Response(
            {
                "message": (
                    "Post removed from saved posts."
                    if deleted_count else
                    "Post was not saved."
                ),
                "is_saved": False,
            },
            status=status.HTTP_200_OK
        )


class MySavedPostsView(generics.ListAPIView):
    serializer_class = SavedPostSerializer
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def get_queryset(self):
        return (
            SavedPost.objects.filter(
                user=self.request.user,
                post__is_active=True,
                post__author__is_active=True
            )
            .filter(
                Q(post__visibility=Post.Visibility.PUBLIC) |
                Q(post__author=self.request.user)
            )
            .select_related(
                "post",
                "post__author"
            )
        )


class MyPostsView(generics.ListAPIView):
    serializer_class = PostSerializer
    permission_classes = [
        permissions.IsAuthenticated
    ]

    def get_queryset(self):
        return Post.objects.filter(
            author=self.request.user,
            is_active=True
        ).select_related("author")
