# GitHub Issues Creation Guide

This script automatically creates GitHub issues from your development notes.

## Prerequisites

1. **Install GitHub CLI**:
   ```bash
   brew install gh
   ```
   
2. **Authenticate with GitHub**:
   ```bash
   gh auth login
   ```
   Follow the prompts to authenticate with your GitHub account.

## Usage

### 1. Preview Issues (Dry Run)
Before creating actual issues, preview what will be created:
```bash
node create-issues.js --dry-run
```

### 2. Create Issues
To actually create the GitHub issues:
```bash
node create-issues.js
```

## What the Script Does

- **Parses your `notes` file** and extracts tasks (lines starting with `*`)
- **Groups issues by sections** (Home Page, Profile page, Token Page, etc.)
- **Creates meaningful titles** with prefixes like "Feature:", "Fix:", "UI:", etc.
- **Assigns appropriate labels** based on content (frontend, backend, bug, enhancement, etc.)
- **Sets priorities** (low for cleanup tasks, medium for features, high for bugs)

## Issue Structure

Each created issue will have:
- **Title**: Meaningful title with category prefix
- **Description**: Full task description from notes
- **Labels**: Automatically assigned based on content and section
- **Section**: Which part of the app it relates to
- **Priority**: Low, medium, or high priority

## Generated Labels

The script automatically adds relevant labels:
- **Section-based**: `home-page`, `profile-page`, `token-page`, `create-page`, `rankings-page`
- **Type-based**: `enhancement`, `bug`, `frontend`, `backend`, `ui`, `api`
- **Feature-based**: `watchlist`, `trading`, `portfolio`, `airdrop`, `cleanup`
- **Priority**: `high-priority` for critical bugs

## Examples

From your notes, these tasks:
```
* fix portfolio value
* add/remove watchlist feature (backend is already implemented)
* use backend for upcoming tokens (it's implemented now)
```

Become these issues:
- **Fix: fix portfolio value** (Labels: bug, portfolio, profile-page)
- **Feature: add/remove watchlist feature** (Labels: enhancement, backend, api, watchlist)
- **Integration: use backend for upcoming tokens** (Labels: enhancement, backend, api, home-page)

## Tips

- Run `--dry-run` first to preview
- Make sure you're in the correct repository directory
- The script reads from the `notes` file in the current directory
- Issues are created in the repository associated with your current directory 