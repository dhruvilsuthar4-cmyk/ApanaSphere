
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    RegisterView,
    LoginView,
    LogoutView,
    ProfileView,
    ChangePasswordView,
)

from .password_reset import (
    ForgotPasswordView,
    VerifyOTPView,
    ResetPasswordView,
)

from .worker_views import (
    WorkerApplicationCreateView,
    MyWorkerApplicationView,
    AdminWorkerApplicationListView,
    AdminWorkerApplicationDecisionView,
)


urlpatterns = [
    # Authentication
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),

    # User Profile
    path("profile/", ProfileView.as_view(), name="profile"),
    path("change-password/", ChangePasswordView.as_view(), name="change_password"),

    # Password Reset
    path("forgot-password/", ForgotPasswordView.as_view(), name="forgot_password"),
    path("verify-otp/", VerifyOTPView.as_view(), name="verify_otp"),
    path("reset-password/", ResetPasswordView.as_view(), name="reset_password"),

    # Worker Applications
    path(
        "worker/apply/",
        WorkerApplicationCreateView.as_view(),
        name="worker_apply",
    ),
    path(
        "worker/my-applications/",
        MyWorkerApplicationView.as_view(),
        name="my_worker_applications",
    ),

    # Admin Worker Applications
    path(
        "worker/admin/applications/",
        AdminWorkerApplicationListView.as_view(),
        name="admin_worker_applications",
    ),
    path(
        "worker/admin/applications/<int:pk>/<str:action>/",
        AdminWorkerApplicationDecisionView.as_view(),
        name="admin_worker_application_decision",
    ),
]
