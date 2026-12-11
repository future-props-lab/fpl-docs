"""Compare documented SQLite tables and ER relations with the installed Go migrations."""
import json
import re
import sqlite3
import subprocess
import tempfile
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1]
COURSE = DOCS / "content/docs/current/development/course"
PROVIDERS = {"annotation": "audio-annotation", "visual": "visual-workshop",
             "thought": "thought-workshop", "video": "video-editor",
             "galgame": "galgame-workshop", "presentation": "presentation-workshop"}


def migrations(repo, scratch):
    # Go permits importing an internal package from a test overlay in the provider.
    probe = scratch / "registry_test.go"
    output = scratch / "migrations.json"
    probe.write_text('package schema\nimport ("testing"; "encoding/json"; "os")\n'
                     'func TestDocsSchemaExport(t *testing.T) {\n'
                     'data, err := json.Marshal(Registries()); if err != nil { t.Fatal(err) };\n'
                     f'if err := os.WriteFile({json.dumps(str(output))}, data, 0600); '
                     'err != nil { t.Fatal(err) }\n}\n')
    overlay = scratch / "overlay.json"
    overlay.write_text(json.dumps({"Replace": {
        str(repo / "internal/schema/docs_schema_export_test.go"): str(probe)}}))
    subprocess.run(["go", "test", "-vet=off", "-count=1", "-overlay", str(overlay),
                    "-run", "^TestDocsSchemaExport$", "./internal/schema"], cwd=repo, check=True)
    return json.loads(output.read_text())


def migrate(sequence):
    db = sqlite3.connect(":memory:")
    for migration in sequence:
        db.executescript(migration["sql"])
    return db


def definitions(db):
    return dict(db.execute("SELECT name, sql FROM sqlite_master "
                           "WHERE type IN ('table','index') AND sql IS NOT NULL "
                           "AND name NOT LIKE 'sqlite_%'"))


def verify_schema(key, db):
    page = (COURSE / f"workshops/fields/{key}.mdx").read_text()
    documented = sqlite3.connect(":memory:")
    blocks = re.findall(r"^```sql\n(.+?)^```$", page, re.M | re.S)
    for sql in blocks:
        documented.executescript(sql)
    compact = lambda s: " ".join(s.split())
    expected = {name: compact(sql) for name, sql in definitions(db).items()}
    actual = {name: compact(sql) for name, sql in definitions(documented).items()}
    if actual != expected:
        raise ValueError(f"{key} 字段页的建表或索引定义与迁移不一致")
    for table, body in re.findall(r"^## (\w+)\n(.*?)(?=^## |\Z)", page, re.M | re.S):
        if table not in expected:
            continue
        cols = db.execute(f'PRAGMA table_info("{table}")').fetchall()
        for _, name, sql_type, nonnull, default, pk in cols:
            flags = "，".join(([f"主键第 {pk} 列"] if pk else []) + (["NOT NULL"] if nonnull else [])) or "—"
            value = f"`{default}`" if default is not None else "未声明"
            if f"| `{name}` | `{sql_type}` | {flags} | {value} |" not in body:
                raise ValueError(f"{key}/{table}.{name} 字段描述与迁移不一致")
    documented.close()


def verify_er(db, chart):
    for table, block in re.findall(r"^\s*(\w+) \{\n(.*?)^\s*\}", chart, re.M | re.S):
        actual = {c[1] for c in db.execute(f'PRAGMA table_info("{table}")')}
        for line in block.strip().splitlines():
            if line.split()[1] not in actual:
                raise ValueError(f"{table} 缺少图中字段 {line}")
    for parent, edge, child, key in re.findall(r"^\s*(\w+) (\S+--\S+) (\w+) : (\w+)\s*$", chart, re.M):
        foreign = list(db.execute(f'PRAGMA foreign_key_list("{child}")'))
        if not any(row[2:4] == (parent, key) for row in foreign):
            raise ValueError(f"{child}.{key} 没有指向 {parent} 的外键")
        columns = list(db.execute(f'PRAGMA table_info("{child}")'))
        nonnull = next(col[3] for col in columns if col[1] == key)
        unique = [col[1] for col in columns if col[5]] == [key]
        for _, index, is_unique, _, partial in db.execute(f'PRAGMA index_list("{child}")'):
            if is_unique and not partial:
                unique |= [i[2] for i in db.execute(f'PRAGMA index_info("{index}")')] == [key]
        expected = ("||" if nonnull else "|o") + "--" + ("o|" if unique else "o{")
        if edge != expected:
            raise ValueError(f"{parent} {edge} {child} 应为 {expected}")


def main():
    databases = {}
    with tempfile.TemporaryDirectory() as tmp:
        for owner in PROVIDERS.values():
            for key, sequence in migrations(DOCS.parent / owner, Path(tmp)).items():
                db = migrate(sequence)
                if key in databases:
                    if definitions(db) != definitions(databases[key]):
                        raise ValueError(f"{owner} 的 {key} 与其他工坊定义不一致")
                    db.close()
                else:
                    databases[key] = db
    dispatch = DOCS.parent / "fpl-core/packages/go/apphost/dispatch/migrations.json"
    databases["dispatch"] = migrate(json.loads(dispatch.read_text()))
    for key, db in databases.items():
        verify_schema(key, db)
    charts = 0
    for page in (DOCS / "content/docs").rglob("*.mdx"):
        for chart in re.findall(r"```mermaid\nerDiagram\n(.*?)```", page.read_text(), re.S):
            key = page.parent.name if page.parent.name in PROVIDERS else "annotation"
            verify_er(databases[key], chart)
            charts += 1
    for db in databases.values():
        db.close()
    print(f"已验证 {len(databases)} 份字段参考和 {charts} 个数据库 ER 图。")


if __name__ == "__main__":
    main()
