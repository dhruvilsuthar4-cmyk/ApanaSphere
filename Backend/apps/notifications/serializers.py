
from rest_framework import serializers
from .models import Notification


class NotificationActorSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    display_name = serializers.CharField()
    avatar = serializers.SerializerMethodField()
    is_verified = serializers.BooleanField()

    def get_avatar(self, obj):
        request = self.context.get("request")

        if not obj.avatar:
            return None

        url = obj.avatar.url

        if request:
            return request.build_absolute_uri(url)

        return url


class NotificationSerializer(serializers.ModelSerializer):
    actor = NotificationActorSerializer(read_only=True)

    class Meta:
        model = Notification
        fields = [
            "id",
            "actor",
            "notification_type",
            "message",
            "post",
            "comment",
            "is_read",
            "created_at",
        ]
        read_only_fields = fields
