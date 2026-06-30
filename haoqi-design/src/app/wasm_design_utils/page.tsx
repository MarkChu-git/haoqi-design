import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

export const metadata = { title: "Wasm design utils" };

/* ------------------------------------------------------------------ *
 * MDX prose primitives, reproduced from the captured SSR HTML.
 * Kept as small local components so this page is a plain server
 * component (no hooks / state / DOM).
 * ------------------------------------------------------------------ */

const PROSE_CLASS =
  "space-y-4 [&_p]:text-sm [&_p]:text-l1 [&_p]:leading-relaxed lg:[&_p]:text-base " +
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-0 [&_ul]:space-y-0 " +
  "[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-0 [&_ol]:space-y-0 " +
  "[&_li]:text-l1 [&_li]:leading-relaxed [&_li::marker]:text-[var(--selection-bg)] " +
  "[&_blockquote]:border-l-4 [&_blockquote]:border-[var(--selection-bg)] [&_blockquote]:pl-4 [&_blockquote]:text-l2 " +
  "[&_blockquote_p]:text-l2 [&_blockquote_li]:text-l2 [&_blockquote_strong]:text-l2 [&_blockquote_em]:text-l2 " +
  "[&_blockquote_a]:!text-l2 [&_blockquote_a]:underline [&_blockquote_a]:underline-offset-4 " +
  "[&_blockquote_a]:decoration-[color:var(--label-3)] [&_blockquote_a]:transition-colors " +
  "[&_blockquote_a]:lg:hover:!text-l1 [&_blockquote_a]:lg:hover:decoration-[color:var(--label-2)] " +
  "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-[rgba(var(--label-d),0.08)] [&_:not(pre)>code]:px-1.5 " +
  "[&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.9em] [&_:not(pre)>code]:text-l1 " +
  "[&_hr]:my-8 [&_hr]:h-px [&_hr]:w-full [&_hr]:border-0 [&_hr]:bg-line " +
  "[&_u]:no-underline [&_u]:pb-[6px] [&_u]:[box-decoration-break:clone] [&_u]:[-webkit-box-decoration-break:clone] " +
  "[&_u]:[background-image:radial-gradient(circle_at_center,var(--color-l2)_0.65px,transparent_0.7px)] " +
  "[&_u]:[background-size:5px_3px] [&_u]:[background-repeat:repeat-x] [&_u]:[background-position:left_bottom]";

const H2_CLASS =
  "group relative scroll-mt-24 font-semibold tracking-tight text-l1 [&:first-child]:mt-0 " +
  "mt-10 text-xl leading-tight lg:mt-12 lg:text-2xl";

const LINK_CLASS =
  "text-[color:var(--label-1)] underline underline-offset-4 decoration-[color:var(--label-3)] " +
  "transition-colors lg:hover:decoration-[color:var(--label-2)]";

/** Section heading with a "#" copy-link anchor, matching MdxH2. */
function MdxH2({ id, children }: { id: string; children: ReactNode }) {
  const label =
    typeof children === "string" ? children : String(children);
  return (
    <h2 id={id} className={H2_CLASS}>
      <a
        href={`#${encodeURIComponent(id)}`}
        aria-label={`Copy link to ${label}`}
        className="relative inline-block text-inherit no-underline"
      >
        <span
          aria-hidden="true"
          className="absolute top-0 right-full mr-2 hidden text-l3 opacity-0 transition-opacity select-none lg:inline lg:group-hover:opacity-100 lg:hover:text-l1"
        >
          #
        </span>
        {children}
      </a>
    </h2>
  );
}

/** Single syntax token, mirrors the prism token spans from the capture. */
function T({
  className,
  color,
  display,
  children,
}: {
  className: string;
  color: string;
  display?: "inline-block";
  children?: ReactNode;
}) {
  const style: CSSProperties = { color };
  if (display) style.display = display;
  return (
    <span className={className} style={style}>
      {children}
    </span>
  );
}

/** One numbered code line (a grid row in the captured MdxPre output). */
function Line({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div
      className="gap-4 grid grid-cols-[auto_1fr]"
      style={{ color: "#9CDCFE" }}
    >
      <span
        aria-hidden="true"
        className="select-none text-right tabular-nums text-(--label-4)"
      >
        {n}
      </span>
      <span>{children}</span>
    </div>
  );
}

/** Code-block chrome (language label + COPY) reproduced from MdxPre. */
function CodeBlock({
  language,
  lang,
  children,
}: {
  language: string;
  lang: string;
  children: ReactNode;
}) {
  return (
    <div className="group my-6 overflow-hidden rounded-xl bg-[rgba(var(--label-d),0.03)]">
      <div className="flex items-center justify-between px-3 py-2 shadow-[inset_0_-1px_0_0_var(--line)] lg:px-4">
        <span className="px-1 font-mono text-xs tracking-wide text-(--label-3)">
          {language}
        </span>
        <button
          type="button"
          className="relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1 cursor-pointer px-1 py-0.5 font-mono text-xs uppercase tracking-wide text-(--label-2) transition-colors lg:hover:text-(--label-1) focus-visible:text-(--label-1) focus-visible:outline-none focus-visible:before:border-l1"
          aria-label="Copy code"
        >
          COPY
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-2 font-mono text-xs leading-relaxed text-(--label-1) lg:px-5 lg:py-2.5 lg:text-sm ">
        <code className={`language-${lang}`}>{children}</code>
      </pre>
    </div>
  );
}

const PLAIN = "var(--label-1)";
const KW = "var(--code-keyword)";
const OP = "var(--code-operator)";
const STR = "var(--code-string)";
const NUM = "var(--code-number)";
const CMT = "var(--code-comment)";
const FN = "var(--code-function)";
const TAG = "var(--code-tag)";

export default function WasmDesignUtilsPage() {
  return (
    <article
      data-mdx-article="true"
      className="mx-auto px-6 py-18 lg:py-24 w-full max-w-[880px] text-l1"
    >
      <div className={PROSE_CLASS}>
        {/* Title block */}
        <header className="pt-[10vh]">
          <h1
            className="font-bold text-3xl! text-l1 lg:text-5xl! leading-tight tracking-tight"
            style={{ fontVariationSettings: '"wdth" 120' }}
          >
            Wasm design utils
          </h1>
          <p className="mt-1 tabular-nums text-l2! text-sm! lg:text-base! leading-relaxed">
            May 31, 2026
          </p>
          <div className="mt-2 border-line border-b" />
          <p className="pt-3 text-l2! text-sm! lg:text-base! leading-relaxed">
            2025
          </p>
        </header>

        {/* Lead paragraphs */}
        <div className="[&_p+p]:mt-3 [&_p]:mb-0 text-l2 [&_p]:text-l2! text-sm lg:text-base leading-relaxed">
          <p>
            <code>@wenhaoqi/wasm_design_utils</code> 是一组浏览器端设计小工具：sRGB ↔
            OKLCH 色彩转换、图片取色、以及 squircle / capsule 的 SVG 路径生成。npm：
            <a
              href="https://www.npmjs.com/package/@wenhaoqi/wasm_design_utils"
              className={LINK_CLASS}
              target="_blank"
              rel="noopener noreferrer"
            >
              @wenhaoqi/wasm_design_utils
            </a>
            。
          </p>
          <p>
            它最初是在做{" "}
            <Link href="/reunimos" className={LINK_CLASS}>
              Reunimos™
            </Link>{" "}
            时沉淀下来的，后来打包开源。
          </p>
        </div>

        {/* 安装 */}
        <MdxH2 id="安装">安装</MdxH2>
        <CodeBlock language="Bash" lang="bash">
          <Line n={1}>
            <T className="token plain" color={PLAIN}>
              npm install @wenhaoqi/wasm_design_utils
            </T>
          </Line>
        </CodeBlock>
        <p>
          包是 ESM，WASM 默认内联在包里，一般<strong>不用</strong>自己托管{" "}
          <code>.wasm</code> 文件。
        </p>
        <p>
          所有 API 都是 <strong>async</strong>，调用时要 <code>await</code>。
        </p>

        {/* 三个模块，按需引入 */}
        <MdxH2 id="三个模块按需引入">三个模块，按需引入</MdxH2>
        <ul>
          <li>
            <strong>
              <code>@wenhaoqi/wasm_design_utils/color</code>
            </strong>{" "}
            — RGB ↔ OKLCH
          </li>
          <li>
            <strong>
              <code>@wenhaoqi/wasm_design_utils/extract-colors</code>
            </strong>{" "}
            — 从图片提取主色
          </li>
          <li>
            <strong>
              <code>@wenhaoqi/wasm_design_utils/squircle</code>
            </strong>{" "}
            — 生成平滑圆角 SVG path
          </li>
        </ul>
        <p>
          也可以从根路径 <code>@wenhaoqi/wasm_design_utils</code> 一次性导入全部
          API。
        </p>

        {/* 颜色 */}
        <MdxH2 id="颜色">颜色</MdxH2>
        <CodeBlock language="JavaScript" lang="js">
          <Line n={1}>
            <T className="token keyword module" color={KW}>
              import
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token imports punctuation" color={OP}>
              {"{"}
            </T>
            <T className="token imports" color={PLAIN}>
              {" rgb2oklch"}
            </T>
            <T className="token imports punctuation" color={OP}>
              ,
            </T>
            <T className="token imports" color={PLAIN}>
              {" oklch2rgb_abs"}
            </T>
            <T className="token imports punctuation" color={OP}>
              ,
            </T>
            <T className="token imports" color={PLAIN}>
              {" oklch2rgb_rel "}
            </T>
            <T className="token imports punctuation" color={OP}>
              {"}"}
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token keyword module" color={KW}>
              from
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token string" color={STR}>
              &quot;@wenhaoqi/wasm_design_utils/color&quot;
            </T>
            <T className="token punctuation" color={OP}>
              ;
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={2}>
            <T className="token plain" color={PLAIN} display="inline-block">
              {"\n"}
            </T>
          </Line>
          <Line n={3}>
            <T className="token plain" color={PLAIN} />
            <T className="token comment" color={CMT}>
              {"// sRGB 0–255 → OKLCH"}
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={4}>
            <T className="token plain" color={PLAIN} />
            <T className="token keyword" color={KW}>
              const
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token punctuation" color={OP}>
              {"{"}
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token constant" color={NUM}>
              L
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token constant" color={NUM}>
              C
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" h "}
            </T>
            <T className="token punctuation" color={OP}>
              {"}"}
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token operator" color={OP}>
              =
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token keyword control-flow" color={KW}>
              await
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token function" color={FN}>
              rgb2oklch
            </T>
            <T className="token punctuation" color={OP}>
              (
            </T>
            <T className="token number" color={NUM}>
              128
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token number" color={NUM}>
              100
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token number" color={NUM}>
              231
            </T>
            <T className="token punctuation" color={OP}>
              )
            </T>
            <T className="token punctuation" color={OP}>
              ;
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={5}>
            <T className="token plain" color={PLAIN} display="inline-block">
              {"\n"}
            </T>
          </Line>
          <Line n={6}>
            <T className="token plain" color={PLAIN} />
            <T className="token comment" color={CMT}>
              {"// OKLCH → sRGB，直接指定色度"}
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={7}>
            <T className="token plain" color={PLAIN} />
            <T className="token keyword" color={KW}>
              const
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token punctuation" color={OP}>
              {"{"}
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token constant" color={NUM}>
              R
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token constant" color={NUM}>
              G
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token constant" color={NUM}>
              B
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token punctuation" color={OP}>
              {"}"}
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token operator" color={OP}>
              =
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token keyword control-flow" color={KW}>
              await
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token function" color={FN}>
              oklch2rgb_abs
            </T>
            <T className="token punctuation" color={OP}>
              (
            </T>
            <T className="token constant" color={NUM}>
              L
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token constant" color={NUM}>
              C
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" h"}
            </T>
            <T className="token punctuation" color={OP}>
              )
            </T>
            <T className="token punctuation" color={OP}>
              ;
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={8}>
            <T className="token plain" color={PLAIN} display="inline-block">
              {"\n"}
            </T>
          </Line>
          <Line n={9}>
            <T className="token plain" color={PLAIN} />
            <T className="token comment" color={CMT}>
              {"// 只定明暗和色相，彩度用 0–1 滑杆（更直觉）"}
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={10}>
            <T className="token plain" color={PLAIN} />
            <T className="token keyword" color={KW}>
              const
            </T>
            <T className="token plain" color={PLAIN}>
              {" tint "}
            </T>
            <T className="token operator" color={OP}>
              =
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token keyword control-flow" color={KW}>
              await
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token function" color={FN}>
              oklch2rgb_rel
            </T>
            <T className="token punctuation" color={OP}>
              (
            </T>
            <T className="token constant" color={NUM}>
              L
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" h"}
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token number" color={NUM}>
              0.5
            </T>
            <T className="token punctuation" color={OP}>
              )
            </T>
            <T className="token punctuation" color={OP}>
              ;
            </T>
          </Line>
        </CodeBlock>
        <p>
          <code>init()</code>{" "}
          可选。不传的话，第一次调用转换函数时会自动加载 WASM；想在页面启动时预热，可以提前{" "}
          <code>await init()</code>。
        </p>

        {/* 取色 */}
        <MdxH2 id="取色">取色</MdxH2>
        <CodeBlock language="JavaScript" lang="js">
          <Line n={1}>
            <T className="token keyword module" color={KW}>
              import
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token imports" color={PLAIN}>
              extractColors
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token keyword module" color={KW}>
              from
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token string" color={STR}>
              &quot;@wenhaoqi/wasm_design_utils/extract-colors&quot;
            </T>
            <T className="token punctuation" color={OP}>
              ;
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={2}>
            <T className="token plain" color={PLAIN} display="inline-block">
              {"\n"}
            </T>
          </Line>
          <Line n={3}>
            <T className="token plain" color={PLAIN} />
            <T className="token comment" color={CMT}>
              {"// 从 <img> 提取调色板，第一个色块通常是主色"}
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={4}>
            <T className="token plain" color={PLAIN} />
            <T className="token keyword" color={KW}>
              const
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token punctuation" color={OP}>
              [
            </T>
            <T className="token plain" color={PLAIN}>
              dominant
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token spread operator" color={OP}>
              ...
            </T>
            <T className="token plain" color={PLAIN}>
              rest
            </T>
            <T className="token punctuation" color={OP}>
              ]
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token operator" color={OP}>
              =
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token keyword control-flow" color={KW}>
              await
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token function" color={FN}>
              extractColors
            </T>
            <T className="token punctuation" color={OP}>
              (
            </T>
            <T className="token plain" color={PLAIN}>
              img
            </T>
            <T className="token punctuation" color={OP}>
              )
            </T>
            <T className="token punctuation" color={OP}>
              ;
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={5}>
            <T className="token plain" color={PLAIN} display="inline-block">
              {"\n"}
            </T>
          </Line>
          <Line n={6}>
            <T className="token plain" color={PLAIN} />
            <T className="token comment" color={CMT}>
              {"// 常用参数"}
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={7}>
            <T className="token plain" color={PLAIN} />
            <T className="token keyword" color={KW}>
              const
            </T>
            <T className="token plain" color={PLAIN}>
              {" palette "}
            </T>
            <T className="token operator" color={OP}>
              =
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token keyword control-flow" color={KW}>
              await
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token function" color={FN}>
              extractColors
            </T>
            <T className="token punctuation" color={OP}>
              (
            </T>
            <T className="token plain" color={PLAIN}>
              img
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token punctuation" color={OP}>
              {"{"}
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={8}>
            <T className="token plain" color={PLAIN}>
              {"  "}
            </T>
            <T className="token literal-property property" color={TAG}>
              pixels
            </T>
            <T className="token operator" color={OP}>
              :
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token number" color={NUM}>
              64000
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {"        "}
            </T>
            <T className="token comment" color={CMT}>
              {"// 抽样分辨率，默认 64000"}
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={9}>
            <T className="token plain" color={PLAIN}>
              {"  "}
            </T>
            <T className="token literal-property property" color={TAG}>
              distance
            </T>
            <T className="token operator" color={OP}>
              :
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token number" color={NUM}>
              0.22
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {"       "}
            </T>
            <T className="token comment" color={CMT}>
              {"// 聚类距离"}
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={10}>
            <T className="token plain" color={PLAIN}>
              {"  "}
            </T>
            <T className="token literal-property property" color={TAG}>
              crossOrigin
            </T>
            <T className="token operator" color={OP}>
              :
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token string" color={STR}>
              &quot;anonymous&quot;
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token comment" color={CMT}>
              {"// 跨域图片 URL 时需要"}
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={11}>
            <T className="token plain" color={PLAIN} />
            <T className="token punctuation" color={OP}>
              {"}"}
            </T>
            <T className="token punctuation" color={OP}>
              )
            </T>
            <T className="token punctuation" color={OP}>
              ;
            </T>
          </Line>
        </CodeBlock>
        <p>
          <code>input</code> 支持：图片 URL 字符串、<code>&lt;img&gt;</code> /{" "}
          <code>Image</code>、<code>ImageData</code>。
        </p>

        {/* 平滑圆角 */}
        <MdxH2 id="平滑圆角">平滑圆角</MdxH2>
        <p>
          普通 <code>border-radius</code>{" "}
          在大圆角时转角容易发尖；squircle 用 SVG path 过渡更顺。
        </p>
        <CodeBlock language="JavaScript" lang="js">
          <Line n={1}>
            <T className="token keyword module" color={KW}>
              import
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token imports punctuation" color={OP}>
              {"{"}
            </T>
            <T className="token imports" color={PLAIN}>
              {" getPath "}
            </T>
            <T className="token imports punctuation" color={OP}>
              {"}"}
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token keyword module" color={KW}>
              from
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token string" color={STR}>
              &quot;@wenhaoqi/wasm_design_utils/squircle&quot;
            </T>
            <T className="token punctuation" color={OP}>
              ;
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={2}>
            <T className="token plain" color={PLAIN} display="inline-block">
              {"\n"}
            </T>
          </Line>
          <Line n={3}>
            <T className="token plain" color={PLAIN} />
            <T className="token keyword" color={KW}>
              const
            </T>
            <T className="token plain" color={PLAIN}>
              {" d "}
            </T>
            <T className="token operator" color={OP}>
              =
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token keyword control-flow" color={KW}>
              await
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token function" color={FN}>
              getPath
            </T>
            <T className="token punctuation" color={OP}>
              (
            </T>
            <T className="token string" color={STR}>
              &quot;squircle&quot;
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token number" color={NUM}>
              200
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token number" color={NUM}>
              120
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" "}
            </T>
            <T className="token number" color={NUM}>
              16
            </T>
            <T className="token punctuation" color={OP}>
              )
            </T>
            <T className="token punctuation" color={OP}>
              ;
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={4}>
            <T className="token plain" color={PLAIN}>
              pathEl
            </T>
            <T className="token punctuation" color={OP}>
              .
            </T>
            <T className="token method function property-access" color={FN}>
              setAttribute
            </T>
            <T className="token punctuation" color={OP}>
              (
            </T>
            <T className="token string" color={STR}>
              &quot;d&quot;
            </T>
            <T className="token punctuation" color={OP}>
              ,
            </T>
            <T className="token plain" color={PLAIN}>
              {" d"}
            </T>
            <T className="token punctuation" color={OP}>
              )
            </T>
            <T className="token punctuation" color={OP}>
              ;
            </T>
            <T className="token plain" color={PLAIN} />
          </Line>
          <Line n={5}>
            <T className="token plain" color={PLAIN} />
            <T className="token comment" color={CMT}>
              {"// viewBox 对应：0 0 200 120"}
            </T>
          </Line>
        </CodeBlock>
        <p>
          <code>shape</code> 也可以是 <code>&quot;capsule&quot;</code>
          （胶囊形标签、Chip 等）。
        </p>

        {/* 本站怎么用 */}
        <MdxH2 id="本站怎么用">本站怎么用</MdxH2>
        <p>文章页图片放大时，会用取色 + OKLCH 生成跟图片主色接近的蒙层背景：</p>
        <ol>
          <li>
            <code>extractColors</code> 取主色
          </li>
          <li>
            <code>rgb2oklch</code> 转成 OKLCH
          </li>
          <li>
            按明暗主题调整亮度，再 <code>oklch2rgb_abs</code> 转回 RGB
          </li>
        </ol>
        <p>这样全屏查看图片时，背景不会突兀地跳成纯黑。</p>

        {/* Next.js 注意 */}
        <MdxH2 id="nextjs-注意">Next.js 注意</MdxH2>
        <p>
          需要在<strong>客户端</strong>使用（依赖 <code>Image</code> 和
          WebAssembly）。放在 <code>&quot;use client&quot;</code>{" "}
          组件里，或用动态 <code>import()</code> 加载即可。
        </p>

        {/* Article footer (Metadata) */}
        <footer
          data-mdx-footer="true"
          className="bg-[rgba(var(--label-d),0.03)] mt-16 p-4 lg:p-6 rounded-xl"
        >
          <div className="mb-5 font-sans font-semibold text-l1 text-base">
            Metadata
          </div>
          <dl className="gap-x-6 gap-y-6 grid grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <dt className="font-sans font-semibold text-l1 text-sm">
                Last Updated
              </dt>
              <dd>
                <span className="font-mono tabular-nums text-l2 text-sm">
                  May 31, 2026
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-1.5">
              <dt className="font-sans font-semibold text-l1 text-sm">
                Dimensions
              </dt>
              <dd>
                <span className="font-mono tabular-nums text-l2 text-sm">
                  1×1
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-1.5">
              <dt className="font-sans font-semibold text-l1 text-sm">
                Characters
              </dt>
              <dd>
                <span className="font-mono tabular-nums text-l2 text-sm">
                  —
                </span>
              </dd>
            </div>
          </dl>
          <div className="my-6 border-line border-t border-dashed" />
          <div className="gap-x-6 gap-y-4 grid grid-cols-2 lg:grid-cols-3">
            <div className="hidden lg:block font-sans font-semibold text-l1 text-sm">
              Links
            </div>
            <div className="flex flex-col items-start gap-1 font-mono">
              <Link
                className="relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1 inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors"
                href="/"
              >
                Home
              </Link>
              <button
                type="button"
                className="relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1 inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors text-left cursor-pointer"
              >
                Work
              </button>
              <button
                type="button"
                className="relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1 inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors text-left cursor-pointer"
              >
                Contact
              </button>
            </div>
            <div className="flex flex-col items-start gap-1 font-mono">
              <a
                href="https://twitter.com/wenhaoqi"
                target="_blank"
                rel="noopener noreferrer"
                className="relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1 inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors"
              >
                Twitter/X
              </a>
              <a
                href="https://github.com/wenhaoqiasd"
                target="_blank"
                rel="noopener noreferrer"
                className="relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1 inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://www.figma.com/@wenhaoqi"
                target="_blank"
                rel="noopener noreferrer"
                className="relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1 inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors"
              >
                Figma
              </a>
            </div>
          </div>
        </footer>
      </div>
    </article>
  );
}
