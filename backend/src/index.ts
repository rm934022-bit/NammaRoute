import { app } from './app.js';

const PORT = Number.parseInt(process.env.PORT || '3000', 10);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`NammaRoute server listening on http://localhost:${PORT} (DEMO DATA mode)`);
});
