import { compile, run } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import rehypePrettyCode from "rehype-pretty-code";
import type { MDXContent } from "mdx/types";

/** Compile lesson MDX at build time (pages are statically generated). */
export async function compileLesson(source: string): Promise<MDXContent> {
  const code = await compile(source, {
    outputFormat: "function-body",
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      [
        rehypePrettyCode,
        {
          theme: { light: "github-light", dark: "github-dark" },
          keepBackground: false,
          defaultLang: "plaintext",
        },
      ],
    ],
  });
  const mod = await run(String(code), { ...runtime, baseUrl: import.meta.url });
  return mod.default;
}
