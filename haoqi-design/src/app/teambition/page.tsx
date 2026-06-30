import Link from "next/link";
import { HOVER_BOX, cx } from "@/lib/cx";

export const metadata = { title: "Teambition" };

/**
 * Project case study: Teambition (route /teambition).
 *
 * Reconstructed verbatim from the captured SSR HTML. The persistent chrome
 * (header, canvases, fixed scroll container) comes from the Shell in the root
 * layout; this page renders only the MDX <article> body: the title block, the
 * "work in progress" prose, and the metadata footer.
 */
export default function TeambitionPage() {
  return (
    <article
      data-mdx-article="true"
      className="mx-auto px-6 py-18 lg:py-24 w-full max-w-[880px] text-l1"
    >
      <div className="space-y-4 [&_p]:text-sm [&_p]:text-l1 [&_p]:leading-relaxed lg:[&_p]:text-base [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-0 [&_ul]:space-y-0 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-0 [&_ol]:space-y-0 [&_li]:text-l1 [&_li]:leading-relaxed [&_li::marker]:text-[var(--selection-bg)] [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--selection-bg)] [&_blockquote]:pl-4 [&_blockquote]:text-l2 [&_blockquote_p]:text-l2 [&_blockquote_li]:text-l2 [&_blockquote_strong]:text-l2 [&_blockquote_em]:text-l2 [&_blockquote_a]:!text-l2 [&_blockquote_a]:underline [&_blockquote_a]:underline-offset-4 [&_blockquote_a]:decoration-[color:var(--label-3)] [&_blockquote_a]:transition-colors [&_blockquote_a]:lg:hover:!text-l1 [&_blockquote_a]:lg:hover:decoration-[color:var(--label-2)] [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-[rgba(var(--label-d),0.08)] [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.9em] [&_:not(pre)>code]:text-l1 [&_hr]:my-8 [&_hr]:h-px [&_hr]:w-full [&_hr]:border-0 [&_hr]:bg-line [&_u]:no-underline [&_u]:pb-[6px] [&_u]:[box-decoration-break:clone] [&_u]:[-webkit-box-decoration-break:clone] [&_u]:[background-image:radial-gradient(circle_at_center,var(--color-l2)_0.65px,transparent_0.7px)] [&_u]:[background-size:5px_3px] [&_u]:[background-repeat:repeat-x] [&_u]:[background-position:left_bottom]">
        <header className="pt-[10vh]">
          <h1
            className="font-bold text-3xl! text-l1 lg:text-5xl! leading-tight tracking-tight"
            style={{ fontVariationSettings: '"wdth" 120' }}
          >
            Teambition
          </h1>
          <p className="mt-1 tabular-nums text-l2! text-sm! lg:text-base! leading-relaxed">
            May 31, 2026
          </p>
          <div className="mt-2 border-line border-b" />
          <p className="pt-3 text-l2! text-sm! lg:text-base! leading-relaxed">
            2018-2020
          </p>
        </header>

        <div className="[&_p+p]:mt-3 [&_p]:mb-0 text-l2 [&_p]:text-l2! text-sm lg:text-base leading-relaxed">
          <p>Work in progress — this page is not finished yet.</p>
          <p>
            From 2018 to 2020, I worked on product and design at Teambition
            (Alibaba), focused on collaboration and project management. More
            details coming soon.
          </p>
          <p>
            <a
              href="https://www.teambition.com/"
              className="text-[color:var(--label-1)] underline underline-offset-4 decoration-[color:var(--label-3)] transition-colors lg:hover:decoration-[color:var(--label-2)]"
              target="_blank"
              rel="noopener noreferrer"
            >
              teambition.com
            </a>
          </p>
        </div>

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
                className={cx(
                  HOVER_BOX,
                  "inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors",
                )}
                href="/"
              >
                Home
              </Link>
              <button
                type="button"
                className={cx(
                  HOVER_BOX,
                  "inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors text-left cursor-pointer",
                )}
              >
                Work
              </button>
              <button
                type="button"
                className={cx(
                  HOVER_BOX,
                  "inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors text-left cursor-pointer",
                )}
              >
                Contact
              </button>
            </div>
            <div className="flex flex-col items-start gap-1 font-mono">
              <a
                href="https://twitter.com/wenhaoqi"
                target="_blank"
                rel="noopener noreferrer"
                className={cx(
                  HOVER_BOX,
                  "inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors",
                )}
              >
                Twitter/X
              </a>
              <a
                href="https://github.com/wenhaoqiasd"
                target="_blank"
                rel="noopener noreferrer"
                className={cx(
                  HOVER_BOX,
                  "inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors",
                )}
              >
                GitHub
              </a>
              <a
                href="https://www.figma.com/@wenhaoqi"
                target="_blank"
                rel="noopener noreferrer"
                className={cx(
                  HOVER_BOX,
                  "inline-block -mx-1 px-1 py-0.5 text-l2 lg:hover:text-l1 text-sm transition-colors",
                )}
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
