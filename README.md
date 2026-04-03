# setup-apkg

GitHub Action to install the [apkg](https://github.com/apkg-ai/cli) CLI for AI package management.

## Usage

### Install packages

```yaml
steps:
  - uses: actions/checkout@v4
  - uses: apkg-ai/setup-apkg@v1
    with:
      apkg-token: ${{ secrets.APKG_TOKEN }}
      run-install: 'true'
```

### Install with frozen lockfile (CI)

```yaml
steps:
  - uses: actions/checkout@v4
  - uses: apkg-ai/setup-apkg@v1
    with:
      apkg-token: ${{ secrets.APKG_TOKEN }}
      run-install: '--frozen-lockfile'
```

### Publish a package

```yaml
steps:
  - uses: actions/checkout@v4
  - uses: apkg-ai/setup-apkg@v1
    with:
      apkg-token: ${{ secrets.APKG_TOKEN }}
      run-publish: 'true'
```

### Just install the CLI

```yaml
steps:
  - uses: apkg-ai/setup-apkg@v1
  - run: apkg --version
  - run: apkg search my-package
```

### Pin a specific version

```yaml
steps:
  - uses: apkg-ai/setup-apkg@v1
    with:
      version: '0.1.1'
```

## Full CI/CD example

```yaml
name: CI
on: [push, pull_request]

jobs:
  install:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: apkg-ai/setup-apkg@v1
        with:
          apkg-token: ${{ secrets.APKG_TOKEN }}
          run-install: '--frozen-lockfile'

  publish:
    if: github.ref == 'refs/heads/main'
    needs: install
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: apkg-ai/setup-apkg@v1
        with:
          apkg-token: ${{ secrets.APKG_TOKEN }}
          run-publish: 'true'
```

## Inputs

| Name | Description | Default |
|------|-------------|---------|
| `version` | Version of apkg to install (e.g. `0.1.1` or `latest`) | `latest` |
| `token` | GitHub token for downloading releases (avoids rate limiting) | `github.token` |
| `apkg-token` | Authentication token for the apkg registry | - |
| `registry` | Override the apkg registry URL | - |
| `run-install` | Run `apkg install` after setup. `true` or flags like `--frozen-lockfile` | `false` |
| `run-publish` | Run `apkg publish` after setup. `true` or flags | `false` |

## Outputs

| Name | Description |
|------|-------------|
| `version` | The version of apkg that was installed |
| `apkg-path` | Path to the installed apkg binary |
| `cache-hit` | Whether the binary was restored from the tool cache |

## Supported runners

| OS | Architecture | Status |
|----|-------------|--------|
| Ubuntu | x64 | Supported |
| Ubuntu | arm64 | Supported |
| macOS | x64 | Supported |
| macOS | arm64 (Apple Silicon) | Supported |
| Windows | x64 | Supported |

## License

MIT
