from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from auditing.services import record_audit
from events.permissions import is_admin_user, is_staff_or_admin_user


def _user_payload(user):
    roles = list(user.groups.values_list("name", flat=True))
    if is_admin_user(user) and "Admin" not in roles:
        roles.append("Admin")
    if user.is_staff and "Staff" not in roles and not user.is_superuser:
        roles.append("Staff")
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "is_superuser": user.is_superuser,
        "is_staff": user.is_staff,
        "roles": roles,
    }


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def api_root_view(request):
    return Response(
        {
            "service": "GistyKitchen API",
            "status": "ok",
            "endpoints": {
                "csrf": "/api/auth/csrf/",
                "login": "/api/auth/login/",
                "logout": "/api/auth/logout/",
                "me": "/api/auth/me/",
                "catalog": "/api/catalog/",
                "assets": "/api/assets/",
                "inquiries": "/api/inquiries/",
                "dashboard_summary": "/api/dashboard/summary/",
                "customers": "/api/customers/",
                "events": "/api/events/",
                "installments": "/api/installments/",
                "stk_push": "/api/payments/installments/<id>/request-stk/",
                "manual_payment": "/api/payments/installments/<id>/record-manual/",
                "mpesa_callback": "/api/payments/mpesa/callback/",
            },
        }
    )


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def csrf_view(request):
    """
    Returns a CSRF token in the JSON body AND sets the csrftoken cookie
    with cross-site-friendly attributes so both:
      - frontend reading the JSON can cache the token in memory
      - browser sending the cookie back to Django works for DRF SessionAuthentication
    """
    token = get_token(request)
    response = Response({"csrftoken": token})
    response.set_cookie(
        "csrftoken",
        token,
        max_age=31449600,
        secure=True,
        samesite="None",
        httponly=False,
        path="/",
    )
    return response


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def login_view(request):
    username = (request.data.get("username") or "").strip()
    password = request.data.get("password") or ""

    if not username or not password:
        return Response(
            {"detail": "Both username and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(request, username=username, password=password)
    if user is None:
        record_audit(
            actor=None,
            action="auth.login_failed",
            target_model="User",
            target_id=username,
            details={"reason": "invalid_credentials"},
        )
        return Response(
            {"detail": "Invalid username or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if not user.is_active or not is_staff_or_admin_user(user):
        record_audit(
            actor=user,
            action="auth.login_denied",
            target_model="User",
            target_id=user.id,
            details={"reason": "missing_staff_or_admin_role"},
        )
        return Response(
            {"detail": "Staff or Admin access required."},
            status=status.HTTP_403_FORBIDDEN,
        )

    login(request, user)
    new_token = get_token(request)

    record_audit(
        actor=user,
        action="auth.login_succeeded",
        target_model="User",
        target_id=user.id,
        details={"username": user.username},
    )

    response = Response(
        {
            "message": "Logged in successfully.",
            "user": _user_payload(user),
            "csrftoken": new_token,
        }
    )
    response.set_cookie(
        "csrftoken",
        new_token,
        max_age=31449600,
        secure=True,
        samesite="None",
        httponly=False,
        path="/",
    )
    return response


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def logout_view(request):
    user = request.user
    record_audit(
        actor=user,
        action="auth.logout_succeeded",
        target_model="User",
        target_id=user.id,
        details={"username": user.username},
    )
    logout(request)
    return Response({"message": "Logged out successfully."})


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def me_view(request):
    return Response(_user_payload(request.user))