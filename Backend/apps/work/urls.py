
from django.urls import path

from .views import (
    ServiceCategoryListView,
    ServiceListingListCreateView,
    ServiceListingDetailView,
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
]
