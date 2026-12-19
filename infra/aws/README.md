# OSSGrid on private S3 and Cloudflare

Run from the repository root with Node 22.16+, npm, uv and AWS CLI v2.

```sh
npm ci
npm ci --prefix infra/cloudflare
npm run build:aws
node infra/aws/check.mjs
node --test infra/cloudflare/worker.test.mjs
aws login --profile personal
uv run --with 'boto3[crt]==1.45.1' python infra/aws/upload.py
cd infra/cloudflare
npx wrangler deploy
```

The build downloads production fonts and exports to aws-output. The uploader checks public access blocking on the private us-east-1 bucket named ossgrid-static-<account ID>, uploads changed assets before HTML and retains older keys. S3 operations and data transfer out are metered. The Worker manifest restricts the served URLs to the latest build. Give the Worker S3_BUCKET, S3_KEY and S3_SECRET as encrypted secrets using an IAM user with only s3:GetObject on that bucket's objects. Rotate credentials in AWS and Wrangler together. Never use root credentials for the Worker.

Cloudflare handles public TLS and DNS. Route both ossgrid.tech and www.ossgrid.tech to the Worker. Keep all mail and verification records DNS-only. Check both hostnames after activation. The apex redirects to www. The cache lifetime for HTML is five minutes. Static assets under _next/static use immutable caching.

The production footer uses the Cloudflare Worker at /api/views. The SQLite-backed VisitCounter Durable Object stores one aggregate total, seeded once with the 9,764 historical visits. Keep its class and object name stable between deployments. Browser session storage suppresses repeat increments on reload. Static PR previews omit the counter. The static build omits Vercel analytics. Issue availability uses GitHub's public API in the browser and contribution links use the README. The standard Next.js build retains the server features. Rebuild and publish after data changes.
