# ProjectEZ Embed Proxy

A local website viewer with a small reverse-proxy backend. It is designed for domains you own or are authorized to access.

## What it does

- A browser-style embed viewer with URL bar, back, forward, reload, and fullscreen.
- Sends page and supported asset requests through the local Node server.
- Rewrites common HTML and CSS asset links so they use the local proxy.
- Restricts requests to an explicit hostname allowlist.
- Binds the server to `127.0.0.1` so it is not exposed to your network by default.

**Important:** this is not a universal bypass. It does not defeat login requirements, paywalls, school/work network controls, CAPTCHAs, or a site's anti-embedding security policy. Some complex websites may not work because they rely on advanced JavaScript, service workers, WebSockets, or strict content-security policies. Only add domains you control or have permission to proxy.

## 1. Install Node.js

Install Node.js 20 or newer from [nodejs.org](https://nodejs.org/). On a Chromebook, use a Linux development environment if available.

## 2. Download this repository

Download the repository ZIP from GitHub and extract it, or clone it:

```bash
git clone https://github.com/hackedby456/projectez.git
cd projectez
```

## 3. Install dependencies

In the project folder, run:

```bash
npm install
```

## 4. Configure the allowed domains

Create a file named `.env` in the project folder. Add only hostnames you own or are authorized to access:

```env
ALLOWED_HOSTS=example.com,www.example.com
PORT=8787
```

Do not include `https://`, paths, or wildcards. Separate multiple hostnames with commas. The server checks the hostname on every request and redirect.

## 5. Start the proxy

Set the environment variables and start the server.

**macOS / Linux / Chromebook Linux:**

```bash
ALLOWED_HOSTS=example.com,www.example.com npm start
```

**Windows PowerShell:**

```powershell
$env:ALLOWED_HOSTS="example.com,www.example.com"
npm start
```

Keep that terminal window open. You should see:

```
ProjectEZ is running at http://localhost:8787
Allowed hosts: example.com, www.example.com
```

## 6. Open the website

Open **http://localhost:8787** in Chrome. Paste a URL whose hostname is in your allowlist, then press **Load page**.

![ProjectEZ viewer preview](docs/images/viewer-preview.svg)

## How requests flow

![Local proxy architecture](docs/images/proxy-flow.svg)

1. Your browser opens the local viewer.
2. The viewer sends the requested URL to the local Node server.
3. The server checks the hostname against your allowlist and rejects private-network addresses.
4. The server fetches the page and rewrites common HTML/CSS asset URLs through the same local proxy.
5. The viewer displays the response in its frame.

## Troubleshooting

- **“Host is not allowlisted”** — add the exact hostname to `ALLOWED_HOSTS`, then restart the server.
- **“No allowed hosts configured”** — create the `.env` file or set the environment variable in your terminal.
- **Blank page / site refuses to display** — the site may use a strict Content Security Policy or other anti-embedding controls. This project intentionally does not remove those protections.
- **Some buttons or login flows do not work** — this lightweight proxy does not proxy every JavaScript API, WebSocket, or authenticated browser session.
- **Port already in use** — set `PORT=8788` and open `http://localhost:8788`.

## Security notes

- The server listens only on localhost.
- Only explicitly allowlisted hostnames are accepted.
- Private and reserved IP address resolutions are rejected.
- Redirects are rechecked and limited to five hops.
- Only GET and HEAD requests are supported.
- No browser cookies or authorization headers are forwarded to upstream sites.

Do not deploy this as a public open proxy.