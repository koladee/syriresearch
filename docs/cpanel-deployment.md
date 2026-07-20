# cPanel Deployment Guide

This project can run on a cPanel shared server if the hosting account supports **Node.js applications**.

## Requirements

- cPanel with **Setup Node.js App**
- Node.js 20 or newer preferred
- MySQL access
- SSH access is strongly preferred

## 1. Prepare the domain

- Create the target domain or subdomain in cPanel.
- Decide the application URL, for example:
  - `https://app.yourdomain.com`
  - `https://yourdomain.com`

## 2. Create the MySQL database

In cPanel:

1. Open `MySQL Databases`
2. Create a database
3. Create a database user
4. Assign the user to the database with full privileges
5. Note the exact values you will use for:
   - database name
   - database username
   - database password
   - database host

On many shared servers, the MySQL host is `localhost`, but use the value your provider gives you.

## 3. Build the deploy package locally

From your local machine, inside the project root, run:

```bash
npm install
npm run build
npm run package:cpanel
```

This creates:

- `dist-cpanel/`

That folder contains:

- `app.js` in the application root
- a `runtime/` folder containing the production runtime
- runtime dependencies under `runtime/node_modules`
- `runtime/public/`
- `runtime/.next/static/`
- `app.js` for cPanel / Passenger startup

This means you can upload the already-built package instead of running `npm run build` on the server.
If Next.js emits standalone output locally, the package uses that.
If standalone output is not emitted on your machine, the package falls back to the compiled `.next` runtime plus local `node_modules`.

## 4. Upload the build output

Upload the contents of `dist-cpanel/` to your Node.js application directory on the shared server.

Do not upload the full source project if your goal is build-once local deployment.
Do not place a physical `node_modules` folder in the application root because CloudLinux NodeJS Selector reserves that path for its own symlinked environment.

## 5. Create the Node.js app in cPanel

Open `Setup Node.js App` and create the application with values like:

- `Node.js version`: `20.x` or newer if available
- `Application mode`: `Production`
- `Application root`: the folder containing this project
- `Application URL`: your chosen domain or subdomain
- `Application startup file`: `app.js`

The deploy package includes `app.js` so it works with cPanel Passenger's default startup expectations. cPanel's Node.js documentation notes that Passenger looks for `app.js` by default, while Next.js standalone output includes a minimal `server.js`, so this package bridges both expectations cleanly. Sources: [Next.js output docs](https://nextjs.org/docs/app/api-reference/config/next-config-js/output), [cPanel Node.js docs](https://docs.cpanel.net/knowledge-base/web-services/how-to-install-a-node.js-application/).

## 6. Configure environment variables

In the Node.js app environment section, add:

```bash
APP_URL=https://your-domain-or-subdomain
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=your_database_name
MYSQL_USER=your_database_user
MYSQL_PASSWORD=your_database_password
MYSQL_MANAGE_DATABASE=false
CRM_SESSION_SECRET=put-a-long-random-secret-here
CRM_DEFAULT_ADMIN_NAME=SYRI Admin
CRM_DEFAULT_ADMIN_EMAIL=admin@syriresearch.com
CRM_DEFAULT_ADMIN_PASSWORD=ChangeMe@123
MAILGUN_API_KEY=
MAILGUN_DOMAIN=
MAILGUN_FROM_EMAIL=
MAILGUN_FROM_NAME=SYRI Research
MAILGUN_INTERNAL_RECIPIENTS=
MAILGUN_API_BASE_URL=https://api.mailgun.net
```

Notes:

- `APP_URL` must match the live URL.
- `CRM_SESSION_SECRET` should be a long random string.
- Mailgun values can stay empty until you are ready to enable email delivery.
- Because this app packages the production runtime locally, a server-side build is not required.
- The deploy package keeps runtime dependencies inside `runtime/node_modules` so the cPanel application root stays compatible with CloudLinux NodeJS Selector.
- On shared hosting, set `MYSQL_MANAGE_DATABASE=false` because the app user usually cannot create databases through the MySQL system schema.

## 7. Start or restart the Node.js app

In cPanel:

- click `Restart`

or use the terminal controls provided by your host.

## 8. First login

On first boot, the app will:

- create the database if it does not exist
- sync the tables
- seed the default admin user if missing

Default admin login:

- email: `admin@syriresearch.com`
- password: `ChangeMe@123`

Change the password immediately after first login.

## 9. Important shared-hosting notes

- This app depends on long-running Node.js support. If your cPanel plan does not support Node.js apps, this project will not run correctly there.
- When standalone output is available, Next.js includes the files needed for production deployment, while `public` and `.next/static` still need to be copied along with it. This packaging flow already does that for you. Source: [Next.js output docs](https://nextjs.org/docs/app/api-reference/config/next-config-js/output).
- CloudLinux NodeJS Selector expects application-root `node_modules` to be a managed symlink. This package avoids that conflict by keeping the runtime under `runtime/`.
- Because your host is likely Linux and your local machine is Windows, the safest local build is from a Linux-like environment such as WSL. With this current dependency set, the risk is lower because the runtime packages are JavaScript-based, but if a host-specific issue appears, rebuild the package from WSL before re-uploading.
- If your provider forces an older Node version, check compatibility before deployment.
- If the app returns `500` errors, check:
  - Node.js version
  - environment variables
  - MySQL credentials
  - whether the `dist-cpanel` package uploaded completely

## 10. Recommended deployment flow

For repeatable updates:

1. update the source locally
2. run `npm run build`
3. run `npm run package:cpanel`
4. upload the refreshed `dist-cpanel` contents
5. restart the Node.js app

## 11. Optional next step

Before live launch, I recommend we do one more production-hardening pass for:

- cPanel-specific environment validation
- graceful database error reporting
- first-login forced password change
- Mailgun live delivery testing
