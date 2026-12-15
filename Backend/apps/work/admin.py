
from django.contrib import admin

from .models import ServiceCategory, ServiceListing


@admin.register(ServiceCategory)
class ServiceCategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "slug",
        "is_active",
        "created_at",
    )

    search_fields = ("name", "slug")
    list_filter = ("is_active",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(ServiceListing)
class ServiceListingAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "provider",
        "category",
        "price",
        "pricing_type",
        "city",
        "approval_status",
        "is_available",
        "is_active",
    )

    search_fields = (
        "title",
        "provider__username",
        "category__name",
        "city",
        "district",
    )

    list_filter = (
        "category",
        "approval_status",
        "pricing_type",
        "is_available",
        "is_active",
        "state",
    )

    readonly_fields = ("created_at", "updated_at")
