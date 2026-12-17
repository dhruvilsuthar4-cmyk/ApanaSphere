from django.urls import path

from .views import (
    ServiceCategoryListView,
    ServiceListingListCreateView,
    ServiceListingDetailView,
    ServiceBookingListCreateView,
    ServiceBookingDetailView,
    ServiceBookingVerifyCompletionOTPView,
    ServiceBookingCompleteView,
)


urlpatterns = [
    path(
        "categories/",
        ServiceCategoryListView.as_view(),
        name="work-category-list",
    ),
    path(
        "services/",
        ServiceListingListCreateView.as_view(),
        name="work-service-list-create",
    ),
    path(
        "services/<int:pk>/",
        ServiceListingDetailView.as_view(),
        name="work-service-detail",
    ),
    path(
        "bookings/",
        ServiceBookingListCreateView.as_view(),
        name="work-booking-list-create",
    ),
    path(
        "bookings/<int:pk>/",
        ServiceBookingDetailView.as_view(),
        name="work-booking-detail",
    ),
    path(
        "bookings/<int:pk>/verify-completion-otp/",
        ServiceBookingVerifyCompletionOTPView.as_view(),
        name="work-booking-verify-completion-otp",
    ),
    path(
        "bookings/<int:pk>/complete/",
        ServiceBookingCompleteView.as_view(),
        name="work-booking-complete",
    ),
]
