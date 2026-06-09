import { readStdin } from './statusline/utils.mjs';
import { getSettings } from './statusline/config.mjs';
import { buildContext } from './statusline/context.mjs';
import { fieldsRegistry } from './statusline/fields.mjs';
import { stripAnsi, getDisplayWidth, GRAY, RESET } from './statusline/colors.mjs';
import { writeFileSync, existsSync } from 'fs';
import { join } from 'path';

async function main() {
  if (process.env.DISABLE_QUOTA_HOOK) process.exit(0);
  let meta = {};

  try {
    const stdinStr = await readStdin();
    try { if (stdinStr.trim()) meta = JSON.parse(stdinStr); } catch (e) {}

    const settings = getSettings();
    // 扣除 15 格的安全邊距，防止 CLI 左右 padding 導致過晚換行
    const termWidth = Math.max(40, (meta?.terminal_width || process.stdout.columns || 80) - 15);
    
    let fallbackModel = 'Gemini 3.5 Flash (High)';
    if (meta?.model?.display_name) fallbackModel = meta.model.display_name;
    else if (meta?.model?.id) fallbackModel = meta.model.id;
    
    // 退讓模式：若使用者已還原，輸出預設 UI
    if (!settings?.ui?.footer?.items) {
      const leftText = '? for shortcuts';
      const rightText = fallbackModel;
      const spacesCount = Math.max(1, termWidth - getDisplayWidth(leftText) - getDisplayWidth(rightText) - 1);
      const spaces = ' '.repeat(spacesCount);
      console.log(`${leftText}${spaces}${rightText}`);
      process.exit(0);
    }

    // 建立完整模組化 Context
    const ctx = buildContext(meta, settings);
    const footerItems = settings.ui.footer.items;

    const lines = [];
    let currentLine = '';
    
    for (let i = 0; i < footerItems.length; i++) {
      const item = footerItems[i];
      const fieldDef = fieldsRegistry[item];
      if (!fieldDef) continue;

      const text = fieldDef.render(ctx);
      if (!text) continue;
      
      const toAdd = currentLine === '' ? text : ` ${GRAY}│${RESET} ${text}`;
      const toAddPlain = stripAnsi(toAdd);
      const currentPlain = stripAnsi(currentLine);
      
      // 智慧自動換行計算 (以整塊功能為單位換行)
      if (currentLine !== '' && getDisplayWidth(currentPlain) + getDisplayWidth(toAddPlain) > termWidth) {
        lines.push(currentLine);
        currentLine = text;
      } else {
        currentLine += (currentLine === '' ? text : ` ${GRAY}│${RESET} ${text}`);
      }
    }
    if (currentLine !== '') lines.push(currentLine);
    
    console.log(lines.join('\n'));

  } catch (err) {
    try {
      const projectLogDir = join(process.cwd(), '.gemini');
      if (existsSync(projectLogDir)) {
        writeFileSync(join(projectLogDir, 'hook_error.log'), `[${new Date().toISOString()}] ${err.stack || err.message}\n`, { encoding: 'utf8', flag: 'a' });
      }
    } catch (e) {}
    
    let fallbackModel = 'Gemini 3.5 Flash (High)';
    if (meta?.model?.display_name) fallbackModel = meta.model.display_name;
    else if (meta?.model?.id) fallbackModel = meta.model.id;
    console.log(`? for shortcuts | ${fallbackModel}`);
  }
  process.exit(0);
}

main();
