from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models


class ServiceCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=100, blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Service Categories"
        ordering = ["name"]

    def __str__(self):
        return self.name


class ServiceListing(models.Model):

    class PricingType(models.TextChoices):
        FIXED = "fixed", "Fixed Price"
        HOURLY = "hourly", "Hourly"
        STARTING_FROM = "starting_from", "Starting From"

    class ApprovalStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    provider = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="service_listings"
    )

    category = models.ForeignKey(
        ServiceCategory,
        on_delete=models.PROTECT,
        related_name="services"
    )

    title = models.CharField(max_length=150)
    description = models.TextField()

    pricing_type = models.CharField(
        max_length=20,
        choices=PricingType.choices,
        default=PricingType.FIXED
    )

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))]
    )

    image = models.ImageField(
        upload_to="work/services/",
        blank=True,
        null=True
    )

    state = models.CharField(max_length=100)
    district = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)

    is_available = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)

    approval_status = models.CharField(
        max_length=20,
        choices=ApprovalStatus.choices,
        default=ApprovalStatus.PENDING
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["category", "approval_status"]),
            models.Index(fields=["state", "district", "city"]),
            models.Index(fields=["provider", "is_active"]),
        ]

    def __str__(self):
        return f"{self.title} - {self.provider.username}"


class ServiceBooking(models.Model):

    class BookingStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"
        CANCELLED = "cancelled", "Cancelled"
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"

    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="service_bookings"
    )

    service = models.ForeignKey(
        ServiceListing,
        on_delete=models.PROTECT,
        related_name="bookings"
    )

    service_title = models.CharField(max_length=150)
    agreed_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))]
    )

    scheduled_at = models.DateTimeField()

    address = models.TextField()
    state = models.CharField(max_length=100)
    district = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)

    customer_notes = models.TextField(blank=True)
    worker_notes = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=BookingStatus.choices,
        default=BookingStatus.PENDING
    )

    cancellation_reason = models.TextField(blank=True)

    # Secure service completion OTP
    completion_otp_hash = models.CharField(
        max_length=256,
        blank=True,
        default=""
    )
    completion_otp_expires_at = models.DateTimeField(
        null=True,
        blank=True
    )
    completion_otp_attempts = models.PositiveSmallIntegerField(
        default=0
    )
    completion_otp_verified_at = models.DateTimeField(
        null=True,
        blank=True
    )

    # Work completion proof
    completion_proof = models.ImageField(
        upload_to="work/completion/",
        null=True,
        blank=True
    )
    completion_notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["customer", "status"]),
            models.Index(fields=["service", "status"]),
            models.Index(fields=["scheduled_at"]),
        ]

    def __str__(self):
        return (
            f"Booking #{self.id} - "
            f"{self.service_title} ({self.status})"
        )
