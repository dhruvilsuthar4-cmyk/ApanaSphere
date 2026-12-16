
from django.contrib import admin

from .models import ServiceCategory, ServiceListing, ServiceBooking


@admin.register(ServiceCategory)
class ServiceCategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "slug",
        "is_active",
        "created_at",
    )

    list_filter = ("is_active",)

    search_fields = (
        "name",
        "slug",
    )

    prepopulated_fields = {
        "slug": ("name",),
    }

    readonly_fields = (
        "created_at",
        "updated_at",
    )


@admin.action(description="Approve selected services")
def approve_services(modeladmin, request, queryset):
    updated = queryset.update(
        approval_status=ServiceListing.ApprovalStatus.APPROVED
    )

    modeladmin.message_user(
        request,
        f"{updated} service(s) approved successfully."
    )


@admin.action(description="Reject selected services")
def reject_services(modeladmin, request, queryset):
    updated = queryset.update(
        approval_status=ServiceListing.ApprovalStatus.REJECTED
    )

    modeladmin.message_user(
        request,
        f"{updated} service(s) rejected successfully."
    )


@admin.register(ServiceListing)
class ServiceListingAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "provider",
        "category",
        "price",
        "city",
        "approval_status",
        "is_active",
        "created_at",
    )

    list_filter = (
        "approval_status",
        "is_active",
        "is_available",
        "category",
        "state",
    )

    search_fields = (
        "title",
        "description",
        "provider__username",
        "provider__email",
        "city",
        "district",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    actions = (
        approve_services,
        reject_services,
    )

    list_per_page = 25


@admin.register(ServiceBooking)
class ServiceBookingAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "service_title",
        "customer",
        "service",
        "agreed_price",
        "scheduled_at",
        "city",
        "status",
        "created_at",
    )

    list_filter = (
        "status",
        "state",
        "city",
        "created_at",
    )

    search_fields = (
        "service_title",
        "customer__username",
        "customer__email",
        "service__title",
        "city",
        "district",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    list_per_page = 25
