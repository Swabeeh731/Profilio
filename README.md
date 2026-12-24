# Muhammed Swabeeh TS Portfolio — source update

## Changes in this update
- Added an image-file upload control to Admin → Photos.
- Supports JPG, PNG, WEBP and GIF files up to 2 MB each.
- Shows a preview before adding the photo.
- Uploaded images render in the public gallery and full-screen viewer; existing delete controls remain available.
- Admin → Texts already contains editable fields for the site's headings, labels, descriptions, contact details and footer.

## Important deployment notes
This upload is a React/TypeScript source export, not a complete standalone website project. It contains no `package.json`, build configuration, or server implementation for the `actions` API used by the app. The app still calls that API to save settings, photos, projects, skills and messages. Therefore, the archive alone cannot be deployed as a working persistent Vercel site, and this source-only update does not make the browser-side admin login secure.

The uploaded photo is stored as a data URL in the gallery record. Your existing `actions` backend must accept and persist the `image` string field; for a production site, move image bytes to durable object storage (such as Vercel Blob) and save the resulting URL in the record. Do not put admin credentials in client-side source code.

## About npm
`npm` is a development/build tool, not code visitors see on the website. This project uses React and TypeScript, so npm (or an equivalent package manager) is required to install dependencies and build it. Removing npm commands does not remove npm from the website; it only affects how the project is built/deployed.
