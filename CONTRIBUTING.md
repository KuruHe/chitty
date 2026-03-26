# Contributing to Chitty

Thanks for contributing to Chitty.

## Development Workflow

1. Create a feature branch from `main`.
2. Keep commits focused and clearly named.
3. Run validation before opening a pull request:

```bash
npm run check
npm run build
```

## Branch Naming

Use descriptive branch names such as:

- `feature/screenshot-flow`
- `feature/overlay-ui`
- `fix/openai-error-handling`
- `docs/repository-polish`

## Pull Requests

Please include:

- a concise summary of the change
- testing notes
- screenshots or recordings for UI changes
- any platform-specific caveats

## Code Style

- Keep modules small and focused
- Prefer clear names over clever abstractions
- Preserve the existing folder boundaries:
  - `src/main`
  - `src/renderer`
  - `src/services`
  - `src/shared`

## Security

- Do not commit `.env`
- Do not hardcode API keys or secrets
- Do not add features that bypass OS permissions or security prompts
