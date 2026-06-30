// Project case study: "Inspire Mono" (route /inspire_mono).
// Reconstructed from the server-rendered MDX article in _capture/routes/inspire_mono.html.
// The persistent chrome + fixed scroll container come from Shell; this page renders only
// the <article> body that is dropped into the scroll container by the layout.

export const metadata = { title: "Inspire Mono" };

/** Tailwind classes copied verbatim from the captured `data-mdx-article` prose wrapper. */
const PROSE =
  "space-y-4 [&_p]:text-sm [&_p]:text-l1 [&_p]:leading-relaxed lg:[&_p]:text-base " +
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-0 [&_ul]:space-y-0 " +
  "[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-0 [&_ol]:space-y-0 " +
  "[&_li]:text-l1 [&_li]:leading-relaxed [&_li::marker]:text-[var(--selection-bg)] " +
  "[&_blockquote]:border-l-4 [&_blockquote]:border-[var(--selection-bg)] [&_blockquote]:pl-4 " +
  "[&_blockquote]:text-l2 [&_blockquote_p]:text-l2 [&_blockquote_li]:text-l2 " +
  "[&_blockquote_strong]:text-l2 [&_blockquote_em]:text-l2 [&_blockquote_a]:!text-l2 " +
  "[&_blockquote_a]:underline [&_blockquote_a]:underline-offset-4 " +
  "[&_blockquote_a]:decoration-[color:var(--label-3)] [&_blockquote_a]:transition-colors " +
  "[&_blockquote_a]:lg:hover:!text-l1 [&_blockquote_a]:lg:hover:decoration-[color:var(--label-2)] " +
  "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-[rgba(var(--label-d),0.08)] " +
  "[&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono " +
  "[&_:not(pre)>code]:text-[0.9em] [&_:not(pre)>code]:text-l1 " +
  "[&_hr]:my-8 [&_hr]:h-px [&_hr]:w-full [&_hr]:border-0 [&_hr]:bg-line " +
  "[&_u]:no-underline [&_u]:pb-[6px] [&_u]:[box-decoration-break:clone] " +
  "[&_u]:[-webkit-box-decoration-break:clone] " +
  "[&_u]:[background-image:radial-gradient(circle_at_center,var(--color-l2)_0.65px,transparent_0.7px)] " +
  "[&_u]:[background-size:5px_3px] [&_u]:[background-repeat:repeat-x] " +
  "[&_u]:[background-position:left_bottom]";

/** Shared classes for inline body links (the `MdxA` component in production). */
const LINK =
  "text-[color:var(--label-1)] underline underline-offset-4 decoration-[color:var(--label-3)] " +
  "transition-colors lg:hover:decoration-[color:var(--label-2)]";

/** Shared classes for an image-grid figure / image (the `MdxImg` component). */
const FIGURE = "my-6 block w-full";
const IMG =
  "block w-full h-auto cursor-zoom-in select-none border border-line " +
  "bg-[rgba(var(--label-d),0.05)]";

const IMAGE_BASE = "https://mysite2026-blog-cyn6.vercel.app/blog/mono";
const GALLERY = [
  "Cover.png",
  "1.png",
  "2.png",
  "3.png",
  "4.png",
  "5.png",
  "6.png",
  "7.png",
  "8.png",
  "9.png",
  "10.png",
  "11.png",
  "12.png",
  "13.png",
  "14.png",
];

/** Shared classes for the metadata footer links (chrome-style dotted hover box). */
const FOOTER_LINK =
  "relative before:content-[''] before:absolute before:inset-0 before:border-2 " +
  "before:border-dotted before:border-transparent before:pointer-events-none " +
  "before:transition-colors before:duration-200 lg:hover:before:border-l1 " +
  "inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors";

export default function InspireMonoPage() {
  return (
    <article
      data-mdx-article="true"
      className="mx-auto px-6 py-18 lg:py-24 w-full max-w-[880px] text-l1"
    >
      <div className={PROSE}>
        {/* Title block */}
        <header className="pt-[10vh]">
          <h1
            className="font-bold text-3xl! text-l1 lg:text-5xl! leading-tight tracking-tight"
            style={{ fontVariationSettings: '"wdth" 120' }}
          >
            Inspire Mono
          </h1>
          <p className="mt-1 tabular-nums text-l2! text-sm! lg:text-base! leading-relaxed">
            May 07, 2026
          </p>
          <div className="mt-2 border-line border-b" />
          <p className="pt-3 text-l2! text-sm! lg:text-base! leading-relaxed">
            2025
          </p>
        </header>

        {/* Intro prose */}
        <div className="[&_p+p]:mt-3 [&_p]:mb-0 text-l2 [&_p]:text-l2! text-sm lg:text-base leading-relaxed">
          <p>
            InspireMono 是我在 2025 年一次基于 vibe coding 的实验项目，灵感来自{" "}
            <a
              href="https://www.figma.com/community/file/1115382696459820988"
              className={LINK}
              target="_blank"
              rel="noopener noreferrer"
            >
              RSMS 的字体工作流
            </a>
            ：通过 Figma 绘制 glyph，并结合脚本将字形导出为字体。我让 agent
            分析了其中关键的字体构建流程，最终定位到基于{" "}
            <a
              href="https://opentype.js.org"
              className={LINK}
              target="_blank"
              rel="noopener noreferrer"
            >
              opentype.js
            </a>{" "}
            的字体生成能力——这也是目前 JavaScript
            生态里最成熟的字体读写与构建库之一。 最初，我只是想做一个能在 Figma
            中绘制并管理图标字体的小工具，类似过去做的{" "}
            <a
              href="https://www.figma.com/community/plugin/1255914175202017737/vectorsymbols"
              className={LINK}
              target="_blank"
              rel="noopener noreferrer"
            >
              VectorSymbols
            </a>
            ；但随着开发推进，对字体构建本身的兴趣逐渐超过了图标管理，于是项目开始演变成一个完整的字体构建插件。它支持字体元信息、OpenType
            Ligatures、数字与符号变体（Stylistic Sets）、替换字形等特性，并逐步扩展出图标字体、字体管理工具以及最终的
            InspireMono 字体本身。字体外观则参考并融合了部分{" "}
            <a
              href="https://www.tiktok.com/font"
              className={LINK}
              target="_blank"
              rel="noopener noreferrer"
            >
              TikTok Sans
            </a>{" "}
            的设计特征。近期准备开源字体的 Figma 源文件。
          </p>
        </div>

        {/* Download button */}
        <a
          href="/fonts/InspireMono.zip"
          className="flex justify-center items-center bg-line lg:[@media(hover:hover)]:hover:bg-l3 my-6 px-5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-b1 w-full min-w-0 h-[52px] font-sans font-medium text-l1 text-sm no-underline transition-[background-color,color] duration-300 ease-66 shrink-0"
          download="InspireMono.zip"
        >
          <p>下载 InspireMono.zip</p>
        </a>

        {/* Image grid (1 col mobile / 2 cols desktop). Images are external blog assets,
            rendered as raw <img> to mirror production's MdxImg (crossorigin, lazy). */}
        <div
          data-mdx-image-grid="true"
          className="my-6 grid w-full min-w-0 items-start gap-4 [&_[data-mdx-figure]]:my-0 [&_[data-mdx-figure]]:min-w-0"
          style={
            {
              "--mdx-image-grid-cols": "1",
              "--mdx-image-grid-cols-lg": "2",
            } as React.CSSProperties
          }
        >
          {GALLERY.map((file) => (
            <span
              key={file}
              data-mdx-figure="true"
              className={FIGURE}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${IMAGE_BASE}/${file}`}
                alt=""
                crossOrigin="anonymous"
                loading="lazy"
                decoding="async"
                className={IMG}
              />
            </span>
          ))}
        </div>

        {/* Article metadata footer (distinct from the site contact footer). */}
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
                  May 07, 2026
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
              <a className={FOOTER_LINK} href="/">
                Home
              </a>
              <button
                type="button"
                className={`${FOOTER_LINK} text-left cursor-pointer`}
              >
                Work
              </button>
              <button
                type="button"
                className={`${FOOTER_LINK} text-left cursor-pointer`}
              >
                Contact
              </button>
            </div>
            <div className="flex flex-col items-start gap-1 font-mono">
              <a
                href="https://twitter.com/wenhaoqi"
                target="_blank"
                rel="noopener noreferrer"
                className={FOOTER_LINK}
              >
                Twitter/X
              </a>
              <a
                href="https://github.com/wenhaoqiasd"
                target="_blank"
                rel="noopener noreferrer"
                className={FOOTER_LINK}
              >
                GitHub
              </a>
              <a
                href="https://www.figma.com/@wenhaoqi"
                target="_blank"
                rel="noopener noreferrer"
                className={FOOTER_LINK}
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
