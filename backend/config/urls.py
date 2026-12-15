from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path
from api_analytics import AdminAnalyticsView
from api_users import (
    UserDetailUpdateView,
    UserListView,
    UserResetPasswordView,
)
from .views import api_root_view, csrf_view, login_view, logout_view, me_view

urlpatterns = [
    path("", api_root_view, name="api-root"),
    path("api/auth/csrf/", csrf_view, name="api-csrf"),
    path("api/auth/login/", login_view, name="api-login"),
    path("api/auth/logout/", logout_view, name="api-logout"),
    path("api/auth/me/", me_view, name="api-me"),
    path("api/analytics/", AdminAnalyticsView.as_view(), name="api-analytics"),
    path("api/users/", UserListView.as_view(), name="api-users-list"),
    path(
        "api/users/<int:user_id>/",
        UserDetailUpdateView.as_view(),
        name="api-users-detail",
    ),
    path(
        "api/users/<int:user_id>/reset-password/",
        UserResetPasswordView.as_view(),
        name="api-users-reset-password",
    ),
    path("api/", include("events.urls")),
    path("api/payments/", include("payments.urls")),
]

if settings.DEBUG or getattr(settings, "SERVE_MEDIA", False):
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)