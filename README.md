# toha_coins — local dev instructions

This project is a static front-end with optional server-side persistence for `data.json`.

Quick start (PowerShell):

1) Using Node (recommended):

```powershell
Set-Location 'C:\Users\Lenovo\Desktop\maktab'
# Run the included server (Node.js required)
node server.js
```

Open in browser: http://localhost:8000

The server exposes an API at `/api/data`:
- `GET /api/data` returns `data.json`
- `PUT /api/data` writes `data.json` (used by the front-end when available)

2) Alternative: simple Python static server (no server-side persistence):

```powershell
Set-Location 'C:\Users\Lenovo\Desktop\maktab'
python -m http.server 8000
```

Open: http://localhost:8000

Notes:
- The front-end stores data in `localStorage` under the key `maktabData_v1`. This persists per-browser.
- When `server.js` is running, the front-end will attempt to `PUT` the full JSON to `/api/data` after changes, so `data.json` on disk will be updated.
- To reset browser state and reload from disk:

Open DevTools Console and run:

```javascript
localStorage.removeItem('maktabData_v1'); location.reload();
```

If you get `ERR_CONNECTION_REFUSED`, make sure you started the server (see commands above) and that port 8000 is free. To use a different port, set the `PORT` environment variable before running:

```powershell
$env:PORT = '8080'; node server.js
```

If you want, I can also add an `npm` script and `package.json` to simplify starting the server.
