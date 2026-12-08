# Deferred: Terraform and deploy (for feat/resilience)

Moved out of `feat/foundation` on 8 December 2026 because Imad said: "I don't want to deploy it yet. That's at the end stage." No AWS resources and no deploy workflow are created before `feat/resilience`. When that branch starts, its plan takes this task as written, re-checking every version and SHA against the 7-day rule. The CI `infra` job (`terraform fmt -check`, `init -backend=false`, `validate`) is added in the same branch.

### Task: Terraform and deploy workflow

**Files:**
- Create: `infra/versions.tf`, `infra/backend.tf`, `infra/main.tf`, `infra/iam.tf`, `infra/budget.tf`, `infra/variables.tf`, `infra/outputs.tf`, `infra/.terraform.lock.hcl`, `infra/backend.hcl.example`, `infra/README.md`, `.github/workflows/deploy.yml`

- [ ] **Step 1:** `versions.tf`: `required_version = ">= 1.10"`, AWS provider pinned to the newest release at least 7 days old, plus an aliased `us-east-1` provider. `backend.tf`: partial `s3` backend with `key = "portfolio/terraform.tfstate"`, `use_lockfile = true`, `encrypt = true`; bucket and region come from the git-ignored `backend.hcl`.
- [ ] **Step 2:** `main.tf`: private bucket with all public access blocked, `BucketOwnerEnforced`, SSE-S3 and versioning; Origin Access Control (`sigv4`, always); bucket policy allowing only `cloudfront.amazonaws.com` with `AWS:SourceArn` equal to the distribution; distribution with `default_root_object = "index.html"`, `redirect-to-https`, HTTP/2 and HTTP/3, `PriceClass_100`, the managed `CachingOptimized` policy, and a response headers policy carrying exactly the four headers and the CSP string from DESIGN 9.
- [ ] **Step 3:** `iam.tf`: `data "aws_iam_openid_connect_provider"` for `token.actions.githubusercontent.com` (made by hand); role trusted only for `sub = "repo:imadk07/portfolio:ref:refs/heads/main"` and `aud = "sts.amazonaws.com"`; inline policy allowing `s3:ListBucket` on the bucket, `s3:PutObject` and `s3:DeleteObject` on its objects, and `cloudfront:CreateInvalidation` on the distribution, nothing else. `budget.tf`: a $1 monthly cost budget emailing `var.budget_email` (default `0x3mad.ai@gmail.com`) at 80% actual and 100% forecast. Outputs: bucket name, distribution id, distribution domain, role ARN.
- [ ] **Step 4:** Validate: `terraform -chdir=infra init -backend=false && terraform -chdir=infra validate && terraform fmt -check -recursive infra`. Expected: "Success! The configuration is valid." Commit the generated `.terraform.lock.hcl`.
- [ ] **Step 5:** `deploy.yml`: on push to `main` and `workflow_dispatch`; job-level `if: vars.AWS_ROLE_ARN != ''`; permissions `id-token: write`, `contents: read`; steps: checkout, Node, `npm ci`, build, `aws-actions/configure-aws-credentials` pinned by SHA with `role-to-assume: ${{ vars.AWS_ROLE_ARN }}`, `aws s3 sync dist s3://$S3_BUCKET --delete` with `public, max-age=31536000, immutable` for `assets/` and `no-cache` for `index.html`, an invalidation of `/*`, then the N10 smoke test: `curl -sSI https://$SITE_DOMAIN/` shows 200 and all four security headers, and `curl -sI http://$SITE_DOMAIN/` shows a 301 to HTTPS.
- [ ] **Step 6:** `infra/README.md`: the one-time manual steps (state bucket, OIDC provider, `terraform apply`, setting `AWS_ROLE_ARN`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID` and `SITE_DOMAIN` as repository variables) with the exact commands.
- [ ] **Step 7:** Commit `feat(infra): add Terraform for S3, CloudFront, OIDC deploy role and budget, plus deploy workflow`.

## Custom domain (later)

Imad will buy a domain later, from a registrar not yet chosen. Nothing is built or bought now. When it happens:

- Request an ACM certificate in `us-east-1` (CloudFront only reads certificates from there), with DNS validation records added at the registrar.
- Add the domain to the CloudFront distribution as an `aliases` entry, with `viewer_certificate` using that certificate (`ssl_support_method = "sni-only"`, `minimum_protocol_version = "TLSv1.2_2021"`).
- DNS: a CNAME for `www` at the registrar. For the apex, use the registrar's ALIAS or ANAME record, or make Route 53 the DNS host.
- Add a Terraform variable `domain_name` defaulting to `null`, so the plain CloudFront domain keeps working until then.
- Update the N10 smoke test and the CSP to the new origin.
