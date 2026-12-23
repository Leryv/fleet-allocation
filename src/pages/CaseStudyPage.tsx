import {
  ApartmentOutlined,
  BookOutlined,
  BranchesOutlined,
  CodeOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { Collapse, Tabs } from 'antd';
import { DisclaimerBar } from '../components/common/DisclaimerBar';
import { UtilizationTag } from '../components/common/UtilizationTag';
import { AllocationPipelineDiagram } from '../components/diagrams/AllocationPipelineDiagram';
import { FirstFitVsBfdDiagram } from '../components/diagrams/FirstFitVsBfdDiagram';
import { project03 } from '../data/project03';
import { translations } from '../i18n/translations';
import {
  getVisibleContribution,
  getVisibleStatus,
} from '../lib/visibility';
import { useAppSelector } from '../store';
import type { UtilizationClass } from '../types/domain';

export function CaseStudyPage() {
  const locale = useAppSelector((s) => s.ui.locale);
  const t = translations[locale];

  const visibleStatus = getVisibleStatus(project03);
  const visibleContribution = getVisibleContribution(project03);

  const tabItems = [
    {
      key: 'overview',
      label: (
        <span>
          <InfoCircleOutlined className="mr-1.5" />
          {t.caseStudy.tabs.overview}
        </span>
      ),
      children: (
        <div className="space-y-4">
          <section className="rounded-[6px] border border-border bg-bg/40 p-4">
            <h2 className="m-0 text-base font-semibold text-text">
              {t.caseStudy.overviewHeading}
            </h2>
            <div className="mt-2.5 max-w-prose space-y-2 text-[13px] leading-relaxed text-text-muted">
              {t.caseStudy.overviewParagraphs.map((p) => (
                <p key={p} className="m-0">
                  {p}
                </p>
              ))}
              <p className="m-0 pt-1">
                <strong className="text-text">{t.caseStudy.contextLabel}</strong>{' '}
                {t.caseStudy.businessContext}
              </p>
            </div>
          </section>

          <section className="rounded-[6px] border border-border bg-bg/40 p-4">
            <h3 className="m-0 text-sm font-semibold text-text">
              {t.caseStudy.whyFirstFitTitle}
            </h3>
            <p className="m-0 mt-1.5 max-w-prose text-[13px] leading-relaxed text-text-muted">
              {t.caseStudy.problemSummary}
            </p>
            <ul className="m-0 mt-2.5 max-w-prose list-disc space-y-1.5 pl-5 text-[13px] text-text-muted">
              {t.caseStudy.whyFirstFitPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="overflow-hidden rounded-[6px] border border-border bg-surface lg:col-span-7">
              <div className="border-b border-border bg-surface-muted/40 px-3.5 py-2 text-xs font-semibold text-text">
                {t.caseStudy.constraintsHeading}
              </div>
              <div className="divide-y divide-border">
                {project03.constraints.map((c) => (
                  <div key={c.key} className="px-3.5 py-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-text">
                        <span className="mr-1.5 font-mono text-text-muted">
                          0{c.number}
                        </span>
                        {t.constraintDetails[c.key].name}
                      </span>
                      <code className="font-mono text-[10.5px] text-accent">{c.key}</code>
                    </div>
                    <div className="mt-0.5 pl-5 text-text-muted">
                      {t.constraintDetails[c.key].explanation}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-[6px] border border-border bg-surface lg:col-span-5">
              <div className="border-b border-border bg-surface-muted/40 px-3.5 py-2 text-xs font-semibold text-text">
                {t.caseStudy.vsoModelHeading}
              </div>
              <div className="p-3.5">
                <code className="block rounded-[4px] border border-border bg-surface-muted/70 p-2.5 font-mono text-[11.5px] font-semibold text-text">
                  {project03.vsoFormulaText}
                </code>
                <div className="mt-3 divide-y divide-border rounded-[4px] border border-border">
                  {(
                    [
                      'PERFECT',
                      'OPTIMAL',
                      'MODERATE',
                      'LOW',
                      'OVER_CAPACITY',
                    ] as UtilizationClass[]
                  ).map((cls) => (
                    <div key={cls} className="px-3 py-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <UtilizationTag
                          utilizationClass={cls}
                          label={t.classes[cls].label}
                        />
                        <code className="font-mono text-[10.5px] tabular-nums text-text">
                          {t.classes[cls].rule}
                        </code>
                      </div>
                      <div className="mt-1 text-[11.5px] text-text-muted">
                        {t.classes[cls].interpretation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'diagrams',
      label: (
        <span>
          <ApartmentOutlined className="mr-1.5" />
          {t.caseStudy.tabs.diagrams}
        </span>
      ),
      children: (
        <div className="space-y-4">
          <AllocationPipelineDiagram meta={project03.diagrams.pipeline} />
          <FirstFitVsBfdDiagram meta={project03.diagrams.comparison} />
        </div>
      ),
    },
    {
      key: 'algorithms',
      label: (
        <span>
          <BranchesOutlined className="mr-1.5" />
          {t.caseStudy.tabs.algorithms}
        </span>
      ),
      children: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="overflow-hidden rounded-[6px] border border-border bg-surface">
              <div className="border-b border-border bg-surface-muted/40 px-4 py-2 font-mono text-xs font-semibold text-text">
                {t.caseStudy.firstFitStepsTitle}
              </div>
              <ol className="m-0 list-decimal space-y-2 p-4 pl-8 text-[13px] text-text-muted">
                {t.caseStudy.firstFitSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <div className="overflow-hidden rounded-[6px] border border-accent/45 bg-surface">
              <div className="border-b border-border bg-accent/5 px-4 py-2 font-mono text-xs font-semibold text-accent">
                {t.caseStudy.vsoBfdStepsTitle}
              </div>
              <ol className="m-0 list-decimal space-y-2 p-4 pl-8 text-[13px] text-text-muted">
                {t.caseStudy.vsoBfdSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
          <div className="border-l-2 border-accent/70 bg-surface-muted/50 px-3 py-2 text-xs text-text-muted">
            {t.caseStudy.localSearchNote}
          </div>
        </div>
      ),
    },
    {
      key: 'decisions',
      label: (
        <span>
          <BookOutlined className="mr-1.5" />
          {t.caseStudy.tabs.decisions}
        </span>
      ),
      children: (
        <Collapse
          defaultActiveKey={project03.decisions.map((d) => d.id)}
          items={project03.decisions.map((item) => ({
            key: item.id,
            label: <span className="text-[13px] font-semibold text-text">{item.decision}</span>,
            children: (
              <div className="space-y-2.5 text-[13px] text-text-muted">
                <div>
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-text">
                    {t.caseStudy.contextField}
                  </div>
                  <p className="m-0 mt-0.5">{item.context}</p>
                </div>
                <div>
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-text">
                    {t.caseStudy.alternativesField}
                  </div>
                  <ul className="m-0 mt-0.5 list-disc pl-5">
                    {item.alternatives.map((alt) => (
                      <li key={alt}>{alt}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-text">
                    {t.caseStudy.whyField}
                  </div>
                  <p className="m-0 mt-0.5">{item.why}</p>
                </div>
                <div>
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-text">
                    {t.caseStudy.tradeOffField}
                  </div>
                  <p className="m-0 mt-0.5">{item.tradeOff}</p>
                </div>
              </div>
            ),
          }))}
        />
      ),
    },
    {
      key: 'code',
      label: (
        <span>
          <CodeOutlined className="mr-1.5" />
          {t.caseStudy.tabs.code}
        </span>
      ),
      children: (
        <div className="space-y-4">
          {project03.highlights.map((highlight) => (
            <div
              key={highlight.title}
              className="overflow-hidden rounded-[6px] border border-border bg-surface"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted/40 px-4 py-2">
                <span className="text-[13px] font-semibold text-text">
                  {t.caseStudy.highlightTitle}
                </span>
                <span className="wb-badge wb-badge-neutral font-mono text-[10px]">
                  {t.caseStudy.codeLabel}
                </span>
              </div>
              <div className="p-4">
                <p className="m-0 mb-3 max-w-prose text-[13px] text-text-muted">
                  {t.caseStudy.highlightSummary}
                </p>
                {highlight.codeSnippet && (
                  <pre className="m-0 overflow-x-auto rounded-[4px] border border-border bg-surface-muted/70 p-3.5 font-mono text-xs leading-relaxed text-text">
                    <code>{highlight.codeSnippet}</code>
                  </pre>
                )}
              </div>
            </div>
          ))}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="overflow-hidden rounded-[6px] border border-border bg-surface">
              <div className="border-b border-border bg-surface-muted/40 px-4 py-2 text-xs font-semibold text-text">
                {t.caseStudy.limitationsHeading}
              </div>
              <ul className="m-0 list-disc space-y-1.5 p-4 pl-8 text-[13px] text-text-muted">
                {t.caseStudy.limitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="overflow-hidden rounded-[6px] border border-border bg-surface">
              <div className="border-b border-border bg-surface-muted/40 px-4 py-2 text-xs font-semibold text-text">
                {t.caseStudy.learnedHeading}
              </div>
              <ul className="m-0 list-disc space-y-1.5 p-4 pl-8 text-[13px] text-text-muted">
                {t.caseStudy.whatILearned.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Flat Editorial Header */}
      <div className="border-b border-border pb-4">
        <h1 className="m-0 text-2xl font-bold tracking-tight text-text">
          {t.caseStudy.pageTitle}
        </h1>
        <p className="m-0 mt-1 max-w-3xl text-[13px] text-text-muted">
          {t.caseStudy.pageSubtitle}
        </p>
      </div>

      <DisclaimerBar compact />

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <div className="overflow-hidden rounded-[6px] border border-border bg-surface xl:col-span-9">
          <Tabs className="wb-tabs" defaultActiveKey="overview" items={tabItems} />
        </div>

        <aside className="overflow-hidden rounded-[6px] border border-border bg-surface xl:col-span-3">
          <div className="border-b border-border bg-surface-muted/40 px-4 py-2.5 text-[12px] font-semibold text-text">
            {t.caseStudy.atAGlanceTitle}
          </div>
          <dl className="m-0 divide-y divide-border text-xs">
            <div className="px-4 py-3">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                {t.caseStudy.disclosureLabel}
              </dt>
              <dd className="m-0 mt-1 text-text">{t.caseStudy.disclosureValue}</dd>
            </div>
            {visibleStatus && (
              <div className="px-4 py-3">
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                  Status
                </dt>
                <dd className="m-0 mt-1">
                  <span className="wb-badge wb-badge-neutral">{visibleStatus}</span>
                </dd>
              </div>
            )}
            {visibleContribution && (
              <div className="px-4 py-3">
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                  Contribution
                </dt>
                <dd className="m-0 mt-1 text-text-muted">{visibleContribution}</dd>
              </div>
            )}
            <div className="px-4 py-3">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                {t.caseStudy.caseStudyStackLabel}
              </dt>
              <dd className="m-0 mt-1.5 flex flex-wrap gap-1">
                {project03.caseStudyStack.map((s) => (
                  <span key={s} className="wb-badge wb-badge-neutral font-mono text-[10px]">
                    {s}
                  </span>
                ))}
              </dd>
            </div>
            <div className="px-4 py-3">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                {t.caseStudy.simulationStackLabel}
              </dt>
              <dd className="m-0 mt-1.5 flex flex-wrap gap-1">
                {[
                  'React',
                  'TypeScript',
                  'Ant Design v5',
                  'React Router v6',
                  'Redux Toolkit',
                  'Tailwind CSS',
                ].map((s) => (
                  <span key={s} className="wb-badge wb-badge-info font-mono text-[10px]">
                    {s}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
