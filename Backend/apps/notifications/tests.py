
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status

from apps.social.models import Post, Follow, Like, Comment
from apps.notifications.models import Notification

User = get_user_model()


class NotificationSignalTests(APITestCase):

    def setUp(self):
        self.alice = User.objects.create_user(
            username="alice",
            email="alice@example.com",
            password="TestPass123!"
        )
        self.bob = User.objects.create_user(
            username="bob",
            email="bob@example.com",
            password="TestPass123!"
        )
        self.charlie = User.objects.create_user(
            username="charlie",
            email="charlie@example.com",
            password="TestPass123!"
        )
        self.post = Post.objects.create(
            author=self.alice,
            post_type=Post.PostType.TEXT,
            content="My first ApanaSphere post"
        )

    def test_follow_creates_notification(self):
        Follow.objects.create(
            follower=self.bob,
            following=self.alice
        )
        notification = Notification.objects.get(
            recipient=self.alice
        )
        self.assertEqual(
            notification.notification_type,
            Notification.NotificationType.FOLLOW
        )
        self.assertEqual(notification.actor, self.bob)

    def test_like_creates_notification(self):
        Like.objects.create(user=self.bob, post=self.post)
        notification = Notification.objects.get(
            recipient=self.alice
        )
        self.assertEqual(
            notification.notification_type,
            Notification.NotificationType.LIKE
        )
        self.assertEqual(notification.post, self.post)

    def test_self_like_does_not_notify(self):
        Like.objects.create(user=self.alice, post=self.post)
        self.assertEqual(Notification.objects.count(), 0)

    def test_comment_creates_notification(self):
        comment = Comment.objects.create(
            user=self.bob,
            post=self.post,
            content="Nice post!"
        )
        notification = Notification.objects.get(
            recipient=self.alice
        )
        self.assertEqual(
            notification.notification_type,
            Notification.NotificationType.COMMENT
        )
        self.assertEqual(notification.comment, comment)

    def test_reply_notifies_parent_comment_author(self):
        parent_comment = Comment.objects.create(
            user=self.bob,
            post=self.post,
            content="First comment"
        )
        reply = Comment.objects.create(
            user=self.charlie,
            post=self.post,
            parent=parent_comment,
            content="Reply to your comment"
        )
        notification = Notification.objects.get(
            recipient=self.bob
        )
        self.assertEqual(
            notification.notification_type,
            Notification.NotificationType.REPLY
        )
        self.assertEqual(notification.comment, reply)

    def test_self_comment_does_not_notify(self):
        Comment.objects.create(
            user=self.alice,
            post=self.post,
            content="My own comment"
        )
        self.assertEqual(Notification.objects.count(), 0)


class NotificationAPITests(APITestCase):

    def setUp(self):
        self.alice = User.objects.create_user(
            username="alice",
            email="alice@example.com",
            password="TestPass123!"
        )
        self.bob = User.objects.create_user(
            username="bob",
            email="bob@example.com",
            password="TestPass123!"
        )
        self.notification = Notification.objects.create(
            recipient=self.alice,
            actor=self.bob,
            notification_type=Notification.NotificationType.FOLLOW,
            message="bob started following you."
        )

    def test_unauthenticated_user_cannot_access_notifications(self):
        response = self.client.get("/api/notifications/")
        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_user_sees_only_own_notifications(self):
        Notification.objects.create(
            recipient=self.bob,
            actor=self.alice,
            notification_type=Notification.NotificationType.LIKE,
            message="alice liked your post."
        )
        self.client.force_authenticate(user=self.alice)
        response = self.client.get("/api/notifications/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["id"],
            self.notification.id
        )

    def test_unread_count(self):
        self.client.force_authenticate(user=self.alice)
        response = self.client.get(
            "/api/notifications/unread-count/"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["unread_count"], 1)

    def test_mark_notification_as_read(self):
        self.client.force_authenticate(user=self.alice)
        response = self.client.post(
            f"/api/notifications/{self.notification.id}/read/"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.notification.refresh_from_db()
        self.assertTrue(self.notification.is_read)

    def test_mark_all_notifications_as_read(self):
        Notification.objects.create(
            recipient=self.alice,
            actor=self.bob,
            notification_type=Notification.NotificationType.LIKE,
            message="bob liked your post."
        )
        self.client.force_authenticate(user=self.alice)
        response = self.client.post(
            "/api/notifications/mark-all-read/"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["updated_count"], 2)
        self.assertEqual(
            Notification.objects.filter(
                recipient=self.alice,
                is_read=False
            ).count(),
            0
        )

    def test_user_cannot_mark_another_users_notification(self):
        self.client.force_authenticate(user=self.bob)
        response = self.client.post(
            f"/api/notifications/{self.notification.id}/read/"
        )
        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_delete_own_notification(self):
        self.client.force_authenticate(user=self.alice)
        response = self.client.delete(
            f"/api/notifications/{self.notification.id}/"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(
            Notification.objects.filter(
                pk=self.notification.id
            ).exists()
        )
