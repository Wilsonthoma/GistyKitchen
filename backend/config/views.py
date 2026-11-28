from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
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
def csrf_view(request):
    token = get_token(request)
    return Response({"csrftoken": token})


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def login_view(request):
    username = (request.data.get("username") or "").strip()
    password = request.data.get("password") or ""

    user = authenticate(request, username=username, password=password)
    if user is None:
        return Response({"detail": "Invalid username or password."}, status=status.HTTP_401_UNAUTHORIZED)

    if not user.is_active or not is_staff_or_admin_user(user):
        return Response({"detail": "Staff or Admin access required."}, status=status.HTTP_403_FORBIDDEN)

    login(request, user)
    return Response({
        "message": "Logged in successfully.",
        "user": _user_payload(user),
    })


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def logout_view(request):
    logout(request)
    return Response({"message": "Logged out successfully."})


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def me_view(request):
    return Response(_user_payload(request.user))