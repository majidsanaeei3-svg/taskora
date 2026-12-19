import { createApp } from './app.js';
import { config } from './config/index.js';

const app = createApp();

app.listen(config.port, config.host, () => {
  console.log(`TASKORA ${config.appVersion} listening on http://${config.host}:${config.port} (${config.env})`);
});
