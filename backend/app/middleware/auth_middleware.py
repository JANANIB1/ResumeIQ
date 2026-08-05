import logging

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase import create_client, Client

from app.config import get_settings

logger = logging.getLogger(__name__)
security = HTTPBearer()
settings = get_settings()

# Anon-key client — used only for auth.get_user() token verification.
# This is intentionally separate from the service-role client in
# supabase_service.py which handles all database operations.
_auth_client: Client = create_client(
    settings.supabase_url,
    settings.supabase_anon_key,
)


def verify_token(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> object:
    """
    Verify a Supabase Bearer token by calling supabase.auth.get_user().
    Compatible with Supabase JWT Signing Keys (ES256) as well as legacy
    HS256-signed tokens — verification is delegated entirely to Supabase,
    so no local key material or algorithm is configured here.

    Returns the Supabase User object on success.
    Raises HTTP 401 on any failure (invalid, expired, malformed, or revoked).
    """
    token = credentials.credentials
    try:
        response = _auth_client.auth.get_user(token)
    except Exception as e:
        logger.warning("Supabase token verification error: %s", str(e))
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if response is None or response.user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not verify authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return response.user


def get_current_user_id(user: object = Depends(verify_token)) -> str:
    """
    Extract and return the authenticated user's UUID from the verified
    Supabase user object returned by verify_token (user.user.id).
    """
    user_id = getattr(user, "id", None)
    if not user_id:
        logger.error("Supabase user object missing id field: %s", user)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authenticated user has no identity.",
        )
    return str(user_id)