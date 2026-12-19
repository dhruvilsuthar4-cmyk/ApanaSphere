
import re

from django.core import mail
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from .models import User, WorkerApplication


BASE_URL = "/api/accounts/"
TEST_PASSWORD = "SecurePass!2026X"


def create_user(username="testuser", email="test@example.com", **kwargs):
    return User.objects.create_user(
        username=username,
        email=email,
        password=TEST_PASSWORD,
        **kwargs,
    )


class AccountsAuthenticationTests(APITestCase):

    def setUp(self):
        self.user = create_user()

    def test_user_registration_success(self):
        response = self.client.post(
            BASE_URL + "register/",
            {
                "username": "newuser",
                "email": "newuser@example.com",
                "password": TEST_PASSWORD,
                "password2": TEST_PASSWORD,
                "display_name": "New User",
                "phone_number": "9876543210",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(username="newuser").exists())

    def test_registration_rejects_duplicate_email(self):
        response = self.client.post(
            BASE_URL + "register/",
            {
                "username": "anotheruser",
                "email": self.user.email,
                "password": TEST_PASSWORD,
                "password2": TEST_PASSWORD,
            },
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_registration_rejects_password_mismatch(self):
        response = self.client.post(
            BASE_URL + "register/",
            {
                "username": "anotheruser",
                "email": "another@example.com",
                "password": TEST_PASSWORD,
                "password2": "DifferentPass!2026",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_success(self):
        response = self.client.post(
            BASE_URL + "login/",
            {
                "username": self.user.username,
                "password": TEST_PASSWORD,
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_rejects_wrong_password(self):
        response = self.client.post(
            BASE_URL + "login/",
            {
                "username": self.user.username,
                "password": "WrongPassword123!",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_token_refresh_success(self):
        login = self.client.post(
            BASE_URL + "login/",
            {
                "username": self.user.username,
                "password": TEST_PASSWORD,
            },
        )

        response = self.client.post(
            BASE_URL + "token/refresh/",
            {"refresh": login.data["refresh"]},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)

    def test_logout_requires_authentication(self):
        response = self.client.post(
            BASE_URL + "logout/",
            {"refresh": "invalid-token"},
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_blacklists_refresh_token(self):
        login = self.client.post(
            BASE_URL + "login/",
            {
                "username": self.user.username,
                "password": TEST_PASSWORD,
            },
        )

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {login.data['access']}"
        )

        response = self.client.post(
            BASE_URL + "logout/",
            {"refresh": login.data["refresh"]},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        refresh_response = self.client.post(
            BASE_URL + "token/refresh/",
            {"refresh": login.data["refresh"]},
        )

        self.assertEqual(
            refresh_response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )


class AccountsProfileTests(APITestCase):

    def setUp(self):
        self.user = create_user()

    def test_profile_requires_authentication(self):
        response = self.client.get(BASE_URL + "profile/")

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_user_can_view_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(BASE_URL + "profile/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["username"], self.user.username)

    def test_user_can_update_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            BASE_URL + "profile/",
            {
                "display_name": "Updated Name",
                "bio": "ApanaSphere user",
                "city": "Gandhinagar",
                "state": "Gujarat",
                "pincode": "382010",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.assertEqual(self.user.display_name, "Updated Name")
        self.assertEqual(self.user.city, "Gandhinagar")

    def test_user_cannot_change_read_only_username(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            BASE_URL + "profile/",
            {"username": "changedusername"},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.assertEqual(self.user.username, "testuser")


class ChangePasswordTests(APITestCase):

    def setUp(self):
        self.user = create_user()
        self.client.force_authenticate(user=self.user)

    def test_change_password_success(self):
        response = self.client.post(
            BASE_URL + "change-password/",
            {
                "old_password": TEST_PASSWORD,
                "new_password": "AnotherSecure!2026X",
                "confirm_password": "AnotherSecure!2026X",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("AnotherSecure!2026X"))

    def test_change_password_rejects_wrong_old_password(self):
        response = self.client.post(
            BASE_URL + "change-password/",
            {
                "old_password": "WrongPassword!2026",
                "new_password": "AnotherSecure!2026X",
                "confirm_password": "AnotherSecure!2026X",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_change_password_rejects_mismatch(self):
        response = self.client.post(
            BASE_URL + "change-password/",
            {
                "old_password": TEST_PASSWORD,
                "new_password": "AnotherSecure!2026X",
                "confirm_password": "DifferentSecure!2026",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    DEFAULT_FROM_EMAIL="test@apanasphere.local",
)
class PasswordResetTests(APITestCase):

    def setUp(self):
        self.user = create_user()

    def request_otp(self):
        response = self.client.post(
            BASE_URL + "forgot-password/",
            {"email": self.user.email},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 1)

        otp_match = re.search(r"\b\d{6}\b", mail.outbox[0].body)
        self.assertIsNotNone(otp_match)

        return otp_match.group()

    def test_forgot_password_sends_otp(self):
        response = self.client.post(
            BASE_URL + "forgot-password/",
            {"email": self.user.email},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, [self.user.email])

    def test_forgot_password_unknown_email_generic_response(self):
        response = self.client.post(
            BASE_URL + "forgot-password/",
            {"email": "unknown@example.com"},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 0)

    def test_verify_otp_success(self):
        otp = self.request_otp()

        response = self.client.post(
            BASE_URL + "verify-otp/",
            {
                "email": self.user.email,
                "otp": otp,
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("reset_token", response.data)

    def test_verify_otp_rejects_invalid_otp(self):
        self.request_otp()

        response = self.client.post(
            BASE_URL + "verify-otp/",
            {
                "email": self.user.email,
                "otp": "000000",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_reset_password_success(self):
        otp = self.request_otp()

        verify_response = self.client.post(
            BASE_URL + "verify-otp/",
            {
                "email": self.user.email,
                "otp": otp,
            },
        )

        reset_token = verify_response.data["reset_token"]

        response = self.client.post(
            BASE_URL + "reset-password/",
            {
                "reset_token": reset_token,
                "new_password": "ResetSecure!2026X",
                "confirm_password": "ResetSecure!2026X",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("ResetSecure!2026X"))

    def test_reset_password_rejects_mismatch(self):
        otp = self.request_otp()

        verify_response = self.client.post(
            BASE_URL + "verify-otp/",
            {
                "email": self.user.email,
                "otp": otp,
            },
        )

        response = self.client.post(
            BASE_URL + "reset-password/",
            {
                "reset_token": verify_response.data["reset_token"],
                "new_password": "ResetSecure!2026X",
                "confirm_password": "DifferentSecure!2026",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class WorkerApplicationTests(APITestCase):

    def setUp(self):
        self.user = create_user()
        self.admin = create_user(
            username="adminuser",
            email="admin@example.com",
            is_staff=True,
        )

        self.application_data = {
            "skills": "Plumbing, Electrical work",
            "experience_years": 3,
            "experience_details": "Three years of practical experience.",
            "application_note": "I want to join ApanaSphere.",
        }

    def test_worker_application_requires_authentication(self):
        response = self.client.post(
            BASE_URL + "worker/apply/",
            self.application_data,
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_can_apply_as_worker(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            BASE_URL + "worker/apply/",
            self.application_data,
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            WorkerApplication.objects.filter(applicant=self.user).count(),
            1,
        )

    def test_user_cannot_submit_duplicate_pending_application(self):
        self.client.force_authenticate(user=self.user)

        first_response = self.client.post(
            BASE_URL + "worker/apply/",
            self.application_data,
        )

        second_response = self.client.post(
            BASE_URL + "worker/apply/",
            self.application_data,
        )

        self.assertEqual(first_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(second_response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_user_can_view_own_applications(self):
        WorkerApplication.objects.create(
            applicant=self.user,
            **self.application_data,
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.get(
            BASE_URL + "worker/my-applications/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_admin_can_approve_application(self):
        application = WorkerApplication.objects.create(
            applicant=self.user,
            **self.application_data,
        )

        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            BASE_URL
            + f"worker/admin/applications/{application.id}/approve/",
            {"admin_note": "Approved."},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        application.refresh_from_db()

        self.assertTrue(self.user.is_worker)
        self.assertEqual(
            application.status,
            WorkerApplication.ApplicationStatus.APPROVED,
        )

    def test_admin_rejection_requires_reason(self):
        application = WorkerApplication.objects.create(
            applicant=self.user,
            **self.application_data,
        )

        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            BASE_URL
            + f"worker/admin/applications/{application.id}/reject/",
            {"admin_note": ""},
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_non_admin_cannot_access_admin_applications(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(
            BASE_URL + "worker/admin/applications/"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
