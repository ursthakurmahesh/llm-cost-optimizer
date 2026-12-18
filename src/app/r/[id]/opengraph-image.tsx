import { ImageResponse } from 'next/og';
import { money, toPublicReport } from '@/lib/shareReport';
import { getStore } from '@/lib/store';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Meterline LLM cost report: what this workload could save';

/**
 * The preview card. It is drawn from the stored report, so the number in the
 * card is the same number on the page: a link that overstates the saving in the
 * timeline is worse than no card at all.
 *
 * Every box states display:flex explicitly. The image renderer refuses a box
 * with more than one child that has no display, and a conditional child can
 * flip that without the JSX looking any different.
 */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getStore().getReport(id);
  const pub = report ? toPublicReport(report) : null;

  const annual = pub ? money(pub.headline.annualSaving) : '$0';
  const percent = pub ? `${pub.headline.savingPercent}% of the bill` : 'Free report';
  const subtitle = pub
    ? `${money(pub.headline.currentMonthly)} a month today, ${money(pub.headline.optimisedMonthly)} after every lever.`
    : 'Describe a workload and see what it should cost.';

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          background: '#0a0a0a',
          color: '#fafafa',
          padding: '64px 72px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#34d399',
              color: '#052e1b',
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            M
          </div>
          <div style={{ display: 'flex', fontSize: 28, marginLeft: 16 }}>Meterline</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 30, color: '#a3a3a3' }}>
            This workload could save
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 8 }}>
            <div style={{ display: 'flex', fontSize: 132, fontWeight: 700, lineHeight: 1 }}>
              {annual}
            </div>
            <div style={{ display: 'flex', fontSize: 44, color: '#34d399', marginLeft: 24 }}>
              a year
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: 30, color: '#d4d4d4', marginTop: 20 }}>
            {subtitle}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', fontSize: 26, color: '#a3a3a3' }}>
            Free LLM cost report, no login
          </div>
          <div style={{ display: 'flex', fontSize: 26, color: '#34d399' }}>{percent}</div>
        </div>
      </div>
    ),
    size,
  );
}
