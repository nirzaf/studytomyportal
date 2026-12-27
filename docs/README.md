<p align="center">
  <img alt="Studytomy" src="public/studytomy-logo.png" width="600" />
</p>

<p align="center">
  <strong>Studytomy Portal Documentation</strong>
</p>

<p align="center">
  Documentation for the Studytomy Portal codebase. Product-specific engineering evidence is under <code>docs/studytomy/</code>.
</p>

<p align="center">
  <a href="../README.md">Studytomy Portal repository</a>
</p>

---

For the maintained Studytomy Portal rather than the documentation app itself, see the [Studytomy documentation index](studytomy/README.md) and [release notes](studytomy/RELEASE-NOTES.md).

[Workspace architecture](studytomy/ARCHITECTURE.md) · [Implementation dashboard](studytomy/12-project-status/README.md) · [Documentation inventory](studytomy/INVENTORY.md)

## Local Development

This site lives under `docs/` in the Studytomy monorepo. Run commands from that directory. For the LMS runtime rather than this documentation site, follow the [root README](../README.md) and [local-only guidance](../LOCAL-ONLY.md).

**Prerequisites:** [Bun](https://bun.sh) 1.5.0 and Node 26.13.0 for CI parity.

```bash
# Clone the monorepo and move into the docs app
git clone https://github.com/nirzaf/studytomyportal.git
cd studytomyportal/docs

# Install dependencies
bun install --frozen-lockfile

# Start the dev server
bun dev
```

The site will be available at `http://localhost:3000` if the port is free. Run `bun run test:snippets` to check the tutorial and `bun run build` to verify the complete MDX site. For offline builds, the API reference can use the committed OpenAPI snapshot.

## Project Structure

```
content/          # MDX documentation pages
  getting-started/
  platform/
  self-hosting/
  developers/
  enterprise/
  guides/
  cli/
app/              # Next.js App Router
components/       # React components
public/           # Static assets
scripts/          # Build scripts
```

## Built With

- [Next.js](https://nextjs.org)
- Fumadocs Core `16.18.1` and MDX `15.5.0` (declared in [package.json](package.json))
- [Tailwind CSS](https://tailwindcss.com)

## License

See the repository [LICENSE](../LICENSE) (AGPL-3.0) and retain applicable third-party notices. This directory has no separate `LICENSE` file; do not infer a separate MIT grant from this README.
