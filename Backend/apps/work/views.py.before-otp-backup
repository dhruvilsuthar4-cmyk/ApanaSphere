
from django.db.models import Q

from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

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


class ServiceCategoryListView(generics.ListAPIView):
    queryset = ServiceCategory.objects.filter(
        is_active=True
    ).order_by("name")

    serializer_class = ServiceCategorySerializer
    permission_classes = [permissions.AllowAny]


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
        if not self.request.user.is_worker:
            raise PermissionDenied(
                "Only registered workers can create service listings."
            )

        serializer.save(
            provider=self.request.user,
            approval_status=ServiceListing.ApprovalStatus.PENDING,
        )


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
        # Serializer.create() automatically sets the customer.
        serializer.save()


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

        valid_statuses = ServiceBooking.BookingStatus.values

        if new_status not in valid_statuses:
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
                ServiceBooking.BookingStatus.IN_PROGRESS: [
                    ServiceBooking.BookingStatus.COMPLETED,
                ],
            }

            allowed = allowed_transitions.get(booking.status, [])

            if new_status not in allowed:
                raise ValidationError({
                    "status": (
                        "This status transition is not allowed "
                        "for the current booking."
                    )
                })

            booking.status = new_status

            if "worker_notes" in request.data:
                booking.worker_notes = request.data.get(
                    "worker_notes", ""
                )

            booking.save(update_fields=[
                "status",
                "worker_notes",
                "updated_at",
            ])

        else:
            raise PermissionDenied(
                "You cannot update this booking."
            )

        serializer = self.get_serializer(booking)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )
