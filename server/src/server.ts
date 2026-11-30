import app from './app';
import { startSyncJob } from './jobs/sync.job';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`deplo.ai backend is running on port ${PORT}`);
  if (process.env.ENABLE_SYNC_JOB !== 'false') {
    startSyncJob();
  }
});
