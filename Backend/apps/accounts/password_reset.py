
import hashlib
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.utils import timezone

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework_simplejwt.tokens import RefreshToken

from .models import PasswordResetOTP
from .password_reset_serializers import (
    ForgotPasswordSerializer,
    VerifyOTPSerializer,
    ResetPasswordSerializer,
)

User = get_user_model()

OTP_EXPIRY_MINUTES = 10
MAX_OTP_ATTEMPTS = 5


def hash_otp(otp):
    return hashlib.sha256(otp.encode("utf-8")).hexdigest()


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]

        user = User.objects.filter(email__iexact=email).first()

        # Generic response prevents email enumeration.
        if user:
            now = timezone.now()

            PasswordResetOTP.objects.filter(
                user=user,
                verified_at__isnull=True
            ).delete()

            otp = f"{secrets.randbelow(1000000):06d}"

            PasswordResetOTP.objects.create(
                user=user,
                otp_hash=hash_otp(otp),
                expires_at=now + timedelta(
                    minutes=OTP_EXPIRY_MINUTES
                )
            )

            send_mail(
                subject="ApanaSphere Password Reset OTP",
                message=(
                    f"Your ApanaSphere password reset OTP is {otp}.\n"
                    f"It expires in {OTP_EXPIRY_MINUTES} minutes."
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )

        return Response(
            {
                "message": (
                    "If this email is registered, "
                    "a password reset OTP has been sent."
                )
            },
            status=status.HTTP_200_OK
        )


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        otp = serializer.validated_data["otp"]

        user = User.objects.filter(email__iexact=email).first()

        if not user:
            return Response(
                {"error": "Invalid or expired OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        record = PasswordResetOTP.objects.filter(
            user=user,
            verified_at__isnull=True
        ).order_by("-created_at").first()

        if not record:
            return Response(
                {"error": "Invalid or expired OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if record.expires_at <= timezone.now():
            record.delete()
            return Response(
                {"error": "OTP has expired."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if record.attempts >= MAX_OTP_ATTEMPTS:
            record.delete()
            return Response(
                {"error": "Too many attempts. Request a new OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        record.attempts += 1

        if not secrets.compare_digest(
            record.otp_hash,
            hash_otp(otp)
        ):
            record.save(update_fields=["attempts"])
            return Response(
                {"error": "Invalid or expired OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        reset_token = secrets.token_urlsafe(32)

        record.verified_at = timezone.now()
        record.otp_hash = hash_otp(reset_token)
        record.save(update_fields=["verified_at", "otp_hash"])

        return Response(
            {
                "message": "OTP verified successfully.",
                "reset_token": reset_token
            },
            status=status.HTTP_200_OK
        )


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        reset_token = serializer.validated_data["reset_token"]

        token_hash = hash_otp(reset_token)

        record = PasswordResetOTP.objects.filter(
            otp_hash=token_hash,
            verified_at__isnull=False,
            expires_at__gt=timezone.now()
        ).select_related("user").first()

        if not record:
            return Response(
                {"error": "Invalid or expired reset token."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = record.user
        new_password = serializer.validated_data["new_password"]

        if user.check_password(new_password):
            return Response(
                {"error": "New password must be different."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save(update_fields=["password"])

        record.delete()

        # Invalidate existing refresh tokens for this user.
        RefreshToken.for_user(user).blacklist()
        
        return Response(
            {"message": "Password reset successfully."},
            status=status.HTTP_200_OK
        )
