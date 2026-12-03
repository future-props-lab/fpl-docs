'use client';
import SearchDialog from '@/components/search';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { type ReactNode } from 'react';
import { defineTranslations } from 'fumadocs-core/i18n';
import { uiTranslations, i18nProvider } from 'fumadocs-ui/i18n';

const translations = defineTranslations().extend(uiTranslations()).add({
  "Back to Home(404 not found page)": "返回首页",
  "Close Search(search dialog)(aria-label)": "关闭搜索",
  "Close Sidebar(aria-label)": "关闭侧栏",
  "Close Sidebar(sidebar)(aria-label)": "关闭侧栏",
  "Close(image zoom)(aria-label)": "关闭",
  "Collapse Sidebar(sidebar)(aria-label)": "收起侧栏",
  "Copied Anchor Link(heading anchor)(aria-label)": "已复制章节链接",
  "Copied Link(accordion)(aria-label)": "已复制链接",
  "Copied Markdown(page actions)": "已复制 Markdown",
  "Copied Text(code block)(aria-label)": "已复制",
  "Copy Anchor Link(heading anchor)(aria-label)": "复制章节链接",
  "Copy Link(accordion)(aria-label)": "复制链接",
  "Copy Markdown(page actions)": "复制 Markdown",
  "Copy Text(code block)(aria-label)": "复制代码",
  "Dark(theme switcher)(aria-label)": "深色",
  "Hide Sidebar(sidebar)": "隐藏侧栏",
  "Last updated on(page footer)": "最后更新",
  "Light(theme switcher)(aria-label)": "浅色",
  "Next Page(pagination)": "下一篇",
  "No Headings(table of contents)": "暂无章节",
  "No results found(search dialog)": "没有找到相关文档",
  "On this page(table of contents)": "本页内容",
  "Open Search(search trigger)(aria-label)": "打开搜索",
  "Open Sidebar(aria-label)": "打开侧栏",
  "Open Sidebar(sidebar)(aria-label)": "打开侧栏",
  "Options(aria-label)": "选项",
  "Page Not Found(404 not found page)": "页面未找到",
  "Previous Page(pagination)": "上一篇",
  "Search failed(search dialog)": "搜索失败",
  "Search failed, showing results for {query}(search dialog)": "搜索失败，显示 {query} 的已有结果",
  "Search(search dialog)": "搜索文档",
  "Search(search trigger)": "搜索文档",
  "Show Sidebar(sidebar)": "显示侧栏",
  "Skip to Content(skip link)": "跳到正文",
  "System(theme switcher)(aria-label)": "跟随系统",
  "Table of Contents(inline table of contents)": "目录",
  "The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.(404 not found page)": "页面可能已移动，请从文档首页继续浏览。",
  "Toggle Menu(home layout header)(aria-label)": "切换菜单",
  "Toggle Theme(theme switcher)(aria-label)": "切换主题",
  "View as Markdown(page actions)": "查看 Markdown",
  "displayName": "简体中文"
});

export function Provider({ children }: { children: ReactNode }) {
  return <RootProvider i18n={i18nProvider(translations)} search={{ SearchDialog }}>{children}</RootProvider>;
}
