
from rest_framework import serializers

from .models import WorkerApplication


class WorkerApplicationSerializer(serializers.ModelSerializer):

    applicant_username = serializers.CharField(
        source="applicant.username",
        read_only=True
    )

    class Meta:
        model = WorkerApplication

        fields = [
            "id",
            "applicant",
            "applicant_username",
            "skills",
            "experience_years",
            "experience_details",
            "application_note",
            "status",
            "admin_note",
            "reviewed_by",
            "reviewed_at",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "applicant",
            "applicant_username",
            "status",
            "admin_note",
            "reviewed_by",
            "reviewed_at",
            "created_at",
            "updated_at",
        ]

    def validate_skills(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Please enter your skills."
            )
        return value

    def validate_experience_details(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Please describe your experience."
            )
        return value
