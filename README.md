# Kaleidoscope

<a href="http://kaleidoscope.andreashechler.com/" target="_blank">Kaleidoscope</a> of smaller and medium-sized projects I built in March and April 2020.

- <a href="http://kaleidoscope.andreashechler.com/audius_search/?scroll=infinitely" target="_blank">Audius Search</a>
- <a href="http://kaleidoscope.andreashechler.com/resizable_panes/" target="_blank">Resizable Panes</a>
- <a href="http://kaleidoscope.andreashechler.com/connect4/" target="_blank">Connect 4</a>
- <a href="http://kaleidoscope.andreashechler.com/kitty_carousel/" target="_blank">Kitty Carousel</a>
- <a href="http://kaleidoscope.andreashechler.com/spiced_homepage/" target="_blank">Spiced Homepage</a>
- <a href="http://kaleidoscope.andreashechler.com/local_storage/" target="_blank">Local Storage</a>
- <a href="http://kaleidoscope.andreashechler.com/JSON_validator/" target="_blank">JSON Validator</a>
- <a href="http://kaleidoscope.andreashechler.com/ticker/" target="_blank">Ticker</a>
- <a href="http://kaleidoscope.andreashechler.com/incremental_search/" target="_blank">Incremental Search</a>

<img src="/public/kaleidoscope.jpg" alt="entry site of kaleidoscope displaying all the medium-sized and smaller projects">

**Tech Stack:** Express handlebars, JavaScript, jQuery, CSS, HTML

## Run locally

No database or server credentials are required: this is a static Express/Handlebars site that serves the projects in `projects/` and reads their descriptions from `data.json`. Audius Search uses its browser-safe read-only API key, configured in that project's `script.js`.

### Prerequisites

- Node.js 22 (see `.nvmrc`; if you use nvm, run `nvm use`).

### 1. Install dependencies

```bash
npm install
```

### 2. Start the app

```bash
npm start
```

Open <http://localhost:8080>. Use `PORT=3000 npm start` to choose another port.

- `/` shows the index of all projects.
- `/<project-directory>/` serves a project directly, for example <http://localhost:8080/connect4/>.
- `/<project-directory>/description` renders its description page.

### Testing

`npm test` starts the app on a random port and uses Node's built-in test runner to check the index, every project page, every description page and the 404 handler.

### Notes

- Some projects load jQuery and Google Fonts from a CDN, so an internet connection is needed for those assets and styles.
- Audius Search calls Audius's full-search API directly. Its read-only API key is safe for browser use; do not put an Audius Bearer Token in the client-side script.
- To add a project, put it in a new folder under `projects/` and add a matching `name`, `directory` and `description` entry to `data.json`.

## Deployment

Pushes to `main` run CI and then deploy to Uberspace with rsync. Pull requests only run CI. To deploy manually, open **Actions → CI → Run workflow** on `main`. The existing `./deploy.sh` still works for a manual deploy from your machine.

### One-time GitHub setup

The workflow needs one repository secret, `UBERSPACE_SSH_KEY`: the private key of an SSH key that can log in to Uberspace.

```bash
# 1. Create a dedicated key without a passphrase (CI cannot type one).
ssh-keygen -t ed25519 -C "github-actions-kaleidoscope" -f ~/.ssh/uberspace_kaleidoscope -N ""

# 2. Allow the public key to log in to Uberspace.
ssh-copy-id -i ~/.ssh/uberspace_kaleidoscope.pub andy@leo.uberspace.de

# 3. Store the private key in this repository.
gh secret set UBERSPACE_SSH_KEY --repo andy-9/kaleidoscope < ~/.ssh/uberspace_kaleidoscope
```

The same key can be used for all three apps: add its public key to Uberspace once, then add the private key as `UBERSPACE_SSH_KEY` in each repository.

The workflow defaults to host `leo.uberspace.de`, user `andy`, port `22`, path `/home/andy/code/kaleidoscope` and supervisor service `kaleidoscope`. Override any of them with repository variables (**Settings → Secrets and variables → Actions → Variables**):

| Variable            | Default                        |
| ------------------- | ------------------------------ |
| `UBERSPACE_HOST`    | `leo.uberspace.de`             |
| `UBERSPACE_USER`    | `andy`                         |
| `UBERSPACE_PORT`    | `22`                           |
| `UBERSPACE_PATH`    | `/home/andy/code/kaleidoscope` |
| `UBERSPACE_SERVICE` | `kaleidoscope`                 |

### Server credentials

None. Kaleidoscope needs no database, API keys or secrets. The optional `.env` file only overrides settings such as `PORT`; `~/code/kaleidoscope/.env` is excluded from deployment and never overwritten.

## License

[![License](http://img.shields.io/:license-mit-blue.svg?style=flat-square)](http://badges.mit-license.org)
