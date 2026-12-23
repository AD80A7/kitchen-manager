This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# kitchen-manager

## Deploy to Cloudflare Workers with Supabase

The Worker runs the Next.js application through vinext. Hyperdrive connects it to
the existing Supabase PostgreSQL database. The Prisma schema and existing
migrations are shared with the Node.js deployment.

1. Resume the Supabase project, then open **Connect** and use the PostgreSQL
   **Direct connection** details to create a Hyperdrive configuration in the
   Cloudflare dashboard. Disable Hyperdrive query caching so that reads after an
   edit reflect the committed changes. Keep the connection credentials in
   Hyperdrive.
2. Install dependencies with `npm ci`. In Cloudflare R2, create the
   `kitchen-manager-response-store-cache-bodies` bucket if it does not exist.
   vinext uses it with a Durable Object for cache invalidation. Set
   `HYPERDRIVE_ID` to the ID from the Hyperdrive dashboard and deploy:

   ```sh
   npx cf auth login
   HYPERDRIVE_ID='your-hyperdrive-id' npm run deploy:vinext
   ```

   For CI, set `HYPERDRIVE_ID` in the build environment and use
   `npm run deploy:vinext` as the deploy command. The deployed Worker receives
   the `HYPERDRIVE` binding. It does not require `DATABASE_URL` as a Worker
   secret.
3. Check the Worker URL before switching your domain. Open the dashboard,
   edit a test recipe with ingredients and steps, and verify the changes
   after refreshing. Keep the existing Vercel deployment available during
   the switch. Both deployments use the same database. If the site is
   private, protect the Worker and its previews with Cloudflare Access
   before using it with real data.

Deploying the Worker does not run database migrations. For a local test, start a
separate PostgreSQL database, apply the existing migrations to it, and pass its
connection URL to the local Worker:

```sh
export HYPERDRIVE_LOCAL_URL='postgresql://user:password@127.0.0.1:5432/kitchen_manager_test'
DATABASE_URL="$HYPERDRIVE_LOCAL_URL" npx prisma migrate deploy
npm run dev:vinext
```

You can also run `npm run build:vinext` followed by `npm run start:vinext` in
the same environment to test the production build locally. Keep
`HYPERDRIVE_LOCAL_URL` out of production build settings. The existing
`npm run dev` and `npm run build` scripts continue to use the Node.js setup.
