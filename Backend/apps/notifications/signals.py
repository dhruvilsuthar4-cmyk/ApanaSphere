
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model

from apps.social.models import Follow, Like, Comment
from .models import Notification

User = get_user_model()


@receiver(post_save, sender=Follow)
def create_follow_notification(sender, instance, created, **kwargs):
    if not created:
        return

    if instance.follower_id == instance.following_id:
        return

    if not instance.follower.is_active:
        return

    Notification.objects.create(
        recipient=instance.following,
        actor=instance.follower,
        notification_type=Notification.NotificationType.FOLLOW,
        message=f"{instance.follower.username} started following you."
    )


@receiver(post_save, sender=Like)
def create_like_notification(sender, instance, created, **kwargs):
    if not created:
        return

    if instance.user_id == instance.post.author_id:
        return

    if not instance.user.is_active:
        return

    Notification.objects.create(
        recipient=instance.post.author,
        actor=instance.user,
        notification_type=Notification.NotificationType.LIKE,
        message=f"{instance.user.username} liked your post.",
        post=instance.post
    )


@receiver(post_save, sender=Comment)
def create_comment_notification(sender, instance, created, **kwargs):
    if not created:
        return

    if not instance.user.is_active:
        return

    if instance.parent_id:
        recipient = instance.parent.user
        notification_type = Notification.NotificationType.REPLY
        message = f"{instance.user.username} replied to your comment."
    else:
        recipient = instance.post.author
        notification_type = Notification.NotificationType.COMMENT
        message = f"{instance.user.username} commented on your post."

    if recipient.id == instance.user_id:
        return

    Notification.objects.create(
        recipient=recipient,
        actor=instance.user,
        notification_type=notification_type,
        message=message,
        post=instance.post,
        comment=instance
    )
