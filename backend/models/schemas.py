from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from enum import Enum


class BurdenArea(str, Enum):
    """Burden area categories"""
    HEALING = "healing"
    FAMILY = "family"
    SPIRITUAL = "spiritual"
    FINANCIAL = "financial"
    GLOBAL = "global"


class UrgencyLevel(str, Enum):
    """Prayer request urgency levels"""
    DESPERATE = "desperate"
    DEJECTED = "dejected"
    DISAPPOINTED = "disappointed"
    LOW = "low"


class FeelingLevel(str, Enum):
    """Seeker feeling levels (maps to urgency)"""
    LOW = "low"
    DISAPPOINTED = "disappointed"
    DEJECTED = "dejected"
    DESPERATE = "desperate"


class StruggleWith(str, Enum):
    """Who is struggling"""
    SELF = "self"
    SPOUSE = "spouse"
    PARENTS = "parents"
    CHILDREN = "children"
    OTHERS = "others"


# ===== Request/Response Models =====

class UserBase(BaseModel):
    """Base user model"""
    email: Optional[EmailStr] = None
    name: Optional[str] = None


class UserCreate(UserBase):
    """User creation model"""
    id: str  # Clerk user ID


class User(UserBase):
    """User response model"""
    id: str
    created_at: int

    class Config:
        from_attributes = True


class WarriorProfileCreate(BaseModel):
    """Create warrior profile"""
    burden_areas: List[BurdenArea]


class WarriorProfile(BaseModel):
    """Warrior profile response"""
    id: str
    user_id: Optional[str] = None
    burden_areas: List[BurdenArea]
    total_prayers: int = 0
    encouragements_sent: int = 0
    last_active: Optional[int] = None
    created_at: int

    class Config:
        from_attributes = True


class PrayerRequestCreate(BaseModel):
    """Create prayer request (from seeker)"""
    name: Optional[str] = None
    is_anonymous: bool = True
    feeling_level: FeelingLevel
    burden_area: BurdenArea
    struggle_with: StruggleWith
    details: str = Field(..., min_length=50, max_length=500)
    church_name: Optional[str] = None


class PrayerRequestGenerated(BaseModel):
    """AI-generated prayer request preview"""
    original_text: str
    generated_text: str
    burden_area: BurdenArea
    urgency_level: UrgencyLevel
    name: str
    is_anonymous: bool
    church_name: Optional[str] = None


class PrayerRequest(BaseModel):
    """Prayer request response"""
    id: str
    user_id: Optional[str] = None
    name: str
    is_anonymous: bool
    generated_text: str
    burden_area: BurdenArea
    urgency_level: UrgencyLevel
    church_name: Optional[str] = None
    prayer_count: int
    short_code: str
    created_at: int
    updated_at: int

    class Config:
        from_attributes = True


class PrayerRequestDetail(PrayerRequest):
    """Prayer request with encouragements"""
    encouragements: List["Encouragement"] = []


class PrayerLogCreate(BaseModel):
    """Log a prayer"""
    request_id: str
    warrior_id: Optional[str] = None
    session_id: Optional[str] = None


class PrayerLog(BaseModel):
    """Prayer log response"""
    id: str
    warrior_id: Optional[str]
    request_id: str
    session_id: Optional[str]
    prayed_at: int

    class Config:
        from_attributes = True


class EncouragementCreate(BaseModel):
    """Create encouragement"""
    request_id: str
    warrior_id: Optional[str] = None
    warrior_name: str
    message: str = Field(..., min_length=10, max_length=500)


class Encouragement(BaseModel):
    """Encouragement response"""
    id: str
    request_id: str
    warrior_id: Optional[str]
    warrior_name: str
    message: str
    created_at: int

    class Config:
        from_attributes = True


class StatsResponse(BaseModel):
    """Platform statistics"""
    total_prayers_today: int
    active_requests: int
    total_warriors: int
    prayers_this_week: int


class WarriorFeedRequest(BaseModel):
    """Request for warrior's prayer feed"""
    warrior_id: Optional[str] = None
    session_id: Optional[str] = None
    burden_areas: List[BurdenArea]
    limit: int = 10


class WarriorFeedResponse(BaseModel):
    """Warrior prayer feed response"""
    requests: List[PrayerRequest]
    has_more: bool
