# The trial data of staging (docs/van-hanh/du-lieu-thu.md): one sample company, «[MAU] Sàn trải nghiệm». Test data only.
.PHONY: du-lieu-thu

du-lieu-thu: ## Load the trial company for trying every feature; a second run adds nothing (KHO=1 dry run; DB=<database> with DB_PORT, or MIGRATE_DATABASE_URL with DATABASE_URL and DU_LIEU_THU_DU_AN, staging only; DU_LIEU_THU_EMAIL optional)
	@test -n "$(KHO)$(DB)$$MIGRATE_DATABASE_URL" || { echo "cách dùng: make du-lieu-thu KHO=1 | DB=<cơ sở dữ liệu> | MIGRATE_DATABASE_URL cùng DATABASE_URL"; exit 1; }
	DB_PORT=$(DB_PORT) npx tsx --conditions=react-server db/scripts/nap-du-lieu-thu.ts $(if $(KHO),--kho) $(DB)
