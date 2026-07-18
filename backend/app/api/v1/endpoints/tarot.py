import random
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api import dependencies
from app.core.database import get_db
from app.models.user import User, UserProfile
from app.schemas.readings_schema import CardDrawRequest, CardDrawResponse, CardDetail
from app.ml.tarot_data import TAROT_DECK

router = APIRouter()

# Map spread names to required card counts
SPREAD_COUNTS = {
    "Single Card Reading": 1,
    "Three Card Reading": 3,
    "Relationship Spread": 4,
    "Career Spread": 4,
    "Celtic Cross Spread": 10,
    "Life Path Spread": 5
}

@router.post("/draw", response_model=CardDrawResponse)
def draw_tarot_cards(
    request: CardDrawRequest,
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    spread_name = request.spread_name
    if spread_name not in SPREAD_COUNTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported spread layout. Supported spreads: {list(SPREAD_COUNTS.keys())}"
        )

    num_cards = SPREAD_COUNTS[spread_name]

    # Securely shuffle a copy of the deck
    shuffled_deck = list(TAROT_DECK)
    random.shuffle(shuffled_deck)

    drawn_cards = []
    for i in range(num_cards):
        card = shuffled_deck[i]
        is_upright = random.choice([True, False])
        meaning = card["upright"] if is_upright else card["reversed"]

        drawn_cards.append(
            CardDetail(
                card_id=card["card_id"],
                name=card["name"],
                position=i + 1,
                meaning=meaning,
                is_upright=is_upright
            )
        )

    return CardDrawResponse(
        spread_name=spread_name,
        cards_drawn=drawn_cards
    )


@router.post("/generate-reading", status_code=status.HTTP_201_CREATED)
def generate_tarot_reading(
    request: CardDrawResponse,
    current_user: User = Depends(dependencies.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate an AI tarot reading from the drawn cards and save to DB.
    This is the tarot-ONLY reading path (no palm data required).
    """
    from app.ml.nlp_chains import ai_chain
    from app.models.reading import ReadingSession, ReadingType

    # Fetch user profile for personalizing the reading
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    profile_data = {
        "name": profile.full_name if profile else "Seeker",
        "age_group": profile.age_group if profile else None,
        "gender": profile.gender if profile else None,
        "occupation": profile.occupation if profile else None,
        "relationship_status": profile.relationship_status if profile else None,
        "main_concern": profile.main_concern if profile else "personal guidance",
        "goals": profile.spiritual_goals if profile else []
    }

    tarot_data = {
        "spread_name": request.spread_name,
        "cards_drawn": [card.model_dump() for card in request.cards_drawn]
    }

    try:
        insights = ai_chain.generate_tarot_reading(tarot_data, profile_data)

        session = ReadingSession(
            user_id=current_user.id,
            reading_type=ReadingType.TAROT,
            tarot_data=tarot_data,
            generated_insights=insights
        )
        db.add(session)
        db.commit()
        db.refresh(session)

        return {
            "id": str(session.id),
            "reading_type": session.reading_type,
            "tarot_data": session.tarot_data,
            "generated_insights": session.generated_insights,
            "created_at": session.created_at.isoformat()
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate tarot reading: {str(e)}"
        )
