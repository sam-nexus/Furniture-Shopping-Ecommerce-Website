import { createApp } from './app.js';
import { supabase } from './lib/supabase.js';
import { createCatalog } from './services/catalog.js';
import { createChapa } from './services/chapa.js';
import { createCheckout } from './services/checkout.js';
import { createUsers } from './services/users.js';

const {
  PORT = 4000,
  CLIENT_URL = 'http://localhost:5173',
  CHAPA_SECRET_KEY,
  CHAPA_WEBHOOK_SECRET,
} = process.env;

if (!CHAPA_SECRET_KEY) throw new Error('Add CHAPA_SECRET_KEY to server/.env');

const app = createApp({
  clientUrl: CLIENT_URL,
  webhookSecret: CHAPA_WEBHOOK_SECRET,
  catalog: createCatalog(supabase),
  users: createUsers(supabase),
  checkout: createCheckout({
    db: supabase,
    chapa: createChapa(CHAPA_SECRET_KEY),
    clientUrl: CLIENT_URL,
  }),
});

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));