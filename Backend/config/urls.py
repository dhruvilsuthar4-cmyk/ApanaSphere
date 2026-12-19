
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [
    # Django Admin
    path("admin/", admin.site.urls),

    # Accounts API
    path("api/accounts/", include("apps.accounts.urls")),

    # Social API
    path("api/social/", include("apps.social.urls")),

    # Notifications API
    path("api/notifications/", include("apps.notifications.urls")),

    # Work / Services API
    path("api/work/", include("apps.work.urls")),
]


# Media files
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
