
from rest_framework import serializers

from .models import ServiceCategory, ServiceListing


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
