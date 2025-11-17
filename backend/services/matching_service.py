from typing import List, Optional, Set
from database import db
from models.schemas import BurdenArea, PrayerRequest, UrgencyLevel
import logging
import time

logger = logging.getLogger(__name__)


class MatchingService:
    """Service for matching prayer warriors with prayer requests"""

    # Urgency weights for scoring algorithm
    URGENCY_WEIGHTS = {
        UrgencyLevel.DESPERATE: 100,
        UrgencyLevel.DEJECTED: 75,
        UrgencyLevel.DISAPPOINTED: 50,
        UrgencyLevel.LOW: 25,
    }

    async def get_warrior_feed(
        self,
        burden_areas: List[BurdenArea],
        warrior_id: Optional[str] = None,
        session_id: Optional[str] = None,
        limit: int = 10,
    ) -> List[PrayerRequest]:
        """
        Get personalized prayer feed for warrior using hybrid urgency + rotation algorithm

        Algorithm:
        1. First card: URGENT (desperate/dejected + <3 prayers + <24hrs)
        2. Next cards: Balanced rotation (mix recency + low prayer count)
        3. Deduplication: Never show requests already prayed for
        4. Filter: Only burden areas warrior selected
        """

        try:
            # Get already prayed request IDs for this warrior/session
            prayed_ids = await self._get_prayed_request_ids(warrior_id, session_id)

            # Convert burden areas to strings for SQL query
            burden_area_values = [area.value for area in burden_areas]
            placeholders = ",".join(["?" for _ in burden_area_values])

            # Build exclusion clause
            exclusion_clause = ""
            query_params = burden_area_values.copy()

            if prayed_ids:
                exclusion_placeholders = ",".join(["?" for _ in prayed_ids])
                exclusion_clause = f"AND id NOT IN ({exclusion_placeholders})"
                query_params.extend(prayed_ids)

            # Step 1: Try to get ONE urgent request
            current_time = int(time.time())
            day_ago = current_time - (24 * 60 * 60)

            urgent_query = f"""
            SELECT * FROM prayer_requests
            WHERE burden_area IN ({placeholders})
            AND urgency_level IN ('desperate', 'dejected')
            AND prayer_count < 3
            AND created_at > ?
            {exclusion_clause}
            ORDER BY
                CASE urgency_level
                    WHEN 'desperate' THEN 1
                    WHEN 'dejected' THEN 2
                END,
                created_at DESC
            LIMIT 1
            """

            urgent_params = query_params.copy()
            # Insert day_ago after burden_area_values
            urgent_params.insert(len(burden_area_values), day_ago)

            urgent_result = await db.fetch_one(urgent_query, urgent_params)

            results = []
            if urgent_result:
                results.append(self._row_to_prayer_request(urgent_result))
                # Add to prayed_ids to exclude from balanced rotation
                prayed_ids.add(urgent_result["id"])

            # Step 2: Get balanced rotation for remaining slots
            remaining_limit = limit - len(results)
            if remaining_limit > 0:
                balanced_requests = await self._get_balanced_rotation(
                    burden_area_values,
                    prayed_ids,
                    remaining_limit,
                )
                results.extend(balanced_requests)

            logger.info(
                f"Fetched {len(results)} prayer requests for warrior "
                f"(urgent: {1 if urgent_result else 0}, balanced: {len(results) - (1 if urgent_result else 0)})"
            )

            return results

        except Exception as e:
            logger.error(f"Failed to get warrior feed: {e}")
            raise

    async def _get_balanced_rotation(
        self,
        burden_area_values: List[str],
        prayed_ids: Set[str],
        limit: int,
    ) -> List[PrayerRequest]:
        """
        Get balanced rotation of prayer requests

        Algorithm:
        - Mix of low prayer count + recent submissions
        - Score = (100 - prayer_count) + (recency_score)
        - Recency score: newer = higher
        """

        placeholders = ",".join(["?" for _ in burden_area_values])

        exclusion_clause = ""
        query_params = burden_area_values.copy()

        if prayed_ids:
            exclusion_placeholders = ",".join(["?" for _ in prayed_ids])
            exclusion_clause = f"AND id NOT IN ({exclusion_placeholders})"
            query_params.extend(list(prayed_ids))

        # Get max/min timestamps for recency scoring
        bounds_query = """
        SELECT
            MAX(created_at) as max_time,
            MIN(created_at) as min_time
        FROM prayer_requests
        """
        bounds = await db.fetch_one(bounds_query)

        max_time = bounds["max_time"] if bounds else int(time.time())
        min_time = bounds["min_time"] if bounds else max_time - 86400  # Default 1 day range

        time_range = max(max_time - min_time, 1)  # Avoid division by zero

        # Query with scoring
        query = f"""
        SELECT *,
            (100 - MIN(prayer_count, 100)) +
            (((created_at - ?) * 50) / ?) as match_score
        FROM prayer_requests
        WHERE burden_area IN ({placeholders})
        {exclusion_clause}
        ORDER BY match_score DESC
        LIMIT ?
        """

        # Insert min_time and time_range at the beginning of params
        scored_params = [min_time, time_range] + query_params + [limit]

        rows = await db.fetch_all(query, scored_params)

        return [self._row_to_prayer_request(row) for row in rows]

    async def _get_prayed_request_ids(
        self,
        warrior_id: Optional[str],
        session_id: Optional[str],
    ) -> Set[str]:
        """Get set of prayer request IDs already prayed for by this warrior/session"""

        if not warrior_id and not session_id:
            return set()

        query_parts = []
        params = []

        if warrior_id:
            query_parts.append("warrior_id = ?")
            params.append(warrior_id)

        if session_id:
            query_parts.append("session_id = ?")
            params.append(session_id)

        where_clause = " OR ".join(query_parts)

        query = f"""
        SELECT DISTINCT request_id
        FROM prayer_logs
        WHERE {where_clause}
        """

        rows = await db.fetch_all(query, params)
        return {row["request_id"] for row in rows}

    def _row_to_prayer_request(self, row: dict) -> PrayerRequest:
        """Convert database row to PrayerRequest model"""
        return PrayerRequest(
            id=row["id"],
            user_id=row.get("user_id"),
            name=row["name"],
            is_anonymous=bool(row["is_anonymous"]),
            generated_text=row["generated_text"],
            burden_area=BurdenArea(row["burden_area"]),
            urgency_level=UrgencyLevel(row["urgency_level"]),
            church_name=row.get("church_name"),
            prayer_count=row["prayer_count"],
            short_code=row["short_code"],
            created_at=row["created_at"],
            updated_at=row["updated_at"],
        )

    async def should_prompt_encouragement(
        self,
        request: PrayerRequest,
        warrior_id: Optional[str] = None,
    ) -> bool:
        """
        Smart prompt logic: Should we ask warrior to leave encouragement?

        Rules:
        - Request has <5 total prayers, OR
        - Request is marked URGENT (desperate/dejected), OR
        - Warrior has shown past encouragement behavior (>3 sent)
        """

        # Rule 1: Low prayer count
        if request.prayer_count < 5:
            return True

        # Rule 2: Urgent requests always get prompted
        if request.urgency_level in [UrgencyLevel.DESPERATE, UrgencyLevel.DEJECTED]:
            return True

        # Rule 3: Check warrior's past behavior
        if warrior_id:
            query = """
            SELECT encouragements_sent
            FROM warrior_profiles
            WHERE id = ?
            """
            profile = await db.fetch_one(query, [warrior_id])
            if profile and profile["encouragements_sent"] > 3:
                return True

        return False


# Global service instance
matching_service = MatchingService()
