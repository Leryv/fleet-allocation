import {
  ApartmentOutlined,
  BookOutlined,
  BranchesOutlined,
  CodeOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { Card, Col, Collapse, Row, Tabs, Tag, Typography } from 'antd';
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

const { Title, Paragraph, Text } = Typography;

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
        <div className="space-y-5">
          <Card size="small" className="border-border bg-surface">
            <Title level={2} className="!m-0 !text-lg !font-semibold text-text">
              {t.caseStudy.overviewHeading}
            </Title>
            <div className="mt-3 max-w-prose space-y-2.5 text-sm text-text-muted">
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
          </Card>

          <Card size="small" className="border-border bg-surface">
            <Title level={3} className="!m-0 !text-base !font-semibold text-text">
              {t.caseStudy.whyFirstFitTitle}
            </Title>
            <Paragraph className="!mb-0 !mt-1.5 max-w-prose text-sm text-text-muted">
              {t.caseStudy.problemSummary}
            </Paragraph>
            <ul className="m-0 mt-3 max-w-prose list-disc space-y-1.5 pl-5 text-sm text-text-muted">
              {t.caseStudy.whyFirstFitPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </Card>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={13}>
              <Card
                size="small"
                className="h-full border-border bg-surface"
                title={
                  <span className="text-sm font-semibold text-text">
                    {t.caseStudy.constraintsHeading}
                  </span>
                }
              >
                <div className="space-y-2">
                  {project03.constraints.map((c) => (
                    <div
                      key={c.key}
                      className="rounded-md border border-border bg-bg px-3 py-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-text">
                          {c.number}. {t.constraintDetails[c.key].name}
                        </span>
                        <code className="text-[11px] text-accent">{c.key}</code>
                      </div>
                      <div className="mt-0.5 text-text-muted">
                        {t.constraintDetails[c.key].explanation}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </Col>
            <Col xs={24} lg={11}>
              <Card
                size="small"
                className="h-full border-border bg-surface"
                title={
                  <span className="text-sm font-semibold text-text">
                    {t.caseStudy.vsoModelHeading}
                  </span>
                }
              >
                <code className="block rounded-md border border-border bg-surface-muted p-3 text-xs font-semibold text-text">
                  {project03.vsoFormulaText}
                </code>
                <div className="mt-3 space-y-2">
                  {(['PERFECT', 'OPTIMAL', 'MODERATE', 'LOW', 'OVER_CAPACITY'] as UtilizationClass[]).map(
                    (cls) => (
                      <div
                        key={cls}
                        className="rounded-md border border-border bg-bg px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <UtilizationTag
                            utilizationClass={cls}
                            label={t.classes[cls].label}
                          />
                          <code className="text-[11px] text-text">{t.classes[cls].rule}</code>
                        </div>
                        <div className="mt-1 text-text-muted">
                          {t.classes[cls].interpretation}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </Card>
            </Col>
          </Row>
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
        <div className="space-y-5">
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
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Card
                size="small"
                className="h-full border-border bg-surface"
                title={
                  <span className="font-mono text-sm font-semibold text-text">
                    {t.caseStudy.firstFitStepsTitle}
                  </span>
                }
              >
                <ol className="m-0 list-decimal space-y-2 pl-5 text-sm text-text-muted">
                  {t.caseStudy.firstFitSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card
                size="small"
                className="h-full border-sky-500/40 bg-surface"
                title={
                  <span className="font-mono text-sm font-semibold text-accent">
                    {t.caseStudy.vsoBfdStepsTitle}
                  </span>
                }
              >
                <ol className="m-0 list-decimal space-y-2 pl-5 text-sm text-text-muted">
                  {t.caseStudy.vsoBfdSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </Card>
            </Col>
          </Row>
          <div className="rounded-lg border border-border bg-surface-muted px-4 py-3 text-xs text-text-muted">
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
            label: <span className="font-semibold text-text">{item.decision}</span>,
            children: (
              <div className="space-y-3 text-sm text-text-muted">
                <div>
                  <Text strong className="text-xs uppercase tracking-wider text-text">
                    {t.caseStudy.contextField}
                  </Text>
                  <p className="m-0 mt-0.5">{item.context}</p>
                </div>
                <div>
                  <Text strong className="text-xs uppercase tracking-wider text-text">
                    {t.caseStudy.alternativesField}
                  </Text>
                  <ul className="m-0 mt-0.5 list-disc pl-5">
                    {item.alternatives.map((alt) => (
                      <li key={alt}>{alt}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <Text strong className="text-xs uppercase tracking-wider text-text">
                    {t.caseStudy.whyField}
                  </Text>
                  <p className="m-0 mt-0.5">{item.why}</p>
                </div>
                <div>
                  <Text strong className="text-xs uppercase tracking-wider text-text">
                    {t.caseStudy.tradeOffField}
                  </Text>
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
            <Card
              key={highlight.title}
              size="small"
              className="border-border bg-surface"
              title={
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-text">
                    {t.caseStudy.highlightTitle}
                  </span>
                  <Tag className="m-0 text-[11px]">{t.caseStudy.codeLabel}</Tag>
                </div>
              }
            >
              <Paragraph className="!mb-3 max-w-prose text-sm text-text-muted">
                {t.caseStudy.highlightSummary}
              </Paragraph>
              {highlight.codeSnippet && (
                <pre className="m-0 overflow-x-auto rounded-lg border border-border bg-surface-muted p-4 text-xs leading-relaxed text-text">
                  <code>{highlight.codeSnippet}</code>
                </pre>
              )}
            </Card>
          ))}

          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Card
                size="small"
                className="h-full border-border bg-surface"
                title={
                  <span className="text-sm font-semibold text-text">
                    {t.caseStudy.limitationsHeading}
                  </span>
                }
              >
                <ul className="m-0 list-disc space-y-1.5 pl-5 text-sm text-text-muted">
                  {t.caseStudy.limitations.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card
                size="small"
                className="h-full border-border bg-surface"
                title={
                  <span className="text-sm font-semibold text-text">
                    {t.caseStudy.learnedHeading}
                  </span>
                }
              >
                <ul className="m-0 list-disc space-y-1.5 pl-5 text-sm text-text-muted">
                  {t.caseStudy.whatILearned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Card>
            </Col>
          </Row>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <Title level={1} className="!m-0 !text-2xl !font-bold text-text">
          {t.caseStudy.pageTitle}
        </Title>
        <Paragraph className="!mb-0 !mt-1 max-w-3xl text-sm text-text-muted">
          {t.caseStudy.pageSubtitle}
        </Paragraph>
      </div>

      <DisclaimerBar />

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={18}>
          <Card size="small" className="border-border bg-surface">
            <Tabs defaultActiveKey="overview" items={tabItems} />
          </Card>
        </Col>
        <Col xs={24} xl={6}>
          <Card
            size="small"
            className="border-border bg-surface"
            title={
              <span className="text-sm font-semibold text-text">
                {t.caseStudy.atAGlanceTitle}
              </span>
            }
          >
            <dl className="m-0 space-y-3 text-xs">
              <div>
                <dt className="font-semibold text-text">{t.caseStudy.disclosureLabel}</dt>
                <dd className="m-0 mt-0.5 text-text-muted">{t.caseStudy.disclosureValue}</dd>
              </div>
              {visibleStatus && (
                <div>
                  <dt className="font-semibold text-text">Status</dt>
                  <dd className="m-0 mt-0.5">
                    <Tag>{visibleStatus}</Tag>
                  </dd>
                </div>
              )}
              {visibleContribution && (
                <div>
                  <dt className="font-semibold text-text">Contribution</dt>
                  <dd className="m-0 mt-0.5 text-text-muted">{visibleContribution}</dd>
                </div>
              )}
              <div>
                <dt className="font-semibold text-text">
                  {t.caseStudy.caseStudyStackLabel}
                </dt>
                <dd className="m-0 mt-1 flex flex-wrap gap-1">
                  {project03.caseStudyStack.map((s) => (
                    <Tag key={s} className="m-0 text-[11px]">
                      {s}
                    </Tag>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-text">
                  {t.caseStudy.simulationStackLabel}
                </dt>
                <dd className="m-0 mt-1 flex flex-wrap gap-1">
                  {['React', 'TypeScript', 'Ant Design v5', 'React Router v6', 'Redux Toolkit', 'Tailwind CSS'].map(
                    (s) => (
                      <Tag key={s} color="blue" className="m-0 text-[11px]">
                        {s}
                      </Tag>
                    ),
                  )}
                </dd>
              </div>
            </dl>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
