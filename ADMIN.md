# Photo manager

The photo panel is served at `/admin` by the Node server. Uploaded JPG, PNG, and WebP files are stored in your Cloudinary account and appear in the page 2 carousel. They do not get added to the separate School Moments section. The photo index is kept in `uploads/photos.json`.

The panel supports multi-photo uploads, centered crop presets, captions, albums, scheduled publishing, search, single and bulk carousel ordering, and a live carousel preview. Uploads go to Cloudinary; photos scheduled for the future stay hidden from the public carousel until their publish time. The storage bar shows used and remaining bytes when Cloudinary reports a storage limit. If the plan reports a shared credits allowance instead, it shows remaining credits separately and still reports stored bytes. If the API does not include the storage limit, set `CLOUDINARY_STORAGE_LIMIT_BYTES` in `.env` to your account's byte limit.

Deleting a photo moves it to Trash first. Restore it from there, or permanently delete it from Cloudinary. The Activity tab records recent admin actions. The Storage card reads Cloudinary usage when available and otherwise estimates storage from saved upload sizes. Use Change password in the header to set a new admin password; it requires at least 10 characters and signs out active sessions.

Photo metadata, trash, and activity are stored under `uploads/` and excluded from Git. Back up that folder's JSON files with the site data.

The local `.env` file is already configured and excluded from Git. Start the server with Node's environment file support:

```sh
node --env-file=.env server.mjs
```

Open `http://localhost:4173/admin`. Set `PORT` to change the port. Admin sessions are held in server memory and expire when the server restarts. Host the server behind HTTPS before using it publicly.

## Deploying the Node app

Railway is a simple fit for this project because it runs the Node server and supports persistent volumes. Connect the GitHub repository, use `npm start`, attach a volume mounted at `/data`, and set `DATA_DIR=/data`. Add `CLOUDINARY_URL` and a strong `ADMIN_PASSWORD` as Railway service variables; do not commit `.env`. This keeps photo metadata, trash, activity, and the changed admin password across deploys. The app can also run on another Node host if it provides persistent storage at `DATA_DIR`.
