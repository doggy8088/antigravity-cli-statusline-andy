import { BOLD, RESET, GREEN, getModelColor, getColorByPercentage } from './colors.mjs';
import { formatTokens } from './utils.mjs';

export const fieldsRegistry = {
  'project-path': {
    render(ctx) {
      const { projectName } = ctx;
      return {
        'zh-tw': `專案: ${BOLD}${projectName}${RESET}`,
        'us': `Project: ${BOLD}${projectName}${RESET}`,
        'jp': `プロジェクト: ${BOLD}${projectName}${RESET}`
      }[ctx.lang] || `Project: ${BOLD}${projectName}${RESET}`;
    }
  },
  'git-branch': {
    render(ctx) {
      const { gitBranch } = ctx;
      return {
        'zh-tw': `分支: ${BOLD}${gitBranch}${RESET}`,
        'us': `Git: ${BOLD}${gitBranch}${RESET}`,
        'jp': `Gitブランチ: ${BOLD}${gitBranch}${RESET}`
      }[ctx.lang] || `Git: ${BOLD}${gitBranch}${RESET}`;
    }
  },
  'model-name': {
    render(ctx) {
      const { fallbackModel } = ctx;
      return {
        'zh-tw': `模型: ${getModelColor(fallbackModel)}${BOLD}${fallbackModel}${RESET}`,
        'us': `Model: ${getModelColor(fallbackModel)}${BOLD}${fallbackModel}${RESET}`,
        'jp': `モデル: ${getModelColor(fallbackModel)}${BOLD}${fallbackModel}${RESET}`
      }[ctx.lang] || `Model: ${getModelColor(fallbackModel)}${BOLD}${fallbackModel}${RESET}`;
    }
  },
  'quota': {
    render(ctx) {
      const { modelQuota } = ctx;
      const quotaPct = modelQuota.remaining_percentage;
      const quotaColor = getColorByPercentage(quotaPct);
      const quotaVal = `${Math.round(quotaPct)}%`;
      return {
        'zh-tw': `API 可用額度: ${quotaColor}${quotaVal}${RESET}`,
        'us': `API Available: ${quotaColor}${quotaVal}${RESET}`,
        'jp': `API 利用可能枠: ${quotaColor}${quotaVal}${RESET}`
      }[ctx.lang] || `API Available: ${quotaColor}${quotaVal}${RESET}`;
    }
  },
  'context-used': {
    render(ctx) {
      const { usedPctNum } = ctx;
      const remainCtx = Math.max(0, 100 - usedPctNum);
      const contextColor = getColorByPercentage(remainCtx);
      const usedPct = `${usedPctNum.toFixed(1)}%`;
      return {
        'zh-tw': `Context: ${contextColor}${usedPct}${RESET}`,
        'us': `Context: ${contextColor}${usedPct}${RESET}`,
        'jp': `コンテキスト: ${contextColor}${usedPct}${RESET}`
      }[ctx.lang] || `Context: ${contextColor}${usedPct}${RESET}`;
    }
  },
  'memory-usage': {
    render(ctx) {
      const { rssMem } = ctx;
      const memUsage = `${rssMem}MB`;
      return {
        'zh-tw': `記憶體: ${memUsage}`,
        'us': `RAM: ${memUsage}`,
        'jp': `メモリ: ${memUsage}`
      }[ctx.lang] || `RAM: ${memUsage}`;
    }
  },
  'token-count': {
    render(ctx) {
      const { totalInput, contextSize } = ctx;
      const tokenCount = `${formatTokens(totalInput)} / ${formatTokens(contextSize)}`;
      return {
        'zh-tw': `Tokens: ${tokenCount}`,
        'us': `Tokens: ${tokenCount}`,
        'jp': `トークン数: ${tokenCount}`
      }[ctx.lang] || `Tokens: ${tokenCount}`;
    }
  },
  'quota-reset-countdown': {
    render(ctx) {
      const { modelQuota, lang } = ctx;
      const countdownVal = modelQuota.refreshes_in || (lang === 'zh-tw' ? '無' : (lang === 'jp' ? 'なし' : 'N/A'));
      return {
        'zh-tw': `API 重置倒數: ${countdownVal}`,
        'us': `API Reset in: ${countdownVal}`,
        'jp': `API リセットまで: ${countdownVal}`
      }[ctx.lang] || `API Reset in: ${countdownVal}`;
    }
  },
  'project-full-path': {
    render(ctx) {
      const { projectFullPath } = ctx;
      return {
        'zh-tw': `專案路徑: ${BOLD}${projectFullPath}${RESET}`,
        'us': `Project Path: ${BOLD}${projectFullPath}${RESET}`,
        'jp': `プロジェクトパス: ${BOLD}${projectFullPath}${RESET}`
      }[ctx.lang] || `Project Path: ${BOLD}${projectFullPath}${RESET}`;
    }
  },
  'plan_tier': {
    render(ctx) {
      const { meta } = ctx;
      const planTierRaw = meta.plan_tier || 'free';
      const planTierLower = planTierRaw.toLowerCase();
      let planTierColor = RESET;
      if (planTierLower === 'free') planTierColor = RESET;
      else if (planTierLower === 'pro' || planTierLower === 'individual') planTierColor = '\x1b[96m'; // Bright cyan
      else if (planTierLower === 'ultra' || planTierLower === 'organization') planTierColor = '\x1b[95m'; // Bright magenta
      else if (planTierLower === 'developer') planTierColor = '\x1b[94m'; // Bright blue
      else if (planTierLower === 'team') planTierColor = '\x1b[93m'; // Bright yellow
      else planTierColor = GREEN;
      const planTier = planTierRaw.toUpperCase();
      return {
        'zh-tw': `方案: ${planTierColor}${BOLD}${planTier}${RESET}`,
        'us': `Plan: ${planTierColor}${BOLD}${planTier}${RESET}`,
        'jp': `プラン: ${planTierColor}${BOLD}${planTier}${RESET}`
      }[ctx.lang] || `Plan: ${planTierColor}${BOLD}${planTier}${RESET}`;
    }
  }
};
