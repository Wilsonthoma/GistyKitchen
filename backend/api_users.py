from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

User = get_user_model()


class IsAdminOrSuperuser(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return bool(
            user.is_superuser
            or user.groups.filter(name__iexact="Admin").exists()
        )


def serialize_user_row(user):
    roles = list(user.groups.values_list("name", flat=True))
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "is_active": user.is_active,
        "is_staff": user.is_staff,
        "is_superuser": user.is_superuser,
        "roles": roles,
    }


def _extract_role(data):
    role = data.get("role")
    if role:
        return role
    roles = data.get("roles")
    if isinstance(roles, list) and roles:
        return roles[0]
    return None


class UserListView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminOrSuperuser]

    def get(self, request):
        users = User.objects.prefetch_related("groups").order_by("id")
        return Response([serialize_user_row(u) for u in users])

    def post(self, request):
        username = (request.data.get("username") or "").strip()
        email = (request.data.get("email") or "").strip()
        password = request.data.get("password") or ""
        role = _extract_role(request.data) or "Staff"

        if not username or not password:
            return Response(
                {"detail": "Username and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(password) < 8:
            return Response(
                {"detail": "Password must be at least 8 characters long."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if role not in ("Admin", "Staff"):
            return Response(
                {"detail": "Role must be 'Admin' or 'Staff'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if User.objects.filter(username__iexact=username).exists():
            return Response(
                {"detail": f"Username '{username}' is already taken."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Both roles need is_staff=True so the login gate passes;
        # only the Admin group grants write permissions beyond the gate.
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            is_active=True,
            is_staff=True,
            is_superuser=False,
        )
        group, _ = Group.objects.get_or_create(name=role)
        user.groups.add(group)
        user.refresh_from_db()
        return Response(serialize_user_row(user), status=status.HTTP_201_CREATED)


class UserDetailUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminOrSuperuser]

    def patch(self, request, user_id):
        target = get_object_or_404(
            User.objects.prefetch_related("groups"), pk=user_id
        )
        role = _extract_role(request.data)
        is_active = request.data.get("is_active")

        if role is not None:
            if target.is_superuser:
                return Response(
                    {"detail": "Superuser roles cannot be changed here."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if role not in ("Admin", "Staff"):
                return Response(
                    {"detail": "Role must be 'Admin' or 'Staff'."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            admin_group, _ = Group.objects.get_or_create(name="Admin")
            staff_group, _ = Group.objects.get_or_create(name="Staff")
            target.groups.remove(admin_group, staff_group)
            target.groups.add(admin_group if role == "Admin" else staff_group)
            target.is_staff = True

        if is_active is not None:
            if not isinstance(is_active, bool):
                return Response(
                    {"detail": "is_active must be a boolean."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if target.pk == request.user.pk and not is_active:
                return Response(
                    {"detail": "You cannot deactivate your own account."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if target.is_superuser and not is_active:
                return Response(
                    {"detail": "Superuser accounts cannot be deactivated here."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            target.is_active = is_active

        target.save()
        target.refresh_from_db()
        return Response(serialize_user_row(target))

    def delete(self, request, user_id):
        target = get_object_or_404(User, pk=user_id)

        if target.pk == request.user.pk:
            return Response(
                {"detail": "You cannot delete your own account."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if target.is_superuser:
            return Response(
                {"detail": "Superuser accounts cannot be deleted here."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        target.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class UserResetPasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminOrSuperuser]

    def post(self, request, user_id):
        target = get_object_or_404(User, pk=user_id)
        new_password = (
            request.data.get("new_password")
            or request.data.get("password")
            or ""
        )

        if len(new_password) < 8:
            return Response(
                {"detail": "Password must be at least 8 characters long."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        target.set_password(new_password)
        target.save()
        return Response({"detail": f"Password updated for {target.username}."})