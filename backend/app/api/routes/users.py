"""Routes for user directory search (authenticated)."""

from typing import Annotated

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import case, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.core.security import get_current_user
from app.db.session import get_session
from app.models import User
from app.schemas.users import UserSearchRead

router = APIRouter()

Session = Annotated[AsyncSession, Depends(get_session)]
CurrentUser = Annotated[User, Depends(get_current_user)]

_MIN_QUERY_LEN = 2
_RESULT_LIMIT = 10


def _ilike_escape(value: str) -> str:
    """Escape LIKE wildcards so user input is matched literally."""
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


@router.get("/", response_model=list[UserSearchRead], status_code=status.HTTP_200_OK)
async def search_users(
    session: Session,
    current_user: CurrentUser,
    q: Annotated[str, Query(description="Name or email search text")] = "",
) -> list[UserSearchRead]:
    """
    Search registered users by name or email.

    Empty or short queries return an empty list (no full directory dump).
    Results are capped and ordered with prefix matches first.
    """
    del current_user  # auth gate only
    query = q.strip()
    if len(query) < _MIN_QUERY_LEN:
        return []

    escaped = _ilike_escape(query)
    contains = f"%{escaped}%"
    prefix = f"{escaped}%"

    stmt = (
        select(User)
        .where(
            or_(
                User.name.ilike(contains, escape="\\"),
                User.email.ilike(contains, escape="\\"),
            )
        )
        .order_by(
            case(
                (User.name.ilike(prefix, escape="\\"), 0),
                (User.email.ilike(prefix, escape="\\"), 1),
                else_=2,
            ),
            User.name.asc().nulls_last(),
            User.email.asc(),
        )
        .limit(_RESULT_LIMIT)
    )
    result = await session.execute(stmt)
    users = result.scalars().all()
    return [UserSearchRead.model_validate(user) for user in users]
