# backend/events/permissions.py
from rest_framework import permissions


class IsAdminOrStaffReadOnly(permissions.BasePermission):
    """
    - Superusers or users in the 'Admin' group have full access.
    - Users in the 'Staff' group can read (GET/HEAD/OPTIONS).
    """

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False

        is_admin = user.is_superuser or user.groups.filter(name="Admin").exists()
        is_staff_role = user.is_staff or user.groups.filter(name="Staff").exists()

        if request.method in permissions.SAFE_METHODS:
            return is_admin or is_staff_role

        return is_admin