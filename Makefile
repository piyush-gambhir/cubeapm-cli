
.PHONY: web-dev web-build web-check
web-dev:
	cd web && pnpm dev
web-build:
	cd web && pnpm build
web-check:
	cd web && pnpm run types:check && pnpm build && pnpm run test:search
