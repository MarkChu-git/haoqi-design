import Link from "next/link";

export const metadata = { title: "aDrive 阿里云盘" };

/**
 * Project case-study page: aDrive 阿里云盘 (route /adrive).
 *
 * Reconstructed verbatim from the captured SSR HTML. The persistent chrome
 * (header, canvases, scroll container) comes from the layout/Shell, so this
 * page renders only the <article> body that lives inside the scroll container.
 *
 * In production each figure image is painted by a WebGL overlay, but the SSR
 * markup ships a real <img> (external blog host), so we reproduce that element
 * faithfully with the same attributes and classes.
 */

// Prose-styling wrapper class (long arbitrary-variant string from the SSR HTML).
const PROSE =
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

// Lead paragraph block sits below the title header.
const LEAD =
  "[&_p+p]:mt-3 [&_p]:mb-0 text-l2 [&_p]:text-l2! text-sm lg:text-base leading-relaxed";

// Heading class strings by level (matching MdxH1/H2/H3 output).
const H1 =
  "group relative scroll-mt-24 font-semibold tracking-tight text-l1 [&:first-child]:mt-0 " +
  "mt-12 text-2xl leading-tight lg:mt-14 lg:text-[28px]";
const H2 =
  "group relative scroll-mt-24 font-semibold tracking-tight text-l1 [&:first-child]:mt-0 " +
  "mt-10 text-xl leading-tight lg:mt-12 lg:text-2xl";
const H3 =
  "group relative scroll-mt-24 font-semibold tracking-tight text-l1 [&:first-child]:mt-0 " +
  "mt-8 text-lg leading-snug lg:mt-10 lg:text-xl";

const HEADING_LINK =
  "relative inline-block text-inherit no-underline";
const HASH =
  "absolute top-0 right-full mr-2 hidden text-l3 opacity-0 transition-opacity select-none " +
  "lg:inline lg:group-hover:opacity-100 lg:hover:text-l1";

const FIGURE = "my-6 block w-full";
const FIGURE_IMG =
  "block w-full h-auto cursor-zoom-in select-none border border-line bg-[rgba(var(--label-d),0.05)]";

const PROSE_LINK =
  "text-[color:var(--label-1)] underline underline-offset-4 decoration-[color:var(--label-3)] " +
  "transition-colors lg:hover:decoration-[color:var(--label-2)]";

const FOOTER_LINK =
  "relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted " +
  "before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 " +
  "lg:hover:before:border-l1 inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors";

/** A heading with the "#" copy-link anchor, matching the MDX heading components. */
function Heading({
  level,
  id,
  href,
  label,
  children,
}: {
  level: 1 | 2 | 3;
  id: string;
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  const cls = level === 1 ? H1 : level === 2 ? H2 : H3;
  const Tag = (`h${level}` as unknown) as "h1";
  return (
    <Tag id={id} className={cls}>
      <a href={href} aria-label={label} className={HEADING_LINK}>
        <span aria-hidden="true" className={HASH}>
          #
        </span>
        {children}
      </a>
    </Tag>
  );
}

/** A figure: in production a WebGL overlay paints the image; the SSR ships an <img>. */
function Figure({ src, alt }: { src: string; alt: string }) {
  return (
    <span data-mdx-figure="true" className={FIGURE}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        crossOrigin="anonymous"
        loading="lazy"
        decoding="async"
        className={FIGURE_IMG}
      />
    </span>
  );
}

export default function AdrivePage() {
  return (
    <article
      data-mdx-article="true"
      className="mx-auto px-6 py-18 lg:py-24 w-full max-w-[880px] text-l1"
    >
      <div className={PROSE}>
        <header className="pt-[10vh]">
          <h1
            className="font-bold text-3xl! text-l1 lg:text-5xl! leading-tight tracking-tight"
            style={{ fontVariationSettings: '"wdth" 120' }}
          >
            aDrive 阿里云盘
          </h1>
          <p className="mt-1 tabular-nums text-l2! text-sm! lg:text-base! leading-relaxed">
            Jan 07, 2022
          </p>
          <div className="mt-2 border-line border-b" />
        </header>

        <div className={LEAD}>
          <p>
            从零搭建阿里云盘设计系统，并参与其长期维护，支撑全端设计语言统一与设计组件复用。参与首页、各版本导航结构与启动器框架，以及影音播放器等业务设计；同时开发或协作开发设计系统文档工具
            ADS 客户端与 Figma design token 导出工具。
          </p>
        </div>

        <Heading
          level={1}
          id="teambition-网盘"
          href="#teambition-%E7%BD%91%E7%9B%98"
          label="Copy link to Teambition 网盘"
        >
          Teambition 网盘
        </Heading>
        <p>
          Teambition
          网盘是阿里云盘的前身。前期为了快速搭建并验证方向，我们选择在 Teambition
          主产品内「生长」：底层天然具备协作能力，无论面向企业还是个人，都比从零起步更省力。设计侧同样如此，直接沿用成熟的{" "}
          <a
            href="https://design.teambition.com"
            className={PROSE_LINK}
            target="_blank"
            rel="noopener noreferrer"
          >
            Clarity design
          </a>
          ，也无需再搭一套全新的设计系统。
        </p>

        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad1.jpg"
          alt="首页、传输列表、相册分享菜单"
        />
        <p>首页、传输列表、相册分享菜单</p>

        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad2.jpg"
          alt="文件预览、文件预览讨论圈点、视频弹幕圈点（概念）"
        />
        <p>文件预览、文件预览讨论圈点、视频弹幕圈点（概念）</p>

        <p>
          在获得外界与集团内部认可之后，我们决定把它做成独立的客户端，并争取到更充裕的研发资源；资源到位之后，也就有条件从零建立一套新的设计系统。
        </p>

        <Heading
          level={1}
          id="ads-adrive-design-system"
          href="#ads-adrive-design-system"
          label="Copy link to ADS | Adrive Design System"
        >
          ADS | Adrive Design System
        </Heading>

        <Heading
          level={2}
          id="ads-架构"
          href="#ads-%E6%9E%B6%E6%9E%84"
          label="Copy link to ADS 架构"
        >
          ADS 架构
        </Heading>
        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad3.png"
          alt="ADS 架构"
        />
        <p>
          ADS
          有两个驱动核心：一是设计目标，二是业务目标。我们刻意不把二者混为一谈——业务诉求本身并不会自动指向更好的用户体验。持续迭代、不断补全的设计目标，才是拉升体验的主轴；业务目标则负责在收益与体验之间拿捏分寸，避免过度设计。
        </p>

        <Heading
          level={2}
          id="ads-设计原则"
          href="#ads-%E8%AE%BE%E8%AE%A1%E5%8E%9F%E5%88%99"
          label="Copy link to ADS 设计原则"
        >
          ADS 设计原则
        </Heading>
        <p>
          好的工作流能够显著提高团队效率；相较某些偏形而上的设计方法，它对组织而言往往更落地、也更容易推广。设计系统本质上就是设计、产品、工程有机融合的一条工作流，Figma
          等工具协作可以帮助完成约 60%
          的工作，其余部分要靠管理机制与各相关方达成共识来补齐。
        </p>

        <Heading
          level={3}
          id="规范简洁"
          href="#%E8%A7%84%E8%8C%83%E7%AE%80%E6%B4%81"
          label="Copy link to 规范简洁"
        >
          规范简洁
        </Heading>
        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad4.png"
          alt="规范简洁"
        />
        <ul>
          <li>场景命名</li>
          <li>使用缩写</li>
          <li>层级清晰</li>
        </ul>

        <Heading
          level={3}
          id="高度复用"
          href="#%E9%AB%98%E5%BA%A6%E5%A4%8D%E7%94%A8"
          label="Copy link to 高度复用"
        >
          高度复用
        </Heading>
        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad5.png"
          alt="高度复用"
        />
        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad6.png"
          alt="高度复用"
        />
        <ul>
          <li>组件复用</li>
          <li>跨端一致性</li>
          <li>统一 Token 管理</li>
        </ul>

        <Heading
          level={3}
          id="可持续性"
          href="#%E5%8F%AF%E6%8C%81%E7%BB%AD%E6%80%A7"
          label="Copy link to 可持续性"
        >
          可持续性
        </Heading>
        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad7.png"
          alt="可持续性"
        />
        <ul>
          <li>反馈敏捷</li>
          <li>
            受控逃逸 / Escape
            hatch（允许在特殊情况下跨出设计系统的既定限制，避免机制僵化；并非鼓励随意破窗，而是为真实业务留出可控出口）
          </li>
        </ul>

        <Heading
          level={2}
          id="ads-周边工具链"
          href="#ads-%E5%91%A8%E8%BE%B9%E5%B7%A5%E5%85%B7%E9%93%BE"
          label="Copy link to ADS 周边工具链"
        >
          ADS 周边工具链
        </Heading>
        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad8.png"
          alt="ADS 周边工具链"
        />
        <p>
          ADS 客户端基于 Gatsby 与 Electron
          开发，用于承载设计系统文档、组件演示与设计资源整合。对仅有 Figma
          查看权限的同学，它还能把多条设计稿链接拼成一张「设计地图」。在团队语境里，大家默认：凡与云盘设计相关的内容，都会在
          ADS 客户端里找到对应落点。
        </p>
        <p>
          Fridge 也被纳入阿里云盘项目，用于把更完整的色板与 icon
          实时同步给使用者。
        </p>
        <p>
          Figma Time Line 是我们借助 Figma 的 Auto
          Layout「搭」出来的排期看板，全组的工作日程都通过它来对齐。
        </p>

        <hr />

        <Heading
          level={1}
          id="阿里云盘设计概览"
          href="#%E9%98%BF%E9%87%8C%E4%BA%91%E7%9B%98%E8%AE%BE%E8%AE%A1%E6%A6%82%E8%A7%88"
          label="Copy link to 阿里云盘设计概览"
        >
          阿里云盘设计概览
        </Heading>
        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad9.jpg"
          alt="阿里云盘设计概览"
        />
        <p>
          阿里云盘在上线初期收获好评之后，为了在行业内做出差异化、参与竞争，团队探索了以「场景」为核心的个人云：用户不仅能把数字资产放进云盘，还能按不同使用场景在云盘内完成消费，而不必反复跳转到其他应用，从而形成「存—用」一体的个人数字资产闭环。
        </p>

        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad10.jpg"
          alt="滑动导航与启动器"
        />
        <p>滑动导航与启动器</p>
        <p>
          滑动导航是一次有趣的探索：我们希望单一导航栏仍能完整呈现「个人云」的能力版图，又不能牺牲可用性。这一方案在设计冲刺阶段我曾持保留态度，但在原型与可用性测试之后我改变了看法；我接手了与滑动导航相关的全部设计工作，并最终推动上线——日后有机会可以再单独展开当时的推演与取舍。
        </p>

        <hr />

        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad11.jpg"
          alt="多功能菜单、分享菜单"
        />
        <p>多功能菜单、分享菜单</p>
        <p>
          多功能菜单既贴合当代产品的操作习惯，又比层层模态与二级页面更轻、更快；相较传统的
          Action sheet，它在布局与信息密度上也更自由。这也是许多优质 iOS 与
          Android 应用正在采用的设计趋势之一。
        </p>

        <hr />

        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad12.jpg"
          alt="音频播放器、视频播放器、放映室"
        />
        <p>音频播放器、视频播放器、放映室</p>

        <hr />

        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad13.jpg"
          alt="占位符"
        />
        <p>占位符</p>

        <hr />

        <Figure
          src="https://mysite2026-blog-cyn6.vercel.app/blog/adrive/ad14.jpg"
          alt="高度统一的桌面端"
        />
        <p>高度统一的桌面端</p>

        <hr />

        <p>
          最后，在阿里云盘与 Teambition
          的这段经历非常充实：不仅让我的设计能力有了明显提升，也结识了许多一路互相促进的伙伴。
        </p>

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
                  Jan 07, 2022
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
                <span className="font-mono tabular-nums text-l2 text-sm">—</span>
              </dd>
            </div>
          </dl>
          <div className="my-6 border-line border-t border-dashed" />
          <div className="gap-x-6 gap-y-4 grid grid-cols-2 lg:grid-cols-3">
            <div className="hidden lg:block font-sans font-semibold text-l1 text-sm">
              Links
            </div>
            <div className="flex flex-col items-start gap-1 font-mono">
              <Link className={FOOTER_LINK} href="/">
                Home
              </Link>
              <button type="button" className={`${FOOTER_LINK} text-left cursor-pointer`}>
                Work
              </button>
              <button type="button" className={`${FOOTER_LINK} text-left cursor-pointer`}>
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
