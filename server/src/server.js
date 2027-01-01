import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { supabase } from './lib/supabase.js';
import { createCatalog } from './services/catalog.js';
import { createChapa } from './services/chapa.js';
import { createCheckout } from './services/checkout.js';
import { createUsers } from './services/users.js';

const {
  PORT = 4000,
  CLIENT_URL = 'http://localhost:5173',
  SUPABASE_URL,
  CHAPA_SECRET_KEY,
  CHAPA_WEBHOOK_SECRET,
} = process.env;

const dist = fileURLToPath(new URL('../../client/dist', import.meta.url));

const app = createApp({
  staticDir: existsSync(dist) ? dist : undefined,
  supabaseUrl: SUPABASE_URL,
  clientUrl: CLIENT_URL,
  webhookSecret: CHAPA_WEBHOOK_SECRET,
  catalog: createCatalog(supabase),
  users: createUsers(supabase),
  content: supabase,
  checkout:
    CHAPA_SECRET_KEY &&
    createCheckout({ db: supabase, chapa: createChapa(CHAPA_SECRET_KEY), clientUrl: CLIENT_URL }),
});

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));