import { AtAGlance } from './components/case-study/AtAGlance';
import { ConstraintsTable } from './components/case-study/ConstraintsTable';
import { DecisionRecordCard } from './components/case-study/DecisionRecordCard';
import { TableOfContents } from './components/case-study/TableOfContents';
import { FleetAllocationDemo } from './components/demos/FleetAllocationDemo';
import { AllocationPipelineDiagram } from './components/diagrams/AllocationPipelineDiagram';
import { FirstFitVsBfdDiagram } from './components/diagrams/FirstFitVsBfdDiagram';
import { SiteFooter } from './components/layout/SiteFooter';
import { SiteHeader } from './components/layout/SiteHeader';
import { SkipLink } from './components/layout/SkipLink';
import { profile } from './data/profile';
import { project03 } from './data/project03';

export function App() {
  return (
    <div className="min-h-screen bg-bg text-text">
      <SkipLink />
      <SiteHeader authorName={profile.name} caseStudyLabel={project03.shortTitle} />

      <main id="main-content" className="mx-auto max-w-page px-4 py-10 sm:px-6 sm:py-14">
        <header className="border-b border-border pb-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
            Project {project03.number} · Sanitized Algorithmic Case Study
          </p>
          <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {project03.title}
          </h1>
          <p className="mt-3 max-w-prose text-base text-text-muted sm:text-lg">
            {project03.summary}
          </p>
          <p className="mt-4 inline-block rounded-md border border-border bg-surface-muted px-3 py-1.5 text-xs text-text-muted">
            {project03.availabilityNote}
          </p>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0 space-y-14">
            <section id="overview" aria-labelledby="overview-heading" className="space-y-4">
              <h2 id="overview-heading" className="text-2xl font-semibold tracking-tight text-text">
                Overview
              </h2>
              <div className="max-w-prose space-y-3 text-base text-text-muted">
                {project03.overview.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <p className="max-w-prose text-sm text-text-muted">
                <strong className="text-text">Context:</strong> {project03.businessContext}
              </p>
              <div className="rounded-lg border border-border bg-surface p-5">
                <h3 className="text-base font-semibold text-text">Why simple FIRST_FIT falls short</h3>
                <p className="mt-1.5 max-w-prose text-sm text-text-muted">
                  {project03.problemSummary}
                </p>
                <ul className="mt-3 max-w-prose list-disc space-y-1.5 pl-5 text-sm text-text-muted">
                  {project03.whyFirstFitFallsShort.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </section>

            <section
              id="interactive-demo"
              aria-labelledby="demo-heading"
              className="space-y-4"
            >
              <div>
                <h2 id="demo-heading" className="text-2xl font-semibold tracking-tight text-text">
                  Interactive Side-by-Side Comparison
                </h2>
                <p className="mt-1 max-w-prose text-sm text-text-muted">
                  Switch presets, add or edit delivery orders, or toggle active vehicles to inspect how FIRST_FIT and VSO-BFD + Local Search allocate the exact same input.
                </p>
              </div>
              <FleetAllocationDemo
                simulationDisclaimer={project03.simulationDisclaimer}
                illustrativeDisclaimer={project03.illustrativeDisclaimer}
              />
            </section>

            <section id="constraints" aria-labelledby="constraints-heading" className="space-y-5">
              <h2 id="constraints-heading" className="text-2xl font-semibold tracking-tight text-text">
                Constraints &amp; VSO Utilization Model
              </h2>
              <ConstraintsTable
                constraints={project03.constraints}
                utilizationRules={project03.utilizationRules}
                formulaText={project03.vsoFormulaText}
              />
            </section>

            <section id="diagrams" aria-labelledby="diagrams-heading" className="space-y-6">
              <h2 id="diagrams-heading" className="text-2xl font-semibold tracking-tight text-text">
                Pipeline Diagrams
              </h2>
              <AllocationPipelineDiagram meta={project03.diagrams.pipeline} />
              <FirstFitVsBfdDiagram meta={project03.diagrams.comparison} />
            </section>

            <section id="algorithms" aria-labelledby="algorithms-heading" className="space-y-5">
              <h2 id="algorithms-heading" className="text-2xl font-semibold tracking-tight text-text">
                Algorithm Breakdown
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                <article className="rounded-lg border border-border bg-surface p-5">
                  <h3 className="font-mono text-base font-semibold text-text">FIRST_FIT</h3>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-text-muted">
                    {project03.algorithmSteps.firstFit.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </article>
                <article className="rounded-lg border border-accent/50 bg-surface p-5">
                  <h3 className="font-mono text-base font-semibold text-text">
                    VSO-Aware BFD + Local Search
                  </h3>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-text-muted">
                    {project03.algorithmSteps.vsoBfd.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </article>
              </div>
              <p className="max-w-prose rounded-md border border-border bg-surface-muted px-4 py-3 text-xs text-text-muted">
                {project03.algorithmSteps.localSearchNote}
              </p>
            </section>

            <section id="decisions" aria-labelledby="decisions-heading" className="space-y-5">
              <h2 id="decisions-heading" className="text-2xl font-semibold tracking-tight text-text">
                Important Technical Decisions
              </h2>
              <div className="space-y-4">
                {project03.decisions.map((item) => (
                  <DecisionRecordCard key={item.id} item={item} />
                ))}
              </div>
            </section>

            <section id="highlights" aria-labelledby="highlights-heading" className="space-y-6">
              <h2 id="highlights-heading" className="text-2xl font-semibold tracking-tight text-text">
                Implementation Highlights, Limitations &amp; Lessons
              </h2>

              {project03.highlights.map((highlight) => (
                <article
                  key={highlight.title}
                  className="rounded-lg border border-border bg-surface p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-text">{highlight.title}</h3>
                    {highlight.codeLabel && (
                      <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-text-muted">
                        {highlight.codeLabel}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 max-w-prose text-sm text-text-muted">{highlight.summary}</p>
                  {highlight.codeSnippet && (
                    <pre className="mt-4 overflow-x-auto rounded-md border border-border bg-surface-muted p-4 text-xs leading-relaxed text-text">
                      <code>{highlight.codeSnippet}</code>
                    </pre>
                  )}
                </article>
              ))}

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-surface p-5">
                  <h3 className="text-base font-semibold text-text">Trade-offs &amp; Limitations</h3>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-text-muted">
                    {project03.limitations.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-border bg-surface p-5">
                  <h3 className="text-base font-semibold text-text">What I Learned</h3>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-text-muted">
                    {project03.whatILearned.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <AtAGlance project={project03} />
            <TableOfContents items={project03.toc} />
          </aside>
        </div>
      </main>

      <SiteFooter profile={profile} />
    </div>
  );
}
