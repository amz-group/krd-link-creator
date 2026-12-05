import React from 'react';
import { ArrowUpRight, ExternalLink, Globe } from 'lucide-react';
import { Translations } from '../i18n/translations';

interface AboutViewProps {
  t: Translations;
  onStartBuilding: () => void;
}

const CREATOR_URL = 'https://krdgroup.dev';

export const AboutView: React.FC<AboutViewProps> = ({
  t,
  onStartBuilding,
}) => {
  const pillars = [
    {
      title: t.about.pillar1Title,
      desc: t.about.pillar1Desc,
    },
    {
      title: t.about.pillar2Title,
      desc: t.about.pillar2Desc,
    },
    {
      title: t.about.pillar3Title,
      desc: t.about.pillar3Desc,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Midnight Blue Hero Anchor */}
      <section className="relative overflow-hidden rounded-xl bg-[#0A1128] border border-[#172554] px-6 py-8 sm:px-9 sm:py-10 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-20 w-72 h-72 rounded-full opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(37,99,235,0.65) 0%, rgba(10,17,40,0) 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 start-12 w-64 h-64 rounded-full opacity-20"
          style={{
            background:
              'radial-gradient(circle, rgba(234,179,8,0.55) 0%, rgba(10,17,40,0) 72%)',
          }}
        />

        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#FACC15]">
            {t.about.kicker}
          </p>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
            {t.about.title}
          </h1>
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#CBD5E1]">
            {t.about.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={CREATOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.about.visitCreatorBtn}</span>
              <ArrowUpRight className="w-4 h-4 text-[#FACC15]" />
            </a>

            <button
              type="button"
              onClick={onStartBuilding}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-[#E2E8F0] bg-[#101B3B] hover:bg-[#16244D] border border-[#253D7D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{t.about.startBuildingBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Creator Group Spotlight — KRD Group */}
      <section className="rounded-xl bg-[#FFFFFF] border border-[#DCE4F0] p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-semibold text-[#B47B12]">
              {t.about.creatorKicker}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B132B]">
                {t.about.creatorTitle}
              </h2>
              <span aria-hidden="true" className="text-[#CBD5E1]">
                ·
              </span>
              <a
                href={CREATOR_URL}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline underline-offset-4 transition-colors"
              >
                <span>krdgroup.dev</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#475569]">
              {t.about.creatorBody}
            </p>
          </div>

          <div className="lg:col-span-5 lg:border-s lg:border-[#E2E8F0] lg:ps-8">
            <dl className="divide-y divide-[#EEF2F7] text-sm">
              <div className="py-3 first:pt-0 flex items-center justify-between gap-4">
                <dt className="text-[#64748B]">{t.about.creatorLabel}</dt>
                <dd className="font-semibold text-[#0B132B]">
                  {t.about.creatorTitle}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[#64748B]">{t.about.websiteLabel}</dt>
                <dd>
                  <a
                    href={CREATOR_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline underline-offset-4 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#B47B12] shrink-0" />
                    <span>https://krdgroup.dev</span>
                  </a>
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[#64748B]">{t.about.platformLabel}</dt>
                <dd className="font-medium text-[#0B132B]">
                  Central Link <span className="text-[#B47B12]">(cLink)</span>
                </dd>
              </div>
              <div className="py-3 last:pb-0 flex items-center justify-between gap-4">
                <dt className="text-[#64748B]">{t.about.languagesLabel}</dt>
                <dd className="font-medium text-[#334155]">
                  {t.about.languagesValue}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Core Platform Pillars */}
      <section className="rounded-xl bg-[#FFFFFF] border border-[#DCE4F0] p-6 sm:p-8">
        <h2 className="text-base sm:text-lg font-semibold text-[#0B132B]">
          {t.about.pillarsTitle}
        </h2>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-[#E2E8F0] rtl:md:divide-x-reverse">
          {pillars.map((pillar, idx) => (
            <div
              key={pillar.title}
              className={
                idx === 0
                  ? 'md:pe-6'
                  : idx === 1
                    ? 'md:px-6 border-t md:border-t-0 border-[#EEF2F7] pt-5 md:pt-0'
                    : 'md:ps-6 border-t md:border-t-0 border-[#EEF2F7] pt-5 md:pt-0'
              }
            >
              <h3 className="text-sm font-semibold text-[#0B132B]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
