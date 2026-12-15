
from rest_framework import serializers
from django.contrib.auth import get_user_model

from .models import Post, Like, Comment, Follow, SavedPost

User = get_user_model()


# --------------------------------------------------
# USER BASIC SERIALIZER
# --------------------------------------------------

class SocialUserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "id",
            "username",
        ]
        read_only_fields = fields


# --------------------------------------------------
# POST SERIALIZER
# --------------------------------------------------

class PostSerializer(serializers.ModelSerializer):

    author = SocialUserSerializer(read_only=True)

    likes_count = serializers.SerializerMethodField()
    comments_count = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            "id",
            "author",
            "post_type",
            "content",
            "image",
            "visibility",
            "likes_count",
            "comments_count",
            "is_liked",
            "is_saved",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "author",
            "likes_count",
            "comments_count",
            "is_liked",
            "is_saved",
            "created_at",
            "updated_at",
        ]

    def validate_content(self, value):
        return value.strip()

    def validate(self, attrs):
        post_type = attrs.get(
            "post_type",
            getattr(self.instance, "post_type", Post.PostType.TEXT)
        )

        content = attrs.get(
            "content",
            getattr(self.instance, "content", "")
        )

        image = attrs.get(
            "image",
            getattr(self.instance, "image", None)
        )

        content = content.strip() if content else ""

        if post_type == Post.PostType.TEXT:
            if not content:
                raise serializers.ValidationError({
                    "content": "Text post cannot be empty."
                })

        elif post_type == Post.PostType.IMAGE:
            if not image:
                raise serializers.ValidationError({
                    "image": "Image is required for an image post."
                })

        elif post_type == Post.PostType.WORK:
            if not content:
                raise serializers.ValidationError({
                    "content": "Work post must contain a description."
                })

        if post_type != Post.PostType.IMAGE and image:
            raise serializers.ValidationError({
                "image": "Image is only allowed for image posts."
            })

        return attrs

    def get_likes_count(self, obj):
        return obj.likes.count()

    def get_comments_count(self, obj):
        return obj.comments.filter(is_active=True).count()

    def get_is_liked(self, obj):
        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            return False

        return obj.likes.filter(user=request.user).exists()

    def get_is_saved(self, obj):
        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            return False

        return obj.saved_by.filter(user=request.user).exists()


# --------------------------------------------------
# LIKE SERIALIZER
# --------------------------------------------------

class LikeSerializer(serializers.ModelSerializer):

    user = SocialUserSerializer(read_only=True)

    class Meta:
        model = Like
        fields = [
            "id",
            "user",
            "post",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "user",
            "created_at",
        ]


# --------------------------------------------------
# COMMENT SERIALIZER
# --------------------------------------------------

class CommentSerializer(serializers.ModelSerializer):

    user = SocialUserSerializer(read_only=True)

    replies_count = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = [
            "id",
            "user",
            "post",
            "parent",
            "content",
            "replies_count",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "user",
            "replies_count",
            "created_at",
            "updated_at",
        ]

    def validate_content(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Comment cannot be empty."
            )

        return value

    def validate(self, attrs):
        post = attrs.get(
            "post",
            getattr(self.instance, "post", None)
        )

        parent = attrs.get(
            "parent",
            getattr(self.instance, "parent", None)
        )

        if parent:
            if parent.parent_id is not None:
                raise serializers.ValidationError({
                    "parent": "Replies to replies are not allowed."
                })

            if parent.post_id != post.id:
                raise serializers.ValidationError({
                    "parent": "Parent comment must belong to the same post."
                })

            if not parent.is_active:
                raise serializers.ValidationError({
                    "parent": "Cannot reply to an inactive comment."
                })

        return attrs

    def get_replies_count(self, obj):
        return obj.replies.filter(is_active=True).count()


# --------------------------------------------------
# FOLLOW SERIALIZER
# --------------------------------------------------

class FollowSerializer(serializers.ModelSerializer):

    follower = SocialUserSerializer(read_only=True)
    following = SocialUserSerializer(read_only=True)

    following_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source="following",
        write_only=True
    )

    class Meta:
        model = Follow
        fields = [
            "id",
            "follower",
            "following",
            "following_id",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "follower",
            "following",
            "created_at",
        ]

    def validate_following_id(self, value):
        request = self.context.get("request")

        if request and request.user == value:
            raise serializers.ValidationError(
                "You cannot follow yourself."
            )

        return value


# --------------------------------------------------
# SAVED POST SERIALIZER
# --------------------------------------------------

class SavedPostSerializer(serializers.ModelSerializer):

    post = PostSerializer(read_only=True)

    post_id = serializers.PrimaryKeyRelatedField(
        queryset=Post.objects.filter(is_active=True),
        source="post",
        write_only=True
    )

    class Meta:
        model = SavedPost
        fields = [
            "id",
            "post",
            "post_id",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "post",
            "created_at",
        ]
