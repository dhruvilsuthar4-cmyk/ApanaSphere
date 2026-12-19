
import re
from datetime import timedelta
from decimal import Decimal
from io import BytesIO

from PIL import Image

from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.work.models import (
    ServiceCategory,
    ServiceListing,
    ServiceBooking,
)


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend"
)
class WorkAPITests(TestCase):

    def setUp(self):
        self.client = APIClient()

        self.customer = User.objects.create_user(
            username="test_customer",
            email="customer@example.com",
            password="TestPassword123!",
        )

        self.worker = User.objects.create_user(
            username="test_worker",
            email="worker@example.com",
            password="TestPassword123!",
            is_worker=True,
        )

        self.admin = User.objects.create_superuser(
            username="test_admin",
            email="admin@example.com",
            password="TestPassword123!",
        )

        self.category = ServiceCategory.objects.create(
            name="Home Cleaning",
            slug="home-cleaning",
            description="Home cleaning services",
            is_active=True,
        )

        self.service = ServiceListing.objects.create(
            provider=self.worker,
            category=self.category,
            title="Home Cleaning Service",
            description="Professional home cleaning",
            pricing_type="fixed",
            price=Decimal("500.00"),
            state="Gujarat",
            district="Gandhinagar",
            city="Gandhinagar",
            pincode="382010",
            is_available=True,
            is_active=True,
            approval_status="approved",
        )

    def create_booking(self):
        return ServiceBooking.objects.create(
            customer=self.customer,
            service=self.service,
            service_title=self.service.title,
            agreed_price=self.service.price,
            scheduled_at=timezone.now() + timedelta(days=2),
            address="Test Address",
            state="Gujarat",
            district="Gandhinagar",
            city="Gandhinagar",
            pincode="382010",
            status=ServiceBooking.BookingStatus.PENDING,
        )

    def authenticate(self, user):
        self.client.force_authenticate(user=user)

    def create_valid_png(self):
        """Create a valid 1x1 PNG image for upload tests."""
        buffer = BytesIO()

        Image.new(
            "RGB",
            (1, 1),
            color=(255, 255, 255),
        ).save(buffer, format="PNG")

        return buffer.getvalue()

    def test_public_service_categories(self):
        response = self.client.get("/api/work/categories/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)

    def test_worker_can_create_service_listing(self):
        self.authenticate(self.worker)

        response = self.client.post(
            "/api/work/services/",
            {
                "category": self.category.id,
                "title": "New Cleaning Service",
                "description": "Cleaning service description",
                "pricing_type": "fixed",
                "price": "750.00",
                "state": "Gujarat",
                "district": "Gandhinagar",
                "city": "Gandhinagar",
                "pincode": "382010",
            },
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        listing = ServiceListing.objects.get(
            title="New Cleaning Service"
        )

        self.assertEqual(listing.provider, self.worker)
        self.assertEqual(listing.approval_status, "pending")

    def test_customer_cannot_create_service_listing(self):
        self.authenticate(self.customer)

        response = self.client.post(
            "/api/work/services/",
            {
                "category": self.category.id,
                "title": "Unauthorized Service",
                "description": "Test description",
                "price": "500.00",
                "state": "Gujarat",
                "district": "Gandhinagar",
                "city": "Gandhinagar",
                "pincode": "382010",
            },
            format="multipart",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_customer_can_create_booking(self):
        self.authenticate(self.customer)

        response = self.client.post(
            "/api/work/bookings/",
            {
                "service": self.service.id,
                "scheduled_at": (
                    timezone.now() + timedelta(days=2)
                ).isoformat(),
                "address": "Customer Home",
                "state": "Gujarat",
                "district": "Gandhinagar",
                "city": "Gandhinagar",
                "pincode": "382010",
                "customer_notes": "Please arrive on time",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        booking = ServiceBooking.objects.get(
            customer=self.customer,
        )

        self.assertEqual(booking.service, self.service)
        self.assertEqual(booking.agreed_price, Decimal("500.00"))
        self.assertEqual(booking.status, "pending")

    def test_worker_can_accept_booking(self):
        booking = self.create_booking()
        self.authenticate(self.worker)

        response = self.client.patch(
            f"/api/work/bookings/{booking.id}/",
            {"status": "accepted"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        booking.refresh_from_db()
        self.assertEqual(booking.status, "accepted")

    def test_customer_cannot_accept_booking(self):
        booking = self.create_booking()
        self.authenticate(self.customer)

        response = self.client.patch(
            f"/api/work/bookings/{booking.id}/",
            {"status": "accepted"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_customer_can_cancel_pending_booking(self):
        booking = self.create_booking()
        self.authenticate(self.customer)

        response = self.client.patch(
            f"/api/work/bookings/{booking.id}/",
            {
                "status": "cancelled",
                "cancellation_reason": "Personal reason",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        booking.refresh_from_db()
        self.assertEqual(booking.status, "cancelled")

    def test_completion_otp_and_proof_workflow(self):
        booking = self.create_booking()
        booking.status = ServiceBooking.BookingStatus.ACCEPTED
        booking.save()

        self.authenticate(self.worker)

        # Start service and send OTP to customer.
        start_response = self.client.patch(
            f"/api/work/bookings/{booking.id}/",
            {"status": "in_progress"},
            format="json",
        )

        self.assertEqual(
            start_response.status_code,
            status.HTTP_200_OK,
        )

        booking.refresh_from_db()

        self.assertEqual(booking.status, "in_progress")
        self.assertTrue(booking.completion_otp_hash)
        self.assertEqual(len(mail.outbox), 1)

        # Extract OTP from the test email.
        email_body = mail.outbox[0].body
        match = re.search(r"\b(\d{6})\b", email_body)

        self.assertIsNotNone(match)
        otp = match.group(1)

        # Verify OTP.
        otp_response = self.client.post(
            f"/api/work/bookings/{booking.id}/verify-completion-otp/",
            {"otp": otp},
            format="json",
        )

        self.assertEqual(
            otp_response.status_code,
            status.HTTP_200_OK,
        )

        booking.refresh_from_db()
        self.assertIsNotNone(booking.completion_otp_verified_at)

        # Upload valid PNG completion proof.
        proof = SimpleUploadedFile(
            "completion.png",
            self.create_valid_png(),
            content_type="image/png",
        )

        complete_response = self.client.post(
            f"/api/work/bookings/{booking.id}/complete/",
            {
                "completion_proof": proof,
                "completion_notes": "Work completed successfully",
            },
            format="multipart",
        )

        self.assertEqual(
            complete_response.status_code,
            status.HTTP_200_OK,
        )

        booking.refresh_from_db()

        self.assertEqual(booking.status, "completed")
        self.assertTrue(booking.completion_proof)
        self.assertEqual(
            booking.completion_notes,
            "Work completed successfully",
        )

    def test_worker_cannot_complete_without_verified_otp(self):
        booking = self.create_booking()

        booking.status = ServiceBooking.BookingStatus.IN_PROGRESS
        booking.save()

        self.authenticate(self.worker)

        proof = SimpleUploadedFile(
            "completion.png",
            self.create_valid_png(),
            content_type="image/png",
        )

        response = self.client.post(
            f"/api/work/bookings/{booking.id}/complete/",
            {
                "completion_proof": proof,
                "completion_notes": "Attempt without OTP",
            },
            format="multipart",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

        booking.refresh_from_db()
        self.assertEqual(booking.status, "in_progress")

    def test_invalid_completion_otp_is_rejected(self):
        from django.contrib.auth.hashers import make_password

        booking = self.create_booking()
        booking.status = ServiceBooking.BookingStatus.IN_PROGRESS
        booking.completion_otp_hash = make_password("123456")
        booking.completion_otp_expires_at = (
            timezone.now() + timedelta(minutes=10)
        )
        booking.save()

        self.authenticate(self.worker)

        response = self.client.post(
            f"/api/work/bookings/{booking.id}/verify-completion-otp/",
            {"otp": "000000"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        booking.refresh_from_db()
        self.assertEqual(booking.completion_otp_attempts, 1)

    def test_admin_cannot_change_booking_status_directly(self):
        booking = self.create_booking()
        self.authenticate(self.admin)

        response = self.client.patch(
            f"/api/work/bookings/{booking.id}/",
            {"status": "accepted"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )
