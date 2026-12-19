
from django.db import transaction
from django.utils import timezone

from rest_framework import generics, permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import WorkerApplication
from .worker_serializers import WorkerApplicationSerializer


class WorkerApplicationCreateView(generics.CreateAPIView):
    serializer_class = WorkerApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return WorkerApplication.objects.filter(
            applicant=self.request.user
        )

    def perform_create(self, serializer):
        user = self.request.user

        if user.is_worker:
            raise ValidationError(
                "You are already an approved worker."
            )

        if WorkerApplication.objects.filter(
            applicant=user,
            status=WorkerApplication.ApplicationStatus.PENDING
        ).exists():
            raise ValidationError(
                "You already have a pending worker application."
            )

        serializer.save(applicant=user)


class MyWorkerApplicationView(generics.ListAPIView):
    serializer_class = WorkerApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return WorkerApplication.objects.filter(
            applicant=self.request.user
        ).order_by("-created_at")


# Admin: View all worker applications
class AdminWorkerApplicationListView(generics.ListAPIView):
    serializer_class = WorkerApplicationSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        queryset = WorkerApplication.objects.select_related(
            "applicant",
            "reviewed_by"
        ).order_by("-created_at")

        application_status = self.request.query_params.get("status")

        if application_status in [
            choice[0]
            for choice in WorkerApplication.ApplicationStatus.choices
        ]:
            queryset = queryset.filter(status=application_status)

        return queryset


# Admin: Approve or reject worker applications
class AdminWorkerApplicationDecisionView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk, action):
        if action not in ["approve", "reject"]:
            return Response(
                {"error": "Invalid application action."},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            try:
                application = WorkerApplication.objects.select_for_update().select_related(
                    "applicant"
                ).get(pk=pk)
            except WorkerApplication.DoesNotExist:
                return Response(
                    {"error": "Worker application not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            if application.status != WorkerApplication.ApplicationStatus.PENDING:
                return Response(
                    {
                        "error": "This application has already been reviewed.",
                        "current_status": application.status
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            admin_note = request.data.get("admin_note", "")

            if not isinstance(admin_note, str):
                return Response(
                    {"error": "Admin note must be valid text."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if action == "reject" and not admin_note.strip():
                return Response(
                    {"error": "Please provide a rejection reason."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if action == "approve":
                application.status = WorkerApplication.ApplicationStatus.APPROVED
                application.applicant.is_worker = True
                application.applicant.save(update_fields=["is_worker"])

            else:
                application.status = WorkerApplication.ApplicationStatus.REJECTED
                application.applicant.is_worker = False
                application.applicant.save(update_fields=["is_worker"])

            application.admin_note = admin_note.strip()
            application.reviewed_by = request.user
            application.reviewed_at = timezone.now()

            application.save(
                update_fields=[
                    "status",
                    "admin_note",
                    "reviewed_by",
                    "reviewed_at",
                    "updated_at",
                ]
            )

        return Response(
            {
                "message": (
                    "Worker application approved successfully."
                    if action == "approve"
                    else "Worker application rejected successfully."
                ),
                "application_id": application.id,
                "status": application.status,
                "admin_note": application.admin_note,
                "reviewed_by": request.user.username,
                "reviewed_at": application.reviewed_at,
            },
            status=status.HTTP_200_OK
        )
