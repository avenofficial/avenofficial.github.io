# Aven website

[![Website checks](https://github.com/avenofficial/avenofficial.github.io/actions/workflows/website.yml/badge.svg)](https://github.com/avenofficial/avenofficial.github.io/actions/workflows/website.yml)

[Live site](https://avenofficial.github.io/) · [Downloads](https://avenofficial.github.io/download/) · [Windows source](https://github.com/avendns/aven-dns)

## Preview and verify

Run `python -m http.server 8000 --bind 127.0.0.1` from the repository root and visit http://127.0.0.1:8000/. Root-relative links require an HTTP server.

Run `python .github/check_site.py` with Python 3.10+ to check local references and published download metadata. Use `--offline` to skip GitHub API calls. CI also checks JavaScript syntax on pushes to main, pull requests and Mondays.

## Updating downloads

- Keep binaries on GitHub Releases. Update the home and download pages together.
- Check the Windows version, exact byte count and SHA-256 against the published asset. Verify each installer locally in the file checker.
- Verify ZIP and DMG versions independently for both Mac architectures. Keep their labels accurate when releases differ.
- Test both pages on mobile and desktop. Open the Mac dialog, switch architectures using Back and confirm Escape closes it.
- Keep credentials, private builds, analytics exports and personal data out of this repository.
