"""Validate the per-page review against a checkout of the provider workspace."""
import csv
import hashlib
import json
import re
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1]
CONTENT = DOCS / "content/docs"
REVIEW = DOCS / ".agent-workbench/verification/current-content"


def rows(name):
    with (REVIEW / name).open(encoding="utf-8") as stream:
        return list(csv.DictReader(stream, delimiter="\t"))


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def verify():
    pages = rows("pages.tsv")
    sources = rows("sources.tsv")
    problems = []
    actual = {p.relative_to(CONTENT).as_posix() for p in CONTENT.rglob("*.mdx")}
    recorded = {r["page"] for r in pages}
    if len(recorded) != len(pages) or actual != recorded:
        problems.append(f"页面清单不符：{sorted(actual ^ recorded)}")
    changed = {s["file"] for s in sources if not (DOCS.parent / s["file"]).is_file()
               or digest(DOCS.parent / s["file"]) != s["sha256"]}
    for row in pages:
        file = CONTENT / row["page"]
        if not file.is_file():
            continue
        code = file.read_text()
        evidence = set(row["source_files"].split(" | "))
        if evidence & changed:
            problems.append(f'{row["page"]} 需随源码复核：{sorted(evidence & changed)}')
        if digest(file) != row["sha256"]:
            problems.append(f'{row["page"]} 内容已变更')
        count = code.count("```mermaid") + code.count("<ArchitectureDiagram")
        if count != int(row["figures"]):
            problems.append(f'{row["page"]} 图数与记录不符')
        for link in filter(None, row["linked_pages"].split(" | ")):
            if link not in actual:
                problems.append(f'{row["page"]} 目标已移除：{link}')
    design = CONTENT / "current/development"
    visual = (design / "course/workshops/visual/architecture.mdx").read_text()
    identity = (design / "design/core/access/identity.mdx").read_text()
    thought = (design / "course/workshops/thought/data.mdx").read_text()
    if "视觉编辑器" not in visual or "录音标注" in visual or "internal/httpapi/annotation.go" in identity:
        problems.append("视觉架构或 Core 身份页混入录音标注实现")
    if "thought_knowledge_bases ||--o{ thought_notes" not in thought:
        problems.append("知识库和笔记的外键基数与复核结果不符")
    reference = json.loads((DOCS / "lib/api/reference/core.json").read_text())
    stream = reference["document"]["paths"]["/v1/tasks/{identity}/stream"]["get"]
    if "text/event-stream" not in stream["responses"]["200"]["content"]:
        problems.append("任务事件流的响应媒体类型错误")
    if problems:
        raise SystemExit("\n".join(problems))
    print(f"复核清单通过：{len(pages)} 页，{len(sources)} 份依据。")


if __name__ == "__main__":
    verify()
