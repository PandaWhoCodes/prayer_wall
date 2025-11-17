from fastapi import APIRouter, HTTPException, Cookie
from typing import Optional
from models.schemas import (
    WarriorProfile,
    WarriorProfileCreate,
    WarriorFeedRequest,
    WarriorFeedResponse,
    PrayerLogCreate,
    EncouragementCreate,
    Encouragement,
)
from database import db
from services.matching_service import matching_service
from utils.helpers import generate_id, get_current_timestamp
from config import settings
import logging
import json

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/warrior", tags=["Prayer Warrior"])


@router.post("/profile", response_model=WarriorProfile)
async def create_warrior_profile(
    profile_data: WarriorProfileCreate,
    user_id: Optional[str] = None,
    session_id: Optional[str] = Cookie(None, alias=settings.SESSION_COOKIE_NAME),
):
    """
    Create warrior profile (called after onboarding)
    Can be for authenticated user or anonymous session
    """
    try:
        profile_id = generate_id("warrior_")
        burden_areas_json = json.dumps([area.value for area in profile_data.burden_areas])
        current_time = get_current_timestamp()

        await db.execute(
            """
            INSERT INTO warrior_profiles (id, user_id, burden_areas, last_active, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            [profile_id, user_id, burden_areas_json, current_time, current_time]
        )

        # Fetch created profile
        profile_row = await db.fetch_one(
            "SELECT * FROM warrior_profiles WHERE id = ?",
            [profile_id]
        )

        return WarriorProfile(
            id=profile_row["id"],
            user_id=profile_row.get("user_id"),
            burden_areas=json.loads(profile_row["burden_areas"]),
            total_prayers=profile_row["total_prayers"],
            encouragements_sent=profile_row["encouragements_sent"],
            last_active=profile_row["last_active"],
            created_at=profile_row["created_at"],
        )

    except Exception as e:
        logger.error(f"Failed to create warrior profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to create profile")


@router.post("/feed", response_model=WarriorFeedResponse)
async def get_prayer_feed(
    feed_request: WarriorFeedRequest,
):
    """
    Get personalized prayer feed for warrior
    Uses hybrid urgency + rotation algorithm
    """
    try:
        requests = await matching_service.get_warrior_feed(
            burden_areas=feed_request.burden_areas,
            warrior_id=feed_request.warrior_id,
            session_id=feed_request.session_id,
            limit=feed_request.limit,
        )

        has_more = len(requests) >= feed_request.limit

        return WarriorFeedResponse(
            requests=requests,
            has_more=has_more,
        )

    except Exception as e:
        logger.error(f"Failed to get prayer feed: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch prayer feed")


@router.post("/pray")
async def log_prayer(prayer_log: PrayerLogCreate):
    """
    Log that warrior prayed for a request
    Increments prayer counter and checks for encouragement prompt
    """
    try:
        log_id = generate_id("prayer_")
        current_time = get_current_timestamp()

        # Insert prayer log
        await db.execute(
            """
            INSERT INTO prayer_logs (id, warrior_id, request_id, session_id, prayed_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            [log_id, prayer_log.warrior_id, prayer_log.request_id, prayer_log.session_id, current_time]
        )

        # Increment prayer count on request
        await db.execute(
            """
            UPDATE prayer_requests
            SET prayer_count = prayer_count + 1, updated_at = ?
            WHERE id = ?
            """,
            [current_time, prayer_log.request_id]
        )

        # Update warrior profile stats if authenticated
        if prayer_log.warrior_id:
            await db.execute(
                """
                UPDATE warrior_profiles
                SET total_prayers = total_prayers + 1, last_active = ?
                WHERE id = ?
                """,
                [current_time, prayer_log.warrior_id]
            )

        # Fetch updated request for encouragement check
        request_row = await db.fetch_one(
            "SELECT * FROM prayer_requests WHERE id = ?",
            [prayer_log.request_id]
        )

        from models.schemas import PrayerRequest, BurdenArea, UrgencyLevel

        prayer_request = PrayerRequest(
            id=request_row["id"],
            user_id=request_row.get("user_id"),
            name=request_row["name"],
            is_anonymous=bool(request_row["is_anonymous"]),
            generated_text=request_row["generated_text"],
            burden_area=BurdenArea(request_row["burden_area"]),
            urgency_level=UrgencyLevel(request_row["urgency_level"]),
            church_name=request_row.get("church_name"),
            prayer_count=request_row["prayer_count"],
            short_code=request_row["short_code"],
            created_at=request_row["created_at"],
            updated_at=request_row["updated_at"],
        )

        # Check if we should prompt for encouragement
        should_prompt = await matching_service.should_prompt_encouragement(
            prayer_request,
            prayer_log.warrior_id,
        )

        return {
            "success": True,
            "prayer_count": prayer_request.prayer_count,
            "should_prompt_encouragement": should_prompt,
        }

    except Exception as e:
        logger.error(f"Failed to log prayer: {e}")
        raise HTTPException(status_code=500, detail="Failed to log prayer")


@router.post("/encouragement", response_model=Encouragement)
async def send_encouragement(encouragement: EncouragementCreate):
    """Send encouragement message to prayer seeker"""
    try:
        enc_id = generate_id("enc_")
        current_time = get_current_timestamp()

        await db.execute(
            """
            INSERT INTO encouragements (id, request_id, warrior_id, warrior_name, message, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            [
                enc_id,
                encouragement.request_id,
                encouragement.warrior_id,
                encouragement.warrior_name,
                encouragement.message,
                current_time,
            ]
        )

        # Update warrior encouragement count if authenticated
        if encouragement.warrior_id:
            await db.execute(
                """
                UPDATE warrior_profiles
                SET encouragements_sent = encouragements_sent + 1
                WHERE id = ?
                """,
                [encouragement.warrior_id]
            )

        # Fetch created encouragement
        enc_row = await db.fetch_one(
            "SELECT * FROM encouragements WHERE id = ?",
            [enc_id]
        )

        return Encouragement(
            id=enc_row["id"],
            request_id=enc_row["request_id"],
            warrior_id=enc_row.get("warrior_id"),
            warrior_name=enc_row["warrior_name"],
            message=enc_row["message"],
            created_at=enc_row["created_at"],
        )

    except Exception as e:
        logger.error(f"Failed to send encouragement: {e}")
        raise HTTPException(status_code=500, detail="Failed to send encouragement")


@router.get("/profile/{warrior_id}", response_model=WarriorProfile)
async def get_warrior_profile(warrior_id: str):
    """Get warrior profile by ID"""
    try:
        profile_row = await db.fetch_one(
            "SELECT * FROM warrior_profiles WHERE id = ?",
            [warrior_id]
        )

        if not profile_row:
            raise HTTPException(status_code=404, detail="Profile not found")

        return WarriorProfile(
            id=profile_row["id"],
            user_id=profile_row.get("user_id"),
            burden_areas=json.loads(profile_row["burden_areas"]),
            total_prayers=profile_row["total_prayers"],
            encouragements_sent=profile_row["encouragements_sent"],
            last_active=profile_row["last_active"],
            created_at=profile_row["created_at"],
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get warrior profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch profile")
