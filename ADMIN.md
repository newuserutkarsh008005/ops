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

## Deploying on Render Free

Render Free web services have an ephemeral filesystem. Set up a PostgreSQL database (for example, a free Neon project) and add its connection string as `DATABASE_URL` in the Render service's Environment settings. When `DATABASE_URL` is present, Prisma stores photo metadata, trash, activity, and the changed admin password in PostgreSQL; Cloudinary continues storing the image files. Without `DATABASE_URL`, the app uses local JSON files, which Render may clear on restarts or deploys.

For the Render web service, use the repository root, build command `npm install && npx prisma migrate deploy`, and start command `npm start`. Add `DATABASE_URL`, `CLOUDINARY_URL`, and a strong `ADMIN_PASSWORD` as environment variables in Render. Do not commit `.env` or paste these values into GitHub.

To keep this app on the free plan, choose Render's Free compute and a free PostgreSQL tier. Free services can spin down while idle, and the first request after that can take about a minute. Back up the database and Cloudinary account separately.
