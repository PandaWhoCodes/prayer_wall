from fastapi import APIRouter, HTTPException
from typing import Optional
from models.schemas import (
    PrayerRequestCreate,
    PrayerRequestGenerated,
    PrayerRequest,
    BurdenArea,
    UrgencyLevel,
)
from database import db
from services.xai_service import xai_service
from utils.helpers import generate_id, generate_short_code, get_current_timestamp
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/seeker", tags=["Prayer Seeker"])


@router.post("/generate", response_model=PrayerRequestGenerated)
async def generate_prayer_request(request_data: PrayerRequestCreate):
    """
    Generate formatted prayer request using xAI
    Returns preview for user to review before submitting
    """
    try:
        logger.info(f"📥 Received prayer request: is_anonymous={request_data.is_anonymous}, name={request_data.name}")
        generated = await xai_service.generate_prayer_request(request_data)
        logger.info(f"📤 Generated request: is_anonymous={generated.is_anonymous}, name={generated.name}")
        return generated

    except Exception as e:
        logger.error(f"Failed to generate prayer request: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate prayer request")


@router.post("/submit", response_model=PrayerRequest)
async def submit_prayer_request(
    generated: PrayerRequestGenerated,
    user_id: Optional[str] = None,
):
    """
    Submit reviewed prayer request to database
    Creates shareable link and adds to prayer wall
    """
    try:
        request_id = generate_id("req_")
        short_code = generate_short_code()
        current_time = get_current_timestamp()

        # Ensure short_code is unique
        while True:
            existing = await db.fetch_one(
                "SELECT id FROM prayer_requests WHERE short_code = ?",
                [short_code]
            )
            if not existing:
                break
            short_code = generate_short_code()

        await db.execute(
            """
            INSERT INTO prayer_requests (
                id, user_id, name, is_anonymous, original_text, generated_text,
                burden_area, urgency_level, church_name, short_code, created_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
                request_id,
                user_id,
                generated.name,
                1 if generated.is_anonymous else 0,
                generated.original_text,
                generated.generated_text,
                generated.burden_area.value,
                generated.urgency_level.value,
                generated.church_name,
                short_code,
                current_time,
                current_time,
            ]
        )

        # Fetch created request
        request_row = await db.fetch_one(
            "SELECT * FROM prayer_requests WHERE id = ?",
            [request_id]
        )

        return PrayerRequest(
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

    except Exception as e:
        logger.error(f"Failed to submit prayer request: {e}")
        raise HTTPException(status_code=500, detail="Failed to submit prayer request")
