# The «paths of a signed record» guard on the lane's machine. CI runs it only in the `gate` job, with the kit fetched by
# tag; a lane that did not run it before pushing met it red after the signature (2026-12-12, three times).
# `kiem-vung` is the gate job's command, and fails without a kit. `kiem-vung-khi-co-kit` is the one in `make check`:
# it skips, loudly, on a machine with no acceptance-gate install (CI's `check-quick` has none; `gate` has it).
KIEM_VUNG := _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
CHECK_TARGETS += kiem-vung-khi-co-kit
.PHONY: kiem-vung kiem-vung-khi-co-kit

kiem-vung: ## Check that every signed record declares paths that point at real files (what the gate job of CI runs; needs the acceptance-gate kit)
	@node $(KIEM_VUNG)

kiem-vung-khi-co-kit:
	@if [ -n "$$CLAUDE_PLUGIN_ROOT" ] || [ -n "$$(node tools/kit-root.mjs)" ]; then node $(KIEM_VUNG); else echo "kiem-vung: bỏ qua — máy này không có gói acceptance-gate; chạy make kiem-vung ở máy có gói (job gate của CI vẫn chạy nó)"; fi
