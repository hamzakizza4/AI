from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import httpx
import math

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class PrayerTimesRequest(BaseModel):
    city: str
    country: str
    method: int = 2  # ISNA method by default

class PrayerTimesResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    fajr: str
    sunrise: str
    dhuhr: str
    asr: str
    maghrib: str
    isha: str
    date: dict
    hijri_date: dict

class QiblaRequest(BaseModel):
    latitude: float
    longitude: float

class QiblaResponse(BaseModel):
    direction: float
    latitude: float
    longitude: float

class TasbihCount(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    count: int
    dhikr_type: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TasbihCreate(BaseModel):
    count: int
    dhikr_type: str

class Bookmark(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    surah_number: int
    verse_number: int
    surah_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BookmarkCreate(BaseModel):
    surah_number: int
    verse_number: int
    surah_name: str

# Routes
@api_router.get("/")
async def root():
    return {"message": "Islamic App API"}

@api_router.post("/prayer-times", response_model=PrayerTimesResponse)
async def get_prayer_times(request: PrayerTimesRequest):
    try:
        async with httpx.AsyncClient(follow_redirects=True) as client:
            response = await client.get(
                f"https://api.aladhan.com/v1/timingsByCity",
                params={
                    "city": request.city,
                    "country": request.country,
                    "method": request.method
                }
            )
            data = response.json()
            
            if data.get("code") == 200:
                timings = data["data"]["timings"]
                date_data = data["data"]["date"]
                
                return PrayerTimesResponse(
                    fajr=timings["Fajr"],
                    sunrise=timings["Sunrise"],
                    dhuhr=timings["Dhuhr"],
                    asr=timings["Asr"],
                    maghrib=timings["Maghrib"],
                    isha=timings["Isha"],
                    date=date_data["gregorian"],
                    hijri_date=date_data["hijri"]
                )
            else:
                raise HTTPException(status_code=400, detail="Failed to fetch prayer times")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/qibla", response_model=QiblaResponse)
async def get_qibla_direction(request: QiblaRequest):
    # Kaaba coordinates
    kaaba_lat = 21.4225
    kaaba_lon = 39.8262
    
    # Calculate bearing using Haversine formula
    lat1 = math.radians(request.latitude)
    lat2 = math.radians(kaaba_lat)
    diff_lon = math.radians(kaaba_lon - request.longitude)
    
    x = math.sin(diff_lon) * math.cos(lat2)
    y = math.cos(lat1) * math.sin(lat2) - (math.sin(lat1) * math.cos(lat2) * math.cos(diff_lon))
    
    initial_bearing = math.atan2(x, y)
    initial_bearing = math.degrees(initial_bearing)
    compass_bearing = (initial_bearing + 360) % 360
    
    return QiblaResponse(
        direction=round(compass_bearing, 2),
        latitude=request.latitude,
        longitude=request.longitude
    )

@api_router.get("/quran/chapters")
async def get_quran_chapters():
    try:
        async with httpx.AsyncClient(follow_redirects=True) as client:
            response = await client.get("https://api.quran.com/api/v4/chapters")
            data = response.json()
            return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/quran/verses/{chapter_id}")
async def get_quran_verses(
    chapter_id: int,
    translation: str = Query(default="131", description="Translation ID (131=English Sahih International)")
):
    try:
        async with httpx.AsyncClient(follow_redirects=True, timeout=30.0) as client:
            # Fetch verses with Arabic text
            verses_response = await client.get(
                f"https://api.quran.com/api/v4/verses/by_chapter/{chapter_id}",
                params={
                    "language": "en",
                    "words": "false",
                    "fields": "text_uthmani"
                }
            )
            verses_data = verses_response.json()
            
            # Fetch translations separately
            translations_response = await client.get(
                f"https://api.quran.com/api/v4/verses/by_chapter/{chapter_id}",
                params={
                    "language": "en",
                    "words": "false",
                    "translations": translation
                }
            )
            translations_data = translations_response.json()
            
            # Combine both responses
            verses = []
            if verses_data.get("verses") and translations_data.get("verses"):
                for i in range(len(verses_data["verses"])):
                    verse = verses_data["verses"][i]
                    translation_verse = translations_data["verses"][i] if i < len(translations_data["verses"]) else {}
                    
                    combined_verse = {
                        "id": verse.get("id"),
                        "verse_number": verse.get("verse_number"),
                        "verse_key": verse.get("verse_key"),
                        "text_uthmani": verse.get("text_uthmani", ""),
                        "translations": translation_verse.get("translations", [])
                    }
                    verses.append(combined_verse)
            
            return {"verses": verses}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/tasbih", response_model=TasbihCount)
async def save_tasbih(input: TasbihCreate):
    tasbih_obj = TasbihCount(**input.model_dump())
    doc = tasbih_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    await db.tasbih_counts.insert_one(doc)
    return tasbih_obj

@api_router.get("/tasbih/history", response_model=List[TasbihCount])
async def get_tasbih_history(limit: int = Query(default=50, le=100)):
    counts = await db.tasbih_counts.find({}, {"_id": 0}).sort("timestamp", -1).to_list(limit)
    
    for count in counts:
        if isinstance(count['timestamp'], str):
            count['timestamp'] = datetime.fromisoformat(count['timestamp'])
    
    return counts

@api_router.post("/bookmarks", response_model=Bookmark)
async def create_bookmark(input: BookmarkCreate):
    bookmark_obj = Bookmark(**input.model_dump())
    doc = bookmark_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    await db.bookmarks.insert_one(doc)
    return bookmark_obj

@api_router.get("/bookmarks", response_model=List[Bookmark])
async def get_bookmarks():
    bookmarks = await db.bookmarks.find({}, {"_id": 0}).sort("timestamp", -1).to_list(100)
    
    for bookmark in bookmarks:
        if isinstance(bookmark['timestamp'], str):
            bookmark['timestamp'] = datetime.fromisoformat(bookmark['timestamp'])
    
    return bookmarks

@api_router.delete("/bookmarks/{bookmark_id}")
async def delete_bookmark(bookmark_id: str):
    result = await db.bookmarks.delete_one({"id": bookmark_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Bookmark not found")
    return {"message": "Bookmark deleted"}

@api_router.get("/hadith")
async def get_random_hadith():
    # Using hadith-api.com (free)
    try:
        async with httpx.AsyncClient(follow_redirects=True) as client:
            response = await client.get("https://random-hadith-generator.vercel.app/bukhari/")
            data = response.json()
            return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()