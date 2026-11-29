import os
from copy import deepcopy
from typing import Any, Dict, List, Optional

from pymongo import MongoClient
from pymongo.errors import PyMongoError


class DatabaseService:
    """Optional MongoDB persistence with transparent in-memory session fallback."""

    def __init__(self) -> None:
        self.mongo_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
        self.db_name = os.getenv("MONGODB_DB_NAME", "resumeiq")
        self._client: Optional[MongoClient] = None
        self._collection = None
        self._connected = False
        self._status_message = "Not initialized"
        self._memory_store: List[Dict[str, Any]] = []
        self._raw_text_cache: Dict[str, str] = {}

    def connect(self) -> None:
        """Attempt non-blocking MongoDB connection; fall back gracefully if unavailable."""
        try:
            client = MongoClient(self.mongo_uri, serverSelectionTimeoutMS=1500, connectTimeoutMS=1500)
            client.admin.command("ping")
            db = client[self.db_name]
            self._client = client
            self._collection = db["analyses"]
            self._connected = True
            self._status_message = f"Connected to MongoDB ({self.db_name})"
        except Exception as exc:
            self._client = None
            self._collection = None
            self._connected = False
            self._status_message = f"MongoDB unavailable ({type(exc).__name__}); using in-memory session storage"

    def status(self) -> Dict[str, Any]:
        return {
            "connected": self._connected,
            "mode": "mongodb" if self._connected else "in-memory",
            "message": self._status_message,
        }

    def cache_raw_text(self, resume_id: str, raw_text: str, file_name: str) -> None:
        """Store extracted text in memory during session without saving original binary file."""
        self._raw_text_cache[resume_id] = raw_text
        if len(self._raw_text_cache) > 50:
            oldest_key = next(iter(self._raw_text_cache))
            if oldest_key != resume_id:
                self._raw_text_cache.pop(oldest_key, None)

    def get_raw_text(self, resume_id: str) -> str:
        return self._raw_text_cache.get(resume_id, "")

    def save_analysis(self, record: Dict[str, Any]) -> str:
        """Save analysis metadata/scores/skills (never raw binary file) to MongoDB or memory."""
        sanitized = deepcopy(record)
        # Keep memory store updated regardless so instant lookups stay fast
        self._memory_store = [item for item in self._memory_store if item.get("resume_id") != sanitized.get("resume_id")]
        self._memory_store.insert(0, sanitized)
        self._memory_store = self._memory_store[:50]

        if self._connected and self._collection is not None:
            try:
                mongo_doc = deepcopy(sanitized)
                mongo_doc.pop("raw_text", None)  # Avoid storing full raw text if unnecessary; keep metadata/scores
                self._collection.update_one(
                    {"resume_id": mongo_doc["resume_id"]},
                    {"$set": mongo_doc},
                    upsert=True,
                )
                return "mongodb"
            except PyMongoError:
                self._connected = False
                self._status_message = "MongoDB write failed; fell back to in-memory session storage"

        return "in-memory"

    def update_job_match(self, resume_id: str, job_match: Dict[str, Any]) -> None:
        """Attach job match results to an existing analysis record."""
        for item in self._memory_store:
            if item.get("resume_id") == resume_id:
                item["job_match"] = deepcopy(job_match)
                break

        if self._connected and self._collection is not None:
            try:
                self._collection.update_one(
                    {"resume_id": resume_id},
                    {"$set": {"job_match": job_match}},
                )
            except PyMongoError:
                self._connected = False

    def get_by_id(self, resume_id: str) -> Optional[Dict[str, Any]]:
        for item in self._memory_store:
            if item.get("resume_id") == resume_id:
                return deepcopy(item)
        if self._connected and self._collection is not None:
            try:
                doc = self._collection.find_one({"resume_id": resume_id}, {"_id": 0})
                if doc:
                    return doc
            except PyMongoError:
                self._connected = False
        return None

    def delete_analysis(self, resume_id: str) -> bool:
        """Delete a resume analysis record from memory cache, session history, and MongoDB."""
        removed = False
        self._raw_text_cache.pop(resume_id, None)

        before_len = len(self._memory_store)
        self._memory_store = [item for item in self._memory_store if item.get("resume_id") != resume_id]
        if len(self._memory_store) < before_len:
            removed = True

        if self._connected and self._collection is not None:
            try:
                res = self._collection.delete_one({"resume_id": resume_id})
                if res.deleted_count > 0:
                    removed = True
            except PyMongoError:
                self._connected = False

        return removed

    def get_history(self, limit: int = 25) -> List[Dict[str, Any]]:
        """Retrieve recent analysis history from MongoDB or in-memory fallback."""
        if self._connected and self._collection is not None:
            try:
                cursor = self._collection.find({}, {"_id": 0}).sort("created_at", -1).limit(limit)
                docs = list(cursor)
                if docs:
                    return docs
            except PyMongoError:
                self._connected = False

        return deepcopy(self._memory_store[:limit])


db_service = DatabaseService()
