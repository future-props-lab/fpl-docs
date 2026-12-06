import type { InlineCodeUsageGenerator } from 'fumadocs-openapi/requests/generators';
import { curl } from 'fumadocs-openapi/requests/generators/curl';

type Request = Parameters<NonNullable<Extract<InlineCodeUsageGenerator['source'], (...args: never[]) => unknown>>>[0];
const quote = (value: string) => JSON.stringify(value);
const shellQuote = (value: string) => `'${value.replaceAll("'", "'\\''")}'`;

// The built-in generators serialize every multipart value as text. Preserve the
// native URL/parameter encoding, but use real file parts for provider file schemas.
export function multipartExamples(fileFields: string[]): InlineCodeUsageGenerator[] {
  function parts(data: Request) {
    const body = data.body && typeof data.body === 'object' ? data.body as Record<string, unknown> : {};
    return Object.entries(body).flatMap(([name, value]) => (Array.isArray(value) ? value : [value])
      .filter(value => value != null)
      .map(value => ({ name, file: fileFields.includes(name), value: typeof value === 'object' ? JSON.stringify(value) : String(value) })));
  }
  return [
    { id: 'curl', label: 'cURL', lang: 'bash', source(data, context) {
      const fields = parts(data);
      const body = Object.fromEntries(Object.entries(data.body as Record<string, unknown> ?? {}).filter(([name]) => !fileFields.includes(name)));
      return [curl.generate({ ...data, body }, context), ...fields.filter(field => field.file)
        .map(field => `-F ${shellQuote(`${field.name}=@/path/to/${field.name}`)}`)].join(' \\\n  ');
    } },
    { id: 'python', label: 'Python', lang: 'python', source(data) {
      const fields = parts(data);
      const headers = Object.fromEntries(Object.entries(data.header).map(([key, value]) => [key, value.value]));
      const cookies = Object.fromEntries(Object.entries(data.cookie).map(([key, value]) => [key, value.value]));
      const args = [quote(data.method.toUpperCase()), 'url', 'files=parts'];
      if (Object.keys(headers).length) args.push(`headers=${JSON.stringify(headers)}`);
      if (Object.keys(cookies).length) args.push(`cookies=${JSON.stringify(cookies)}`);
      return `import requests\nfrom contextlib import ExitStack\n\nurl = ${quote(data.url)}\nwith ExitStack() as stack:\n    parts = [\n${fields.map(field =>
        `        (${quote(field.name)}, ${field.file ? `(${quote(field.name)}, stack.enter_context(open(${quote(`/path/to/${field.name}`)}, "rb")))` : `(None, ${quote(field.value)})`}),`).join('\n')}\n    ]\n    response = requests.request(${args.join(', ')})\n    print(response.text)`;
    } },
    { id: 'javascript', label: 'JavaScript', lang: 'js', source(data) {
      const fields = parts(data);
      const headers = Object.fromEntries(Object.entries(data.header).map(([key, value]) => [key, value.value]));
      const lines = ['const body = new FormData();'];
      for (const name of new Set(fields.filter(field => field.file).map(field => field.name))) {
        lines.push(`// 页面中的文件输入框需设置 name=${quote(name)}`,
          `{`, `  const input = document.querySelector(${quote(`input[type="file"][name="${name}"]`)});`,
          '  if (!input?.files?.length) throw new Error("请先选择文件");',
          `  for (const file of input.files) body.append(${quote(name)}, file);`, '}');
      }
      for (const field of fields.filter(field => !field.file)) lines.push(`body.append(${quote(field.name)}, ${quote(field.value)});`);
      const options = [`method: ${quote(data.method.toUpperCase())}`, 'credentials: "include"', 'body'];
      if (Object.keys(headers).length) options.push(`headers: ${JSON.stringify(headers)}`);
      lines.push(`\nconst response = await fetch(${quote(data.url)}, {\n  ${options.join(',\n  ')}\n});`);
      return lines.join('\n');
    } },
  ];
}
