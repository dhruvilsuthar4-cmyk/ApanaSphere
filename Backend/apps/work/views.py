
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.hashers import make_password, check_password
from django.core.mail import send_mail
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from rest_framework import generics, permissions, status, serializers
from rest_framework.exceptions import PermissionDenied, ValidationError, NotFound
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    ServiceCategory,
    ServiceListing,
    ServiceBooking,
)

from .serializers import (
    ServiceCategorySerializer,
    ServiceListingSerializer,
    ServiceBookingSerializer,
)


# -------------------------------------------------
# SERVICE CATEGORY APIs
# -------------------------------------------------

class ServiceCategoryListView(generics.ListAPIView):
    queryset = ServiceCategory.objects.filter(
        is_active=True
    ).order_by("name")

    serializer_class = ServiceCategorySerializer
    permission_classes = [permissions.AllowAny]


# -------------------------------------------------
# SERVICE LISTING PERMISSIONS
# -------------------------------------------------

class ServiceListingPermission(permissions.BasePermission):

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True

        return (
            request.user.is_authenticated
            and (
                request.user.is_staff
                or obj.provider_id == request.user.id
            )
        )


# -------------------------------------------------
# SERVICE LIST APIs
# -------------------------------------------------

class ServiceListingListCreateView(generics.ListCreateAPIView):
    serializer_class = ServiceListingSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        user = self.request.user

        public_services = Q(
            is_active=True,
            approval_status=ServiceListing.ApprovalStatus.APPROVED,
            category__is_active=True,
        )

        queryset = ServiceListing.objects.select_related(
            "provider", "category"
        )

        if user.is_authenticated:
            if user.is_staff:
                return queryset.all()

            return queryset.filter(
                public_services | Q(provider=user)
            ).distinct()

        return queryset.filter(public_services)

    def perform_create(self, serializer):
        user = self.request.user

        if not user.is_active:
            raise PermissionDenied(
                "Suspended users cannot create service listings."
            )

        if not user.is_worker:
            raise PermissionDenied(
                "Only registered workers can create service listings."
            )

        serializer.save(
            provider=user,
            approval_status=ServiceListing.ApprovalStatus.PENDING,
        )


# -------------------------------------------------
# SERVICE DETAIL / UPDATE / DELETE APIs
# -------------------------------------------------

class ServiceListingDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    serializer_class = ServiceListingSerializer

    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly,
        ServiceListingPermission,
    ]

    def get_queryset(self):
        user = self.request.user

        public_services = Q(
            is_active=True,
            approval_status=ServiceListing.ApprovalStatus.APPROVED,
            category__is_active=True,
        )

        queryset = ServiceListing.objects.select_related(
            "provider", "category"
        )

        if user.is_authenticated:
            if user.is_staff:
                return queryset.all()

            return queryset.filter(
                public_services | Q(provider=user)
            ).distinct()

        return queryset.filter(public_services)

    def perform_update(self, serializer):
        if not (
            self.request.user.is_staff
            or serializer.instance.provider_id == self.request.user.id
        ):
            raise PermissionDenied(
                "You cannot update this service listing."
            )

        serializer.save()

    def perform_destroy(self, instance):
        """
        Soft delete:
        Do not permanently remove a service listing.
        Mark it inactive and unavailable instead.
        """

        instance.is_active = False
        instance.is_available = False

        instance.save(
            update_fields=[
                "is_active",
                "is_available",
                "updated_at",
            ]
        )


# -------------------------------------------------
# SERVICE BOOKING APIs
# -------------------------------------------------

class ServiceBookingListCreateView(generics.ListCreateAPIView):
    serializer_class = ServiceBookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        queryset = ServiceBooking.objects.select_related(
            "customer",
            "service",
            "service__provider",
        )

        if user.is_staff:
            return queryset

        return queryset.filter(
            Q(customer=user) | Q(service__provider=user)
        ).distinct()

    def perform_create(self, serializer):
        user = self.request.user

        if not user.is_active:
            raise PermissionDenied(
                "Suspended users cannot create bookings."
            )

        serializer.save()


# -------------------------------------------------
# SERVICE BOOKING DETAIL / STATUS UPDATE
# -------------------------------------------------

class ServiceBookingDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = ServiceBookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        queryset = ServiceBooking.objects.select_related(
            "customer",
            "service",
            "service__provider",
        )

        if user.is_staff:
            return queryset

        return queryset.filter(
            Q(customer=user) | Q(service__provider=user)
        ).distinct()

    def update(self, request, *args, **kwargs):
        booking = self.get_object()
        user = request.user

        new_status = request.data.get("status")

        if not new_status:
            raise ValidationError({
                "status": "A booking status is required."
            })

        if new_status not in ServiceBooking.BookingStatus.values:
            raise ValidationError({
                "status": "Invalid booking status."
            })

        if user.is_staff:
            raise PermissionDenied(
                "Admin cannot change booking status through this endpoint."
            )

        is_customer = booking.customer_id == user.id
        is_worker = booking.service.provider_id == user.id

        # Customer cancellation
        if is_customer:
            if new_status != ServiceBooking.BookingStatus.CANCELLED:
                raise PermissionDenied(
                    "Customers can only cancel their own bookings."
                )

            if booking.status not in [
                ServiceBooking.BookingStatus.PENDING,
                ServiceBooking.BookingStatus.ACCEPTED,
            ]:
                raise ValidationError({
                    "status": "This booking cannot be cancelled now."
                })

            booking.status = ServiceBooking.BookingStatus.CANCELLED

            booking.cancellation_reason = request.data.get(
                "cancellation_reason", ""
            )

            booking.save(update_fields=[
                "status",
                "cancellation_reason",
                "updated_at",
            ])

        # Worker booking management
        elif is_worker:
            if not user.is_worker:
                raise PermissionDenied(
                    "Only registered workers can manage bookings."
                )

            allowed_transitions = {
                ServiceBooking.BookingStatus.PENDING: [
                    ServiceBooking.BookingStatus.ACCEPTED,
                    ServiceBooking.BookingStatus.REJECTED,
                ],
                ServiceBooking.BookingStatus.ACCEPTED: [
                    ServiceBooking.BookingStatus.IN_PROGRESS,
                ],
            }

            allowed = allowed_transitions.get(booking.status, [])

            if new_status not in allowed:
                raise ValidationError({
                    "status": (
                        "This status transition is not allowed. "
                        "Completion requires OTP verification and proof."
                    )
                })

            if new_status == ServiceBooking.BookingStatus.IN_PROGRESS:
                customer_email = booking.customer.email

                if not customer_email:
                    raise ValidationError({
                        "email": "Customer has no registered email address."
                    })

                otp = f"{secrets.randbelow(1000000):06d}"

                try:
                    sent_count = send_mail(
                        subject="ApanaSphere - Service Completion OTP",
                        message=(
                            f"Your ApanaSphere service completion OTP is "
                            f"{otp}.\n\n"
                            "Share this OTP with your service provider only "
                            "after the work has been completed.\n"
                            "This OTP expires in 10 minutes.\n\n"
                            "If you did not expect this email, please "
                            "contact ApanaSphere support."
                        ),
                        from_email=settings.DEFAULT_FROM_EMAIL,
                        recipient_list=[customer_email],
                        fail_silently=False,
                    )

                except Exception:
                    raise ValidationError({
                        "email": (
                            "OTP email could not be sent. "
                            "The booking has not been started. "
                            "Please try again."
                        )
                    })

                if sent_count != 1:
                    raise ValidationError({
                        "email": "OTP email delivery could not be confirmed."
                    })

                booking.completion_otp_hash = make_password(otp)

                booking.completion_otp_expires_at = (
                    timezone.now() + timedelta(minutes=10)
                )

                booking.completion_otp_attempts = 0
                booking.completion_otp_verified_at = None

            booking.status = new_status

            if "worker_notes" in request.data:
                booking.worker_notes = request.data.get(
                    "worker_notes", ""
                )

            booking.save()

        else:
            raise PermissionDenied(
                "You cannot update this booking."
            )

        return Response(
            self.get_serializer(booking).data,
            status=status.HTTP_200_OK
        )


# -------------------------------------------------
# VERIFY SERVICE COMPLETION OTP
# -------------------------------------------------

class ServiceBookingVerifyCompletionOTPView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        incorrect_otp = False

        with transaction.atomic():
            try:
                booking = (
                    ServiceBooking.objects
                    .select_for_update()
                    .select_related("service")
                    .get(pk=pk)
                )

            except ServiceBooking.DoesNotExist:
                raise NotFound("Booking not found.")

            if (
                booking.service.provider_id != request.user.id
                or not request.user.is_worker
            ):
                raise PermissionDenied(
                    "Only the assigned worker can verify this OTP."
                )

            if booking.status != ServiceBooking.BookingStatus.IN_PROGRESS:
                raise ValidationError({
                    "status": "Booking must be in progress."
                })

            if booking.completion_otp_verified_at:
                raise ValidationError({
                    "otp": "OTP has already been verified."
                })

            if booking.completion_otp_attempts >= 5:
                raise ValidationError({
                    "otp": "Maximum OTP attempts exceeded."
                })

            if (
                not booking.completion_otp_expires_at
                or timezone.now() >= booking.completion_otp_expires_at
            ):
                raise ValidationError({
                    "otp": "OTP has expired. Please contact support."
                })

            otp = str(request.data.get("otp", "")).strip()

            if len(otp) != 6 or not otp.isdigit():
                raise ValidationError({
                    "otp": "Enter a valid 6-digit OTP."
                })

            if (
                not booking.completion_otp_hash
                or not check_password(
                    otp,
                    booking.completion_otp_hash
                )
            ):
                booking.completion_otp_attempts += 1

                booking.save(update_fields=[
                    "completion_otp_attempts",
                    "updated_at",
                ])

                incorrect_otp = True

            else:
                booking.completion_otp_verified_at = timezone.now()

                booking.save(update_fields=[
                    "completion_otp_verified_at",
                    "updated_at",
                ])

        # This response happens after the transaction commits.
        if incorrect_otp:
            return Response({
                "otp": "Incorrect OTP.",
                "attempts_remaining": max(
                    0, 5 - booking.completion_otp_attempts
                ),
            }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            "message": "Completion OTP verified successfully.",
            "verified": True,
        }, status=status.HTTP_200_OK)


# -------------------------------------------------
# COMPLETE SERVICE WITH PROOF
# -------------------------------------------------

class ServiceBookingCompleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, pk):
        with transaction.atomic():
            try:
                booking = (
                    ServiceBooking.objects
                    .select_for_update()
                    .select_related("service")
                    .get(pk=pk)
                )

            except ServiceBooking.DoesNotExist:
                raise NotFound("Booking not found.")

            if (
                booking.service.provider_id != request.user.id
                or not request.user.is_worker
            ):
                raise PermissionDenied(
                    "Only the assigned worker can complete this booking."
                )

            if booking.status != ServiceBooking.BookingStatus.IN_PROGRESS:
                raise ValidationError({
                    "status": "Only in-progress bookings can be completed."
                })

            if not booking.completion_otp_verified_at:
                raise PermissionDenied(
                    "Verify the customer OTP before completing the booking."
                )

            proof = request.FILES.get("completion_proof")

            if not proof:
                raise ValidationError({
                    "completion_proof": "Completion proof image is required."
                })

            validated_proof = serializers.ImageField().run_validation(proof)

            if validated_proof.size > 5 * 1024 * 1024:
                raise ValidationError({
                    "completion_proof": "Image must be 5 MB or smaller."
                })

            completion_notes = request.data.get("completion_notes", "")

            booking.completion_proof = validated_proof
            booking.completion_notes = completion_notes
            booking.status = ServiceBooking.BookingStatus.COMPLETED

            booking.save(update_fields=[
                "completion_proof",
                "completion_notes",
                "status",
                "updated_at",
            ])

        return Response({
            "message": "Service booking completed successfully.",
            "booking": ServiceBookingSerializer(
                booking,
                context={"request": request}
            ).data,
        }, status=status.HTTP_200_OK)
