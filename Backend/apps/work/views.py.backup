
from django.db.models import Q
from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied

from .models import ServiceCategory, ServiceListing
from .serializers import (
    ServiceCategorySerializer,
    ServiceListingSerializer,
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

        if user.is_authenticated:
            if user.is_staff:
                return ServiceListing.objects.select_related(
                    "provider", "category"
                ).all()

            return ServiceListing.objects.select_related(
                "provider", "category"
            ).filter(
                public_services | Q(provider=user)
            ).distinct()

        return ServiceListing.objects.select_related(
            "provider", "category"
        ).filter(public_services)

    def perform_create(self, serializer):
        if not self.request.user.is_worker:
            raise PermissionDenied(
                "Only registered workers can create service listings."
            )

        serializer.save(provider=self.request.user)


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

        if user.is_authenticated:
            if user.is_staff:
                return ServiceListing.objects.select_related(
                    "provider", "category"
                ).all()

            return ServiceListing.objects.select_related(
                "provider", "category"
            ).filter(
                public_services | Q(provider=user)
            ).distinct()

        return ServiceListing.objects.select_related(
            "provider", "category"
        ).filter(public_services)
