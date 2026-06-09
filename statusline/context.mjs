import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, basename } from 'path';
import os from 'os';
import { getGitBranch, getCliMemoryMB } from './utils.mjs';
import { getQuotaCache, resolveModelQuota } from './quota.mjs';

export function buildContext(meta, settings) {
  const lang = settings?.ui?.language || 'zh-tw';
  
  let fallbackModel = 'Gemini 3.5 Flash (High)';
  if (meta?.model?.display_name) fallbackModel = meta.model.display_name;
  else if (meta?.model?.id) fallbackModel = meta.model.id;

  const cache = getQuotaCache();
  const modelQuota = resolveModelQuota(cache, fallbackModel);
  
  const contextWindow = meta.context_window || {};
  const conversationId = meta.conversation_id || 'default';
  const ctxCachePath = join(os.homedir(), '.gemini', 'tmp', `ctx_${conversationId}.json`);
  
  let totalInput = contextWindow.total_input_tokens || 0;
  let totalOutput = contextWindow.total_output_tokens || 0;
  let usedPctNum = contextWindow.used_percentage || 0;
  const contextSize = contextWindow.context_window_size || 1048576;
  
  if (totalInput === 0 && totalOutput === 0) {
    try {
      if (existsSync(ctxCachePath)) {
        const cachedCtx = JSON.parse(readFileSync(ctxCachePath, 'utf8'));
        totalInput = cachedCtx.total_input_tokens || 0;
        totalOutput = cachedCtx.total_output_tokens || 0;
        if (cachedCtx.used_percentage) usedPctNum = cachedCtx.used_percentage;
      }
    } catch (e) {}
  } else {
    try {
      mkdirSync(join(os.homedir(), '.gemini', 'tmp'), { recursive: true });
      writeFileSync(ctxCachePath, JSON.stringify({
        total_input_tokens: totalInput,
        total_output_tokens: totalOutput,
        used_percentage: usedPctNum
      }), { encoding: 'utf8' });
    } catch (e) {}
  }
  
  if (contextSize > 0 && totalInput > 0 && !usedPctNum) {
    usedPctNum = (totalInput / contextSize) * 100;
  }

  const gitBranch = getGitBranch(lang);
  const projectName = basename(process.cwd());
  const projectFullPath = process.cwd();

  return {
    meta,
    settings,
    lang,
    fallbackModel,
    modelQuota,
    totalInput,
    totalOutput,
    usedPctNum,
    contextSize,
    gitBranch,
    projectName,
    projectFullPath,
    rssMem: getCliMemoryMB()
  };
}
