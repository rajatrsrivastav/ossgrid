"""One-time AWS bootstrap. Requires a current personal AWS CLI login."""
import json
import subprocess


def aws(*args):
    result = subprocess.check_output(["aws", "--profile", "personal", "--output", "json", *args])
    return json.loads(result or b"{}")


account = "599128160997"
if aws("sts", "get-caller-identity")["Account"] != account:
    raise SystemExit("Wrong AWS account")
host = "token.actions.githubusercontent.com"
provider = f"arn:aws:iam::{account}:oidc-provider/{host}"
role = "ossgrid-github-deploy"
bucket = f"arn:aws:s3:::ossgrid-static-{account}"
providers = aws("iam", "list-open-id-connect-providers")["OpenIDConnectProviderList"]
if not any(p["Arn"] == provider for p in providers):
    aws("iam", "create-open-id-connect-provider", "--url", "https://" + host,
        "--client-id-list", "sts.amazonaws.com")
elif "sts.amazonaws.com" not in aws("iam", "get-open-id-connect-provider",
                                    "--open-id-connect-provider-arn", provider)["ClientIDList"]:
    raise SystemExit("Existing GitHub provider lacks the STS audience")
trust = {"Version": "2012-10-17", "Statement": [{
    "Effect": "Allow", "Principal": {"Federated": provider},
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {"StringEquals": {
        host + ":aud": "sts.amazonaws.com",
        host + ":sub": "repo:rajatrsrivastav@205837121/ossgrid@1360111731:ref:refs/heads/main",
    }}
}]}
policy = {"Version": "2012-10-17", "Statement": [
    {"Effect": "Allow", "Action": ["s3:ListBucket", "s3:GetBucketPublicAccessBlock"], "Resource": bucket},
    {"Effect": "Allow", "Action": "s3:PutObject", "Resource": bucket + "/*"},
]}
# Refuse to overwrite an existing role.
aws("iam", "create-role", "--role-name", role, "--assume-role-policy-document", json.dumps(trust))
aws("iam", "put-role-policy", "--role-name", role, "--policy-name", "PublishStaticFiles",
    "--policy-document", json.dumps(policy))
