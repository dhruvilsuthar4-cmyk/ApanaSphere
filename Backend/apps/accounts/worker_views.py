
from rest_framework import generics, permissions
from rest_framework.exceptions import ValidationError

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
