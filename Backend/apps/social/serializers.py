
from rest_framework import serializers
from django.contrib.auth import get_user_model
from PIL import Image, UnidentifiedImageError
from io import BytesIO

from .models import Post, Like, Comment, Follow, SavedPost

User = get_user_model()

MAX_IMAGE_SIZE = 5 * 1024 * 1024
ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}


class SocialUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username"]
        read_only_fields = fields


class PostSerializer(serializers.ModelSerializer):
    author = SocialUserSerializer(read_only=True)
    likes_count = serializers.SerializerMethodField()
    comments_count = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            "id", "author", "post_type", "content", "image",
            "visibility", "likes_count", "comments_count",
            "is_liked", "is_saved", "created_at", "updated_at",
        ]
        read_only_fields = [
            "id", "author", "likes_count", "comments_count",
            "is_liked", "is_saved", "created_at", "updated_at",
        ]

    def validate_content(self, value):
        return value.strip()

    def validate_image(self, image):
        if not image:
            return image

        if image.size > MAX_IMAGE_SIZE:
            raise serializers.ValidationError(
                "Image size cannot exceed 5 MB."
            )

        try:
            image.seek(0)
            image_data = image.read()
            verified_image = Image.open(BytesIO(image_data))
            verified_image.verify()

            if verified_image.format not in ALLOWED_IMAGE_FORMATS:
                raise serializers.ValidationError(
                    "Only JPG, JPEG, PNG and WEBP images are allowed."
                )

            image.seek(0)
        except (UnidentifiedImageError, OSError, ValueError):
            raise serializers.ValidationError(
                "Invalid or corrupted image file."
            )
        finally:
            image.seek(0)

        return image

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

        if post_type == Post.PostType.TEXT and not content:
            raise serializers.ValidationError({
                "content": "Text post cannot be empty."
            })

        if post_type == Post.PostType.IMAGE and not image:
            raise serializers.ValidationError({
                "image": "Image is required for an image post."
            })

        if post_type == Post.PostType.WORK and not content:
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


class LikeSerializer(serializers.ModelSerializer):
    user = SocialUserSerializer(read_only=True)

    class Meta:
        model = Like
        fields = ["id", "user", "post", "created_at"]
        read_only_fields = ["id", "user", "created_at"]


class CommentSerializer(serializers.ModelSerializer):
    user = SocialUserSerializer(read_only=True)
    post = serializers.PrimaryKeyRelatedField(read_only=True)
    replies_count = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = [
            "id", "user", "post", "parent", "content",
            "replies_count", "created_at", "updated_at",
        ]
        read_only_fields = [
            "id", "user", "post", "replies_count",
            "created_at", "updated_at",
        ]

    def validate_content(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Comment cannot be empty."
            )

        return value

    def validate(self, attrs):
        parent = attrs.get("parent")

        if parent:
            if parent.parent_id is not None:
                raise serializers.ValidationError({
                    "parent": "Replies to replies are not allowed."
                })

            view = self.context.get("view")
            post_id = view.kwargs.get("post_id") if view else None

            if post_id is None and self.instance:
                post_id = self.instance.post_id

            if post_id is None or parent.post_id != int(post_id):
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


class FollowSerializer(serializers.ModelSerializer):
    follower = SocialUserSerializer(read_only=True)
    following = SocialUserSerializer(read_only=True)

    following_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(is_active=True),
        source="following",
        write_only=True
    )

    class Meta:
        model = Follow
        fields = [
            "id", "follower", "following",
            "following_id", "created_at",
        ]
        read_only_fields = [
            "id", "follower", "following", "created_at",
        ]

    def validate_following_id(self, value):
        request = self.context.get("request")

        if request and request.user == value:
            raise serializers.ValidationError(
                "You cannot follow yourself."
            )

        return value


class SavedPostSerializer(serializers.ModelSerializer):
    post = PostSerializer(read_only=True)

    post_id = serializers.PrimaryKeyRelatedField(
        queryset=Post.objects.filter(is_active=True),
        source="post",
        write_only=True
    )

    class Meta:
        model = SavedPost
        fields = ["id", "post", "post_id", "created_at"]
        read_only_fields = ["id", "post", "created_at"]

    def validate_post_id(self, value):
        request = self.context.get("request")

        if (
            value.visibility == Post.Visibility.PRIVATE
            and request
            and value.author_id != request.user.id
        ):
            raise serializers.ValidationError(
                "You cannot save another user's private post."
            )

        return value
