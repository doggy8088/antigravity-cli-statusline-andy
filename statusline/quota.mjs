import { readFileSync, existsSync } from 'fs';
import { spawn } from 'child_process';
import { join, dirname } from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import { normalizeModelName } from './utils.mjs';

export function updateQuotaCacheInBackground() {
  try {
    const currentDir = dirname(fileURLToPath(import.meta.url));
    const relativeUpdater = join(currentDir, '..', 'fetch-local-quota.mjs');
    const globalUpdater = join(os.homedir(), '.gemini', 'antigravity-cli', 'fetch-local-quota.mjs');
    const updaterScript = existsSync(relativeUpdater) ? relativeUpdater : globalUpdater;

    if (existsSync(updaterScript)) {
      spawn('node', [updaterScript], {
        env: { ...process.env, DISABLE_QUOTA_HOOK: '1' },
        stdio: 'ignore',
        detached: true,
        windowsHide: true
      }).unref();
    }
  } catch (e) {}
}

export function getQuotaCache() {
  const cachePath = join(os.homedir(), '.gemini', 'tmp', 'real_quota_cache.json');
  let cache = null;
  let needUpdate = true;
  
  try {
    if (existsSync(cachePath)) {
      cache = JSON.parse(readFileSync(cachePath, 'utf8'));
      if (Date.now() - (cache.updatedAt || 0) < 30000) needUpdate = false;
    }
  } catch (e) {}

  if (needUpdate) {
    updateQuotaCacheInBackground();
  }
  return cache;
}

export function resolveModelQuota(cache, fallbackModel) {
  const normModel = normalizeModelName(fallbackModel);
  let modelQuota = null;
  if (cache && cache.models) {
    // 第一優先：完全匹配
    if (cache.models[normModel]) {
      modelQuota = cache.models[normModel];
    } else {
      // 第二優先：子字串模糊匹配
      for (const k in cache.models) {
        if (normModel.includes(k) || k.includes(normModel)) {
          modelQuota = cache.models[k];
          break;
        }
      }
    }
    // 第三優先：同族群（family）匹配
    if (!modelQuota) {
      const families = ['claude', 'gemini', 'gpt'];
      const modelFamily = families.find(f => normModel.includes(f));
      if (modelFamily) {
        for (const k in cache.models) {
          if (k.includes(modelFamily)) {
            if (!modelQuota || cache.models[k].remaining_percentage < modelQuota.remaining_percentage) {
              modelQuota = cache.models[k];
            }
          }
        }
      }
    }
  }
  
  // 若所有策略均無法匹配，使用快取中所有模型的最低額度
  if (!modelQuota && cache && cache.models) {
    const allKeys = Object.keys(cache.models);
    if (allKeys.length > 0) {
      modelQuota = allKeys.reduce((min, k) =>
        cache.models[k].remaining_percentage < min.remaining_percentage ? cache.models[k] : min
      , cache.models[allKeys[0]]);
    }
  }
  
  return modelQuota || { remaining_percentage: 100, refreshes_in: '' };
}
