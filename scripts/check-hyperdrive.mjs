const id = process.env.HYPERDRIVE_ID;

if (!id || !/^[0-9a-f]{32}$/i.test(id) || /^0+$/.test(id)) {
  console.error("Set HYPERDRIVE_ID to the ID of your Cloudflare Hyperdrive configuration.");
  process.exitCode = 1;
}
