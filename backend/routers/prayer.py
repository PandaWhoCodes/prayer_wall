from fastapi import APIRouter, HTTPException
from typing import List
from models.schemas import (
    PrayerRequestDetail,
    PrayerRequest,
    Encouragement,
    StatsResponse,
    BurdenArea,
    UrgencyLevel,
)
from database import db
from utils.helpers import is_today, is_this_week
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/prayer", tags=["Prayer Requests"])


@router.get("/stats", response_model=StatsResponse)
async def get_platform_stats():
    """
    Get platform-wide statistics for landing page
    """
    try:
        # Get all prayer logs
        all_logs = await db.fetch_all("SELECT prayed_at FROM prayer_logs")

        # Count today's prayers
        prayers_today = sum(1 for log in all_logs if is_today(log["prayed_at"]))

        # Count this week's prayers
        prayers_this_week = sum(1 for log in all_logs if is_this_week(log["prayed_at"]))

        # Get active requests (prayer_count < 50 as threshold for "active")
        active_requests_result = await db.fetch_one(
            "SELECT COUNT(*) as count FROM prayer_requests WHERE prayer_count < 50"
        )
        active_requests = active_requests_result["count"] if active_requests_result else 0

        # Get total warriors
        total_warriors_result = await db.fetch_one(
            "SELECT COUNT(*) as count FROM warrior_profiles"
        )
        total_warriors = total_warriors_result["count"] if total_warriors_result else 0

        return StatsResponse(
            total_prayers_today=prayers_today,
            active_requests=active_requests,
            total_warriors=total_warriors,
            prayers_this_week=prayers_this_week,
        )

    except Exception as e:
        logger.error(f"Failed to get platform stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch statistics")


@router.get("/{short_code}", response_model=PrayerRequestDetail)
async def get_prayer_request_by_code(short_code: str):
    """
    Get public prayer request page by short code
    Used for shareable links
    """
    try:
        # Fetch prayer request
        request_row = await db.fetch_one(
            "SELECT * FROM prayer_requests WHERE short_code = ?",
            [short_code]
        )

        if not request_row:
            raise HTTPException(status_code=404, detail="Prayer request not found")

        # Fetch encouragements
        enc_rows = await db.fetch_all(
            """
            SELECT * FROM encouragements
            WHERE request_id = ?
            ORDER BY created_at DESC
            """,
            [request_row["id"]]
        )

        encouragements = [
            Encouragement(
                id=row["id"],
                request_id=row["request_id"],
                warrior_id=row.get("warrior_id"),
                warrior_name=row["warrior_name"],
                message=row["message"],
                created_at=row["created_at"],
            )
            for row in enc_rows
        ]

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

        return PrayerRequestDetail(
            **prayer_request.model_dump(),
            encouragements=encouragements,
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get prayer request: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch prayer request")
