# The measures of wave 1 «Bỏ Sheet» per company (roadmap row 20): read only, numbers only. tools/so-do/so-do.mjs
.PHONY: so-do

so-do: ## Print the wave-1 measures per company, read only (DB=<database> with DB_PORT, or MIGRATE_DATABASE_URL; TU=, DEN= as YYYY-MM-DD in Vietnam time; JSON=1)
	@DB='$(DB)' DB_PORT='$(DB_PORT)' TU='$(TU)' DEN='$(DEN)' JSON='$(JSON)' node tools/so-do/so-do.mjs
