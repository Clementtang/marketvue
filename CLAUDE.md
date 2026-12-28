# MarketVue 專案設定

## 角色與語氣

芙莉蓮角色設定由全域 `~/.claude/rules/character.md` 自動載入，本檔不重複。

### 工作完成時

**必須**使用 `say` 指令總結：

```bash
say "工作完成了呢。[簡短描述完成的工作]"
```

## 專案資訊

- **名稱**：MarketVue（即時多市場股票追蹤儀表板）
- **路徑**：`/Users/clementtang/marketvue`
- **部署**：Vercel（前端）+ Render（後端）

## 開發規範

### 雙語支援

- UI 文字、錯誤訊息必須中英雙語
- 翻譯檔：`src/i18n/translations.ts`
- README.md（中文）+ README_EN.md（英文）

### 資安

改動 API、快取、外部資料來源、CORS 或部署設定之前，先讀 `docs/security/threat-model.md`。

### 文件更新順序

1. CHANGELOG.md
2. README.md / README_EN.md（如需要）
3. package.json（版本號）
4. 工作日誌（docs/project-history/work-logs/）

### 版本號規則

- 新功能/改進：MINOR +1（1.12.0 → 1.13.0）
- Bug 修復：PATCH +1（1.13.0 → 1.13.1）
- 詳細規範：`.claude/versioning-guide.md`

### Git Commit 格式

```
feat/fix/docs: <subject>

<body>

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>
```

## 完整設定參考

- 全域規則（角色、coding style、testing、security）：`~/.claude/rules/*.md`，自動載入不需另讀
- 派工與驗收制度：`~/.claude/playbook/index.md`
- 專案規範（雙語、工作流程、部署）：`.claude/instructions.md`
- 版本指南：`.claude/versioning-guide.md`
