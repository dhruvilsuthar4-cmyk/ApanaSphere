
from rest_framework import serializers

from .models import WorkerApplication


class WorkerApplicationSerializer(serializers.ModelSerializer):

    applicant_username = serializers.CharField(
        source="applicant.username",
        read_only=True
    )

    applicant_name = serializers.CharField(
        source="applicant.display_name",
        read_only=True
    )

    applicant_email = serializers.EmailField(
        source="applicant.email",
        read_only=True
    )

    applicant_phone = serializers.CharField(
        source="applicant.phone_number",
        read_only=True
    )

    applicant_state = serializers.CharField(
        source="applicant.state",
        read_only=True
    )

    applicant_district = serializers.CharField(
        source="applicant.district",
        read_only=True
    )

    applicant_city = serializers.CharField(
        source="applicant.city",
        read_only=True
    )

    applicant_pincode = serializers.CharField(
        source="applicant.pincode",
        read_only=True
    )

    class Meta:
        model = WorkerApplication

        fields = [
            "id",
            "applicant",
            "applicant_username",
            "applicant_name",
            "applicant_email",
            "applicant_phone",
            "applicant_state",
            "applicant_district",
            "applicant_city",
            "applicant_pincode",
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
            "applicant_name",
            "applicant_email",
            "applicant_phone",
            "applicant_state",
            "applicant_district",
            "applicant_city",
            "applicant_pincode",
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
