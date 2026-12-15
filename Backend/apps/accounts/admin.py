
from django.contrib import admin
from django.utils import timezone

from .models import User, PasswordResetOTP, WorkerApplication


@admin.register(WorkerApplication)
class WorkerApplicationAdmin(admin.ModelAdmin):
    list_display = (
        "applicant",
        "skills",
        "experience_years",
        "status",
        "created_at",
        "reviewed_by",
    )

    list_filter = ("status", "created_at")

    search_fields = (
        "applicant__username",
        "applicant__email",
        "skills",
    )

    readonly_fields = (
        "applicant",
        "created_at",
        "updated_at",
        "reviewed_by",
        "reviewed_at",
    )

    fields = (
        "applicant",
        "skills",
        "experience_years",
        "experience_details",
        "application_note",
        "status",
        "admin_note",
        "created_at",
        "updated_at",
        "reviewed_by",
        "reviewed_at",
    )

    def save_model(self, request, obj, form, change):
        if change and "status" in form.changed_data:
            if obj.status == WorkerApplication.ApplicationStatus.APPROVED:
                obj.applicant.is_worker = True
                obj.applicant.save(update_fields=["is_worker"])

            elif obj.status == WorkerApplication.ApplicationStatus.REJECTED:
                obj.applicant.is_worker = False
                obj.applicant.save(update_fields=["is_worker"])

            obj.reviewed_by = request.user
            obj.reviewed_at = timezone.now()

        super().save_model(request, obj, form, change)


@admin.register(User)
class UserAdmin(admin.ModelAdmin):

    list_display = (
        "username",
        "email",
        "is_worker",
        "is_staff",
        "is_superuser",
    )

    list_filter = (
        "is_worker",
        "is_staff",
        "is_superuser",
    )

    search_fields = ("username", "email")

    readonly_fields = (
        "is_worker",
        "is_staff",
        "is_superuser",
    )


@admin.register(PasswordResetOTP)
class PasswordResetOTPAdmin(admin.ModelAdmin):

    list_display = (
        "user",
        "expires_at",
        "attempts",
        "created_at",
    )

    search_fields = (
        "user__username",
        "user__email",
    )
