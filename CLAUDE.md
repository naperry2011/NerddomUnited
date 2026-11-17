# Nerddom United: project rules

## Git

This project overrides the global "never run git commands" rule in one way:

- Claude may commit and push to `origin` when Perry asks for it in the conversation. Each ask covers that one commit and push, not later ones.
- Without an ask, Claude does not commit or push. Claude says when there is finished, verified work worth committing.
- Before every commit, check the staged file list and confirm `.env.local` and any other secret file is not in it.
- No force pushes, no history rewrites, no branch deletion unless Perry asks for that specifically.

## Database

- Supabase changes are written as SQL files in `supabase/migrations/`. Perry runs them in the Supabase SQL Editor.
- Only the publishable key is used in this repo. No secret key in code, in `.env.local`, or in a deployment.
