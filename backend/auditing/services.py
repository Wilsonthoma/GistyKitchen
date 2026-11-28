from .models import AuditLog


def record_audit(*, actor, action: str, target_model: str, target_id, details: dict | None = None) -> AuditLog:
    return AuditLog.objects.create(
        actor=actor if getattr(actor, "is_authenticated", False) else None,
        action=action,
        target_model=target_model,
        target_id=str(target_id),
        details=details or {},
    )