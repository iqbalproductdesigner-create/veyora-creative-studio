import argparse
import mimetypes
import os
from datetime import date, datetime
from pathlib import Path
from urllib.parse import quote, unquote

import requests
from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / ".env")

COLLECTIONS = ("homepage", "settings", "services", "portfolio", "faqs", "categories")


def normalize(value):
    if isinstance(value, ObjectId):
        return str(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, dict):
        return {key: normalize(item) for key, item in value.items() if key != "_id"}
    if isinstance(value, list):
        return [normalize(item) for item in value]
    return value


def content_rows(database):
    rows = []
    for name in COLLECTIONS:
        source = database[name]
        if name == "portfolio" and source.count_documents({}) == 0:
            source = database["portfolios"]
        documents = list(source.find({}).sort("order", 1))
        for document in documents:
            record = normalize(document)
            record_id = record.get("id") or name
            record["id"] = str(record_id)
            rows.append({"id": str(record_id), "collection": name, "data": record})
    return rows


def legacy_object(storage_path, record, supabase_headers, supabase_url, storage_key):
    filename = Path(storage_path).name
    local_file = ROOT / "uploads" / filename
    if local_file.is_file():
        contents = local_file.read_bytes()
    elif os.environ.get("EMERGENT_LLM_KEY"):
        if not storage_key:
            init = requests.post(
                "https://integrations.emergentagent.com/objstore/api/v1/storage/init",
                json={"emergent_key": os.environ["EMERGENT_LLM_KEY"]},
                timeout=30,
            )
            init.raise_for_status()
            storage_key = init.json()["storage_key"]
        response = requests.get(
            "https://integrations.emergentagent.com/objstore/api/v1/storage/objects/" + quote(storage_path, safe="/"),
            headers={"X-Storage-Key": storage_key},
            timeout=60,
        )
        if response.status_code == 403:
            init = requests.post(
                "https://integrations.emergentagent.com/objstore/api/v1/storage/init",
                json={"emergent_key": os.environ["EMERGENT_LLM_KEY"]},
                timeout=30,
            )
            init.raise_for_status()
            storage_key = init.json()["storage_key"]
            response = requests.get(
                "https://integrations.emergentagent.com/objstore/api/v1/storage/objects/" + quote(storage_path, safe="/"),
                headers={"X-Storage-Key": storage_key},
                timeout=60,
            )
        response.raise_for_status()
        contents = response.content
    else:
        return None, storage_key

    content_type = record.get("content_type") or mimetypes.guess_type(filename)[0] or "application/octet-stream"
    object_path = f"uploads/{filename}"
    response = requests.post(
        f"{supabase_url}/storage/v1/object/veyora-images/{quote(object_path, safe='/')}",
        headers={**supabase_headers, "Content-Type": content_type, "x-upsert": "true"},
        data=contents,
        timeout=60,
    )
    response.raise_for_status()
    public_url = f"{supabase_url}/storage/v1/object/public/veyora-images/{quote(object_path, safe='/')}"
    return public_url, storage_key


def replace_legacy_file_urls(value, urls):
    if isinstance(value, dict):
        return {key: replace_legacy_file_urls(item, urls) for key, item in value.items()}
    if isinstance(value, list):
        return [replace_legacy_file_urls(item, urls) for item in value]
    if isinstance(value, str):
        decoded = unquote(value)
        for storage_path, public_url in urls.items():
            if decoded.endswith(storage_path):
                return public_url
    return value


def main():
    parser = argparse.ArgumentParser(description="Copy Veyora CMS records from MongoDB to Supabase.")
    parser.add_argument("--apply", action="store_true", help="Upsert records; without this flag, only show counts.")
    args = parser.parse_args()

    mongo_url = os.environ.get("MONGO_URL")
    db_name = os.environ.get("DB_NAME")
    if not mongo_url or not db_name:
        raise SystemExit("MONGO_URL and DB_NAME must be set in backend/.env.")

    client = MongoClient(mongo_url, serverSelectionTimeoutMS=10000)
    database = client[db_name]
    rows = content_rows(database)
    counts = {name: sum(row["collection"] == name for row in rows) for name in COLLECTIONS}
    print("Mongo content ready: " + ", ".join(f"{name}={count}" for name, count in counts.items()))

    missing_core = [name for name in ("homepage", "settings", "services", "portfolio") if counts[name] == 0]
    if args.apply and missing_core:
        client.close()
        raise SystemExit("Refusing to import without required source content: " + ", ".join(missing_core))

    if not args.apply:
        print("Dry run only. Review counts, then rerun with --apply to upsert into Supabase.")
        client.close()
        return

    supabase_url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    service_role_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not supabase_url or not service_role_key:
        client.close()
        raise SystemExit("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env before using --apply.")

    headers = {
        "apikey": service_role_key,
        "Authorization": f"Bearer {service_role_key}",
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates,return=minimal",
    }
    endpoint = f"{supabase_url}/rest/v1/cms_content?on_conflict=id"
    try:
        image_urls = {}
        failed_images = 0
        storage_key = None
        files = list(database.files.find({"is_deleted": {"$ne": True}}))
        for file_record in files:
            storage_path = file_record.get("storage_path")
            if not storage_path:
                continue
            try:
                public_url, storage_key = legacy_object(storage_path, file_record, headers, supabase_url, storage_key)
                if public_url:
                    image_urls[storage_path] = public_url
                else:
                    failed_images += 1
            except requests.RequestException:
                failed_images += 1
        if failed_images:
            print(f"Warning: {len(image_urls)} legacy images moved; {failed_images} could not be moved and keep their previous URLs.")
        rows = [
            {**row, "data": replace_legacy_file_urls(row["data"], image_urls)}
            for row in rows
        ]
        for start in range(0, len(rows), 100):
            response = requests.post(endpoint, headers=headers, json=rows[start:start + 100], timeout=60)
            response.raise_for_status()
        print(f"Upserted {len(rows)} content rows. No Supabase rows were deleted.")
    finally:
        client.close()


if __name__ == "__main__":
    main()

