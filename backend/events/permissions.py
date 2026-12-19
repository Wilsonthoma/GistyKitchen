from rest_framework import permissions


def is_admin_user(user) -> bool:
    if not user or not user.is_authenticated:
        return False
    return bool(
        user.is_superuser
        or user.groups.filter(name__iexact="Admin").exists()
    )


def is_staff_or_admin_user(user) -> bool:
    if not user or not user.is_authenticated:
        return False
    return bool(
        is_admin_user(user)
        or user.is_staff
        or user.groups.filter(name__iexact="Staff").exists()
    )


class IsAdminOrStaffReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if not is_staff_or_admin_user(request.user):
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        return is_admin_user(request.user)


class IsAdminOrStaffManualPayment(permissions.BasePermission):
    def has_permission(self, request, view):
        return is_staff_or_admin_user(request.user)