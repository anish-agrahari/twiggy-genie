from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.user import User
from app.schemas.recommendation import RecommendationResponse
from app.services.recommendation_service import get_recommendations

router = APIRouter(
    prefix="/api/recommendations",
    tags=["Recommendations"]
)


@router.get(
    "/",
    response_model=list[RecommendationResponse]
)
def recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_recommendations(db, current_user)