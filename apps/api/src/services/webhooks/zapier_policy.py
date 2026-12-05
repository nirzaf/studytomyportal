"""Launch policy for the optional Zapier integration."""

import os

from fastapi import HTTPException, status


_ENABLED_ENV = "LEARNHOUSE_STUDYTOMY_ZAPIER_ENABLED"


def zapier_integrations_enabled() -> bool:
    """Zapier remains off unless an operator explicitly enables the integration."""
    return os.getenv(_ENABLED_ENV, "").strip().lower() == "true"


def require_zapier_integration_enabled() -> None:
    if not zapier_integrations_enabled():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "code": "ZAPIER_DISABLED",
                "message": "Zapier integrations are disabled.",
            },
        )
