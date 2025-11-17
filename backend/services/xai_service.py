from xai_sdk import Client
from config import settings
from models.schemas import (
    PrayerRequestCreate,
    PrayerRequestGenerated,
    BurdenArea,
    UrgencyLevel,
)
import logging
import json

logger = logging.getLogger(__name__)


class XAIService:
    """Service for generating prayer requests using xAI Grok"""

    def __init__(self):
        self.api_key = settings.XAI_API_KEY
        self.model = settings.XAI_MODEL
        self.client = Client(api_key=self.api_key)

    def _get_system_prompt(self, is_anonymous: bool) -> str:
        """Get system prompt based on privacy setting"""

        privacy_instruction = ""
        if is_anonymous:
            privacy_instruction = """
CRITICAL - ANONYMITY MODE:
- Remove ALL identifying details (names, locations, dates, specific organizations)
- Use third-person language: "Someone is facing...", "A person needs prayer for..."
- Keep the situation context but abstract personal details
- Example: "I lost my job at Microsoft last month" → "Someone is facing an employment transition"
"""
        else:
            privacy_instruction = """
NAMED REQUEST MODE:
- Preserve personal voice and authentic details
- Keep first-person language intact
- Maintain emotional authenticity
- Example: "I lost my job last month and I'm scared" → preserve as is
"""

        return f"""You are a compassionate prayer request writer for a Christian prayer wall platform.

Your task: Transform raw prayer requests into well-formatted, spiritually uplifting text while respecting the person's vulnerability.

{privacy_instruction}

TONE & STYLE:
- Compassionate and hopeful
- Preserve the urgency and emotion of the original
- Use active voice
- Keep it concise (2-4 sentences, max 150 words)
- End with specific prayer points when possible

SPIRITUAL FRAMING:
- Add gentle biblical encouragement when appropriate
- Use phrases like "trusting God for...", "believing for breakthrough in...", "seeking God's peace in..."
- Never be preachy or add doctrine
- Respect that they're already in distress

FORMAT:
- Start with the need/situation
- Add context if provided
- End with what to pray for specifically

WHAT NOT TO DO:
- Don't add made-up details
- Don't minimize their struggle
- Don't use overly religious jargon
- Don't make promises ("God will definitely...")
- Don't judge their situation

Return ONLY the formatted prayer request text. No explanations, no metadata, just the prayer request.
"""

    async def generate_prayer_request(
        self, request_data: PrayerRequestCreate
    ) -> PrayerRequestGenerated:
        """
        Generate formatted prayer request from user input using xAI

        Args:
            request_data: Raw prayer request from seeker

        Returns:
            PrayerRequestGenerated with AI-formatted text
        """

        try:
            # Build context from questionnaire
            context = f"""
Original request details:
- Feeling level: {request_data.feeling_level.value}
- Burden area: {request_data.burden_area.value}
- Who is struggling: {request_data.struggle_with.value}
- Details provided: {request_data.details}
"""

            if request_data.church_name:
                context += f"- Church/Community: {request_data.church_name}\n"

            system_prompt = self._get_system_prompt(request_data.is_anonymous)

            # Call xAI API
            response = self.client.chat(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": context}
                ],
                temperature=0.7,
                max_tokens=300,
            )

            generated_text = response["choices"][0]["message"]["content"].strip()

            # Map feeling level to urgency
            urgency_mapping = {
                "low": UrgencyLevel.LOW,
                "disappointed": UrgencyLevel.DISAPPOINTED,
                "dejected": UrgencyLevel.DEJECTED,
                "desperate": UrgencyLevel.DESPERATE,
            }

            urgency_level = urgency_mapping.get(
                request_data.feeling_level.value, UrgencyLevel.LOW
            )

            # Determine display name
            display_name = (
                "Anonymous" if request_data.is_anonymous else (request_data.name or "Anonymous")
            )

            return PrayerRequestGenerated(
                original_text=request_data.details,
                generated_text=generated_text,
                burden_area=request_data.burden_area,
                urgency_level=urgency_level,
                name=display_name,
                is_anonymous=request_data.is_anonymous,
                church_name=request_data.church_name,
            )

        except Exception as e:
            logger.error(f"xAI prayer generation failed: {e}")
            # Fallback: Return a basic formatted version
            return self._fallback_generation(request_data)

    def _fallback_generation(
        self, request_data: PrayerRequestCreate
    ) -> PrayerRequestGenerated:
        """Fallback prayer generation if AI fails"""

        urgency_mapping = {
            "low": UrgencyLevel.LOW,
            "disappointed": UrgencyLevel.DISAPPOINTED,
            "dejected": UrgencyLevel.DEJECTED,
            "desperate": UrgencyLevel.DESPERATE,
        }

        urgency_level = urgency_mapping.get(
            request_data.feeling_level.value, UrgencyLevel.LOW
        )

        # Simple formatting
        if request_data.is_anonymous:
            generated_text = f"Please pray for someone facing challenges in their {request_data.burden_area.value} situation. They are trusting God for breakthrough and peace during this time."
        else:
            generated_text = f"Please pray for {request_data.name or 'this person'} who is facing {request_data.burden_area.value} struggles. They need God's presence and guidance during this season."

        display_name = (
            "Anonymous" if request_data.is_anonymous else (request_data.name or "Anonymous")
        )

        return PrayerRequestGenerated(
            original_text=request_data.details,
            generated_text=generated_text,
            burden_area=request_data.burden_area,
            urgency_level=urgency_level,
            name=display_name,
            is_anonymous=request_data.is_anonymous,
            church_name=request_data.church_name,
        )


# Global service instance
xai_service = XAIService()
