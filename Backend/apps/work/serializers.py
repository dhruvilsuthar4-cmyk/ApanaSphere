from django.utils import timezone
from rest_framework import serializers
from django.utils import timezone
from .models import (
    ServiceCategory,
    ServiceListing,
    ServiceBooking,
)


class ServiceCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceCategory
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "icon",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class ServiceListingSerializer(serializers.ModelSerializer):
    provider = serializers.SerializerMethodField()

    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    class Meta:
        model = ServiceListing
        fields = [
            "id",
            "provider",
            "category",
            "category_name",
            "title",
            "description",
            "pricing_type",
            "price",
            "image",
            "state",
            "district",
            "city",
            "pincode",
            "is_available",
            "is_active",
            "approval_status",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "provider",
            "is_active",
            "approval_status",
            "created_at",
            "updated_at",
        ]

    def get_provider(self, obj):
        return {
            "id": obj.provider.id,
            "username": obj.provider.username,
            "display_name": obj.provider.display_name,
            "is_verified": obj.provider.is_verified,
        }

    def validate_category(self, value):
        if not value.is_active:
            raise serializers.ValidationError(
                "This service category is currently unavailable."
            )
        return value

    def update(self, instance, validated_data):
        important_fields = {
            "category",
            "title",
            "description",
            "pricing_type",
            "price",
            "image",
            "state",
            "district",
            "city",
            "pincode",
        }

        changed_fields = important_fields.intersection(
            validated_data.keys()
        )

        if (
            instance.approval_status
            == ServiceListing.ApprovalStatus.APPROVED
            and changed_fields
        ):
            validated_data["approval_status"] = (
                ServiceListing.ApprovalStatus.PENDING
            )

        return super().update(instance, validated_data)


class ServiceBookingSerializer(serializers.ModelSerializer):
    customer = serializers.SerializerMethodField()
    provider = serializers.SerializerMethodField()

    service = serializers.PrimaryKeyRelatedField(
        queryset=ServiceListing.objects.filter(
            is_active=True,
            is_available=True,
            approval_status=ServiceListing.ApprovalStatus.APPROVED,
            category__is_active=True,
        )
    )

    completion_proof = serializers.ImageField(
        required=False,
        allow_null=True
    )

    class Meta:
        model = ServiceBooking
        fields = [
            "id",
            "customer",
            "provider",
            "service",
            "service_title",
            "agreed_price",
            "scheduled_at",
            "address",
            "state",
            "district",
            "city",
            "pincode",
            "customer_notes",
            "worker_notes",
            "status",
            "cancellation_reason",
            "completion_proof",
            "completion_notes",
            "completion_otp_verified_at",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "customer",
            "provider",
            "service_title",
            "agreed_price",
            "worker_notes",
            "status",
            "cancellation_reason",
            "completion_proof",
            "completion_notes",
            "completion_otp_verified_at",
            "created_at",
            "updated_at",
        ]

    def get_customer(self, obj):
        return {
            "id": obj.customer.id,
            "username": obj.customer.username,
            "display_name": obj.customer.display_name,
        }

    def get_provider(self, obj):
        return {
            "id": obj.service.provider.id,
            "username": obj.service.provider.username,
            "display_name": obj.service.provider.display_name,
        }

    def validate_service(self, value):
        request = self.context.get("request")

        if request and value.provider_id == request.user.id:
            raise serializers.ValidationError(
                "You cannot book your own service."
            )

        return value

    def validate_scheduled_at(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError(
                "Booking date and time must be in the future."
            )

        return value

    def validate_completion_proof(self, value):
        if value:
            max_size = 5 * 1024 * 1024

            if value.size > max_size:
                raise serializers.ValidationError(
                    "Completion proof image must be 5 MB or smaller."
                )

        return value

    def create(self, validated_data):
        service = validated_data["service"]

        return ServiceBooking.objects.create(
            **validated_data,
            customer=self.context["request"].user,
            service_title=service.title,
            agreed_price=service.price,
        )


