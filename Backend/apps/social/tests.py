
from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from rest_framework.test import APIClient

from .models import Post, Like, Comment, Follow, SavedPost


User = get_user_model()


class SocialAPITests(TestCase):

    @classmethod
    def setUpTestData(cls):
        cls.user = User.objects.create_user(
            username="social_user",
            email="social_user@example.com",
            password="TestPassword123!"
        )

        cls.worker = User.objects.create_user(
            username="social_worker",
            email="social_worker@example.com",
            password="TestPassword123!",
            is_worker=True
        )

        cls.other_user = User.objects.create_user(
            username="social_other",
            email="social_other@example.com",
            password="TestPassword123!"
        )

    def setUp(self):
        self.client = APIClient()

    def create_post(self, author=None, visibility=Post.Visibility.PUBLIC):
        return Post.objects.create(
            author=author or self.user,
            post_type=Post.PostType.TEXT,
            content="Test social post",
            visibility=visibility
        )

    def test_public_posts_are_accessible_without_login(self):
        self.create_post()

        response = self.client.get(
            reverse("social-post-list-create")
        )

        self.assertEqual(response.status_code, 200)

    def test_authenticated_user_can_create_post(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("social-post-list-create"),
            {
                "post_type": Post.PostType.TEXT,
                "content": "My test post",
                "visibility": Post.Visibility.PUBLIC,
            },
            format="json"
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(
            Post.objects.filter(
                author=self.user,
                content="My test post"
            ).exists()
        )

    def test_inactive_user_cannot_create_post(self):
        self.user.is_active = False
        self.user.save(update_fields=["is_active"])

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("social-post-list-create"),
            {
                "post_type": Post.PostType.TEXT,
                "content": "Inactive user post",
                "visibility": Post.Visibility.PUBLIC,
            },
            format="json"
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(
            Post.objects.filter(
                content="Inactive user post"
            ).exists()
        )

    def test_user_can_like_post(self):
        post = self.create_post()
        self.client.force_authenticate(user=self.other_user)

        response = self.client.post(
            reverse(
                "social-like-toggle",
                kwargs={"post_id": post.id}
            )
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(
            Like.objects.filter(
                user=self.other_user,
                post=post
            ).exists()
        )

    def test_user_can_unlike_post(self):
        post = self.create_post()

        Like.objects.create(
            user=self.other_user,
            post=post
        )

        self.client.force_authenticate(user=self.other_user)

        response = self.client.delete(
            reverse(
                "social-like-toggle",
                kwargs={"post_id": post.id}
            )
        )

        self.assertEqual(response.status_code, 200)
        self.assertFalse(
            Like.objects.filter(
                user=self.other_user,
                post=post
            ).exists()
        )

    def test_user_can_comment_on_post(self):
        post = self.create_post()
        self.client.force_authenticate(user=self.other_user)

        response = self.client.post(
            reverse(
                "social-comments",
                kwargs={"post_id": post.id}
            ),
            {"content": "Nice post!"},
            format="json"
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(
            Comment.objects.filter(
                post=post,
                user=self.other_user,
                content="Nice post!"
            ).exists()
        )

    def test_user_can_follow_another_user(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse(
                "social-follow-toggle",
                kwargs={"user_id": self.other_user.id}
            )
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(
            Follow.objects.filter(
                follower=self.user,
                following=self.other_user
            ).exists()
        )

    def test_user_cannot_follow_themselves(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse(
                "social-follow-toggle",
                kwargs={"user_id": self.user.id}
            )
        )

        self.assertEqual(response.status_code, 400)

    def test_user_can_save_post(self):
        post = self.create_post()
        self.client.force_authenticate(user=self.other_user)

        response = self.client.post(
            reverse(
                "social-save-toggle",
                kwargs={"post_id": post.id}
            )
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(
            SavedPost.objects.filter(
                user=self.other_user,
                post=post
            ).exists()
        )

    def test_private_post_is_not_visible_to_other_users(self):
        post = self.create_post(
            author=self.user,
            visibility=Post.Visibility.PRIVATE
        )

        self.client.force_authenticate(user=self.other_user)

        response = self.client.get(
            reverse(
                "social-post-detail",
                kwargs={"pk": post.id}
            )
        )

        self.assertEqual(response.status_code, 404)
