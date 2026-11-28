# backend/config/views.py
from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response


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

    if not user.is_active or not (user.is_staff or user.is_superuser):
        return Response({"detail": "Staff or admin access required."}, status=status.HTTP_403_FORBIDDEN)

    login(request, user)
    roles = list(user.groups.values_list("name", flat=True))
    if user.is_superuser and "Admin" not in roles:
        roles.append("Admin")

    return Response({
        "message": "Logged in successfully.",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "is_superuser": user.is_superuser,
            "is_staff": user.is_staff,
            "roles": roles,
        },
    })


@api_view(["POST"])
def logout_view(request):
    logout(request)
    return Response({"message": "Logged out successfully."})


@api_view(["GET"])
def me_view(request):
    user = request.user
    roles = list(user.groups.values_list("name", flat=True))
    if user.is_superuser and "Admin" not in roles:
        roles.append("Admin")

    return Response({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "is_superuser": user.is_superuser,
        "is_staff": user.is_staff,
        "roles": roles,
    })