# astro-backend (NestJS)

Use the `astro-backend` and `astro-solid` skills for any change here (and `astro-feature-flow` if the app is affected).

- Feature code: `src/modules/<module>/{controllers,services,dto,entities,interfaces,constants,engine,seeds,processors,report}`.
- Cross-cutting only in `src/common`; reusable infrastructure in `src/shared`.
- Controllers thin + Swagger; services own logic and access checks; engine code pure (no DB/HTTP).
- Nested DTO classes before their users; validators whitelist fields — add new fields to the normalizer.
- Vastu behaviour = seed data (json-logic rules, remedies, knowledge) with book `source`; then `npm run seed:vastu` and `npm run export:vastu-app`.
- Entity change → migration. Config via `registerAs` + `@Inject(cfg.KEY)`, never `process.env` in features.
- Verify: `npm run typecheck && npm run build`.
