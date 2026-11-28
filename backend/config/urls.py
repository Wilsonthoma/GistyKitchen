from django.urls import include, path
from .views import api_root_view, csrf_view, login_view, logout_view, me_view

urlpatterns = [
    path("", api_root_view, name="api-root"),
    path("api/auth/csrf/", csrf_view, name="api-csrf"),
    path("api/auth/login/", login_view, name="api-login"),
    path("api/auth/logout/", logout_view, name="api-logout"),
    path("api/auth/me/", me_view, name="api-me"),
    path("api/", include("events.urls")),
    path("api/payments/", include("payments.urls")),
]