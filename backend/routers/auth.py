from fastapi import APIRouter, HTTPException, Header, Cookie, Response
from typing import Optional
from models.schemas import User, UserCreate
from database import db
from utils.helpers import get_session_id, generate_id
from config import settings
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Authentication"])


async def get_current_user(
    authorization: Optional[str] = Header(None),
) -> Optional[dict]:
    """
    Get current user from Clerk JWT token
    For MVP, we'll implement a simplified version
    In production, verify JWT signature with Clerk's public key
    """
    if not authorization:
        return None

    # TODO: Implement full Clerk JWT verification
    # For now, we'll trust the frontend's user object
    return None


async def get_or_create_session(
    session_id: Optional[str] = Cookie(None, alias=settings.SESSION_COOKIE_NAME),
) -> str:
    """Get existing session or create new anonymous session"""
    if session_id:
        return session_id
    return get_session_id()


@router.post("/users", response_model=User)
async def create_user(user_data: UserCreate):
    """
    Create or update user from Clerk webhook or frontend
    Called when user signs up via Clerk
    """
    try:
        # Check if user exists
        existing = await db.fetch_one(
            "SELECT * FROM users WHERE id = ?",
            [user_data.id]
        )

        if existing:
            # Update existing user
            await db.execute(
                """
                UPDATE users
                SET email = ?, name = ?
                WHERE id = ?
                """,
                [user_data.email, user_data.name, user_data.id]
            )
        else:
            # Create new user
            await db.execute(
                """
                INSERT INTO users (id, email, name)
                VALUES (?, ?, ?)
                """,
                [user_data.id, user_data.email, user_data.name]
            )

        # Fetch and return user
        user_row = await db.fetch_one(
            "SELECT * FROM users WHERE id = ?",
            [user_data.id]
        )

        return User(
            id=user_row["id"],
            email=user_row["email"],
            name=user_row["name"],
            created_at=user_row["created_at"],
        )

    except Exception as e:
        logger.error(f"Failed to create/update user: {e}")
        raise HTTPException(status_code=500, detail="Failed to create user")


@router.get("/session")
async def get_session(response: Response):
    """
    Get or create anonymous session
    Sets session cookie for anonymous users
    """
    session_id = get_session_id()

    response.set_cookie(
        key=settings.SESSION_COOKIE_NAME,
        value=session_id,
        httponly=True,
        max_age=30 * 24 * 60 * 60,  # 30 days
        samesite="lax",
    )

    return {"session_id": session_id}


@router.post("/logout")
async def logout(response: Response):
    """Clear session cookie"""
    response.delete_cookie(key=settings.SESSION_COOKIE_NAME)
    return {"message": "Logged out successfully"}
