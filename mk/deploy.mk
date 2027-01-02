# Deploy, smoke check and rollback on Vercel (row moi-truong-thu-va-ban-that; runbook docs/van-hanh/).
# Used by .github/workflows/deploy.yml. ENV=staging|production; variables are read from the environment, never printed.
.PHONY: deploy smoke rollback dat-khoa
ENV ?= staging
DEPLOY_TOOLS := $(dir $(lastword $(MAKEFILE_LIST)))../tools/deploy

deploy: ## Deploy to ENV (staging|production): config, migrations, build, check, then the domain
	node $(DEPLOY_TOOLS)/len-ban.mjs $(ENV)

dat-khoa: ## Set the GitHub environment secrets from the keys you paste (ENV=staging|production, default both; XOAY=1 rotates the generated two)
	node $(DEPLOY_TOOLS)/dat-khoa.mjs $(if $(filter command line environment,$(origin ENV)),$(ENV),all) $(if $(XOAY),--xoay)

smoke: ## Read-only check of ENV's public address (APP_URL)
	node $(DEPLOY_TOOLS)/kiem-nhanh.mjs $(ENV)

rollback: ## List ENV's deployments; with BAN=<id>, point the domain at that deployment and confirm it
	node $(DEPLOY_TOOLS)/lui-ban.mjs $(ENV)

.PHONY: don-anh
# Under tsx with the react-server condition, like tin-rao-doc-lai: the script loads the listings module's server code.
don-anh: ## Purge ENV's photo bytes removed more than 30 days ago, company by company (MIGRATE_DATABASE_URL, DATABASE_URL, SUPABASE_URL, PHOTO_STORE_KEY)
	$(DEPLOY_TOOLS)/../../node_modules/.bin/tsx --tsconfig $(DEPLOY_TOOLS)/../../tsconfig.json --conditions=react-server $(DEPLOY_TOOLS)/don-anh.mjs $(ENV)

.PHONY: don-chu-goc
don-chu-goc: ## Count the original text of imported files past its 30 days on ENV; SAN="<company>" XOA=1 drops it for that company (MIGRATE_DATABASE_URL, and DATABASE_URL to drop)
	$(DEPLOY_TOOLS)/../../node_modules/.bin/tsx --tsconfig $(DEPLOY_TOOLS)/../../tsconfig.json --conditions=react-server $(DEPLOY_TOOLS)/don-chu-goc.mjs $(ENV)

.PHONY: cach-ly-dich sao-luu khoi-phuc-thu
cach-ly-dich: ## Read-only isolation suite on a target (MIGRATE_DATABASE_URL and LOGIN_DB_PASSWORD, or LOGIN_DATABASE_URL; PSQL_DICH optional)
	@LOGIN_DATABASE_URL="$${LOGIN_DATABASE_URL:-$$(node $(DEPLOY_TOOLS)/len-ban.mjs --login-url)}" bash db/scripts/cach-ly-dich.sh

sao-luu: ## Back up MIGRATE_DATABASE_URL to TEP, outside the repo, with TEP.dem row counts
	bash db/scripts/sao-luu.sh $(TEP)

khoi-phuc-thu: ## Restore drill of TEP into a scratch database; prints the line for docs/van-hanh/nhat-ky-khoi-phuc.md
	bash db/scripts/khoi-phuc-thu.sh $(TEP)
