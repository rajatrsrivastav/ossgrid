"""Publish the verified export to the private OSSGrid origin. Run from the repo root."""
import os
import hashlib
import mimetypes
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import boto3

subprocess.run(["node", "infra/aws/check.mjs"], check=True)
session = boto3.Session(profile_name=None if os.getenv("GITHUB_ACTIONS") else "personal", region_name="us-east-1")
owner = session.client("sts").get_caller_identity()["Account"]
if owner != "599128160997":
    raise RuntimeError("Unexpected AWS account")
bucket = f"ossgrid-static-{owner}"
s3 = session.client("s3")
target = dict(Bucket=bucket, ExpectedBucketOwner=owner)
settings = s3.get_public_access_block(**target)["PublicAccessBlockConfiguration"]
if len(settings) != 4 or not all(settings.values()):
    raise RuntimeError("All S3 public access blocks must be enabled")
root = Path("aws-output")
files = [p for p in root.rglob("*") if p.is_file()]
if len(files) > 20000 or any(p.is_symlink() for p in root.rglob("*")):
    raise RuntimeError("Unexpected export contents")
existing = {o["Key"]: o["ETag"].strip('"')
            for page in s3.get_paginator("list_objects_v2").paginate(**target)
            for o in page.get("Contents", [])}


def upload(path):
    key = path.relative_to(root).as_posix()
    data = path.read_bytes()
    if existing.get(key) == hashlib.md5(data, usedforsecurity=False).hexdigest():
        return 0
    mime = mimetypes.guess_type(key)[0] or "application/octet-stream"
    if path.name in ("apple-icon", "opengraph-image"):
        mime = "image/png"
    if path.suffix == ".js":
        mime = "application/javascript"
    if path.suffix == ".webmanifest":
        mime = "application/manifest+json"
    cache = ("public,max-age=31536000,immutable" if key.startswith("_next/static/")
             else "public,max-age=0,s-maxage=300,must-revalidate")
    s3.put_object(**target, Key=key, Body=data, ContentType=mime, CacheControl=cache)
    return 1


with ThreadPoolExecutor(max_workers=10) as pool:
    for html in (False, True):
        print("Uploaded", sum(pool.map(upload, [p for p in files if (p.suffix == ".html") == html])))
