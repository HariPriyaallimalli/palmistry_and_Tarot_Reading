from pydantic import BaseModel, Field
from typing import List, Dict, Optional

class LineClarity(BaseModel):
    clarity: str = Field(..., description="Clarity rating (strong, average, faint, broken)")
    length: str = Field(..., description="Length rating (long, medium, short)")
    landmarks: Optional[List[List[float]]] = Field(None, description="2D list of landmark points [[x, y]]")

class PalmLines(BaseModel):
    life_line: LineClarity
    head_line: LineClarity
    heart_line: LineClarity
    fate_line: Optional[LineClarity] = None
    sun_line: Optional[LineClarity] = None

class PalmAnalysisResponse(BaseModel):
    id: Optional[str] = None
    image_id: str
    image_url: str
    hand_type: str = Field(..., description="Air, Earth, Fire, Water element shape classification")
    confidence: float
    detected_lines: PalmLines
    reading: Optional[Dict[str, str]] = None
