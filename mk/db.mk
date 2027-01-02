# Disposable Postgres for one work lane. Never holds real data.
DB_LANE ?= main
DB_PORT ?= 5560
DB_NAME := onehub-inventory-db-$(DB_LANE)
.PHONY: db-up db-down db-login db-sample ci-db ci-db-chia-phan bai-do tin-rao-doc-lai nap-danh-muc nap-du-an-vnre e2e-ban-dung

db-up: ## Start this lane's Postgres (DB_LANE, DB_PORT)
	docker run -d --rm --name $(DB_NAME) -e POSTGRES_PASSWORD=local-only -p 127.0.0.1:$(DB_PORT):5432 postgres:16
	until docker exec $(DB_NAME) pg_isready -U postgres -q; do sleep 1; done
	@echo "owner (migrations, fixtures): postgres://postgres:local-only@127.0.0.1:$(DB_PORT)/postgres"
	@echo "DATABASE_URL=postgres://quy_hang_login:local-only@127.0.0.1:$(DB_PORT)/<database>  (after migrations: make db-login)"

db-login: ## Let the app's login role quy_hang_login sign in on this lane's container (password local-only; row 7c)
	docker exec $(DB_NAME) psql -U postgres -v ON_ERROR_STOP=1 -qc "alter role quy_hang_login password 'local-only'"

db-sample: ## Load the sample inventory into DB=<database> on this lane (migrated first): [Sàn thử local], dev@example.test
	@test -n "$(DB)" || { echo "cách dùng: make db-sample DB=<cơ sở dữ liệu>"; exit 1; }
	DB_PORT=$(DB_PORT) npx tsx db/scripts/nap-mau-dev.ts $(DB)

tin-rao-doc-lai: ## After row 3h: older imports' kept unit attributes become own values from a file; an import read is marked, so a run again changes nothing (DB=<database>, or MIGRATE_DATABASE_URL with DATABASE_URL)
	@test -n "$(DB)$$MIGRATE_DATABASE_URL" || { echo "cách dùng: make tin-rao-doc-lai DB=<cơ sở dữ liệu>, hoặc MIGRATE_DATABASE_URL"; exit 1; }
	DB_PORT=$(DB_PORT) npx tsx --conditions=react-server db/scripts/doc-lai-tep.ts $(DB)

# Row NT-G: reads only db/danh-muc/ (the MAU low-rise sample lives in tests/fixtures/danh-muc/ and never goes this way).
# Under tsx with the react-server condition, like tin-rao-doc-lai: the match pass loads the company layer's server code.
nap-danh-muc: ## Load the public catalog files of db/danh-muc/ as the owner, then match pending units that have a project (DB=<database>, or MIGRATE_DATABASE_URL with DATABASE_URL)
	@test -n "$(DB)$$MIGRATE_DATABASE_URL" || { echo "cách dùng: make nap-danh-muc DB=<cơ sở dữ liệu>, hoặc MIGRATE_DATABASE_URL cùng DATABASE_URL"; exit 1; }
	DB=$(DB) DB_PORT=$(DB_PORT) npx tsx --conditions=react-server db/scripts/nap-danh-muc.ts db/danh-muc

# Row DT-11 (decision 0091): the key VNRE_API_KEY comes from the environment, never from the command line.
nap-du-an-vnre: ## Load VNRE's project list into the shared catalog as the owner (DB=<database>, or MIGRATE_DATABASE_URL with DATABASE_URL; NHAN_GIAM=1 accepts a much shorter list)
	@test -n "$(DB)$$MIGRATE_DATABASE_URL" || { echo "cách dùng: make nap-du-an-vnre DB=<cơ sở dữ liệu> [NHAN_GIAM=1], hoặc MIGRATE_DATABASE_URL cùng DATABASE_URL"; exit 1; }
	DB=$(DB) DB_PORT=$(DB_PORT) npx tsx --conditions=react-server db/scripts/nap-du-an-vnre.ts $(if $(filter 1,$(NHAN_GIAM)),--nhan-giam)

db-down: ## Stop and remove this lane's Postgres
	docker rm -f -v $(DB_NAME)

ci-db: ## Everything CI runs on a database, in one command (row 1s): DB_PORT (default 5432), BUOC, CI_DB_CONTAINER
	bash db/scripts/ci-db.sh $(BUOC)

ci-db-chia-phan: ## What ci-db runs, split into CI's sixteen parts on this machine (row 1z): CHIA_PHAN_CUNG_LUC (1-3, default 2), DB_PORT, DB_LANE, CI_DB_CONTAINER, CI_DB_OUT
	DB_LANE=$(DB_LANE) bash db/scripts/ci-db-chia-phan.sh

bai-do: ## Run again on this lane only the red tests of one e2e-db run (row 1w): RUN=<run id|folder>, IN=1 prints them; DB_PORT, CI_DB_CONTAINER
	bash db/scripts/bai-do.sh "$(RUN)" $(if $(IN),--in)

e2e-ban-dung: ## Browser tests that need a production build, on this lane's Postgres (DB_LANE, DB_PORT; make db-up first); THEM passes arguments to Playwright
	DB_LANE=$(DB_LANE) DB_PORT=$(DB_PORT) bash tests/e2e-ban-dung/chay.sh $(THEM)
