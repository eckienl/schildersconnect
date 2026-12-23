import Link from 'next/link';
import { budgetLabel } from '@/lib/budget';
import { shortPostcode } from '@/lib/sanitize';
import { MAX_RESPONSES_PER_JOB } from '@/lib/config';
import { Icon } from '@/app/components/Icon';

const titleCase = (s: string) => (s || '').toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());

/** One job in the painter's list: what and where on the left, the customer's budget and how busy it is on the right. */
export function JobRow({ job: j }: { job: any }) {
  const count = j.responses?.[0]?.count ?? 0;
  const budget = budgetLabel(j).replace(/^Budget: /, '').replace(/^Richtprijs klant: /, '');
  return (
    <Link href={`/schilder/klus/${j.id}`} className="job-row">
      <div className="job-row-main">
        <span className="job-row-type">{j.job_type}, {j.location_type}</span>
        <h3>{j.title}</h3>
        <div className="job-row-meta">
          <span><Icon name="pin" size={15} />{titleCase(j.city)} ({shortPostcode(j.postcode)})</span>
          <span>ca. {j.surface_m2} m²</span>
          {j.timing && <span><Icon name="clock" size={15} />{j.timing}</span>}
          {j.photos?.length > 0 && <span><Icon name="camera" size={15} />{j.photos.length} foto’s</span>}
        </div>
      </div>
      <div className="job-row-side">
        <span className="job-row-budget">{budget}</span>
        <span className="job-row-budget-lbl">richtprijs klant</span>
        <span className="job-row-count">{count === 0 ? `Wees de eerste, nog ${MAX_RESPONSES_PER_JOB} plekken vrij` : `Nog ${Math.max(0, MAX_RESPONSES_PER_JOB - count)} van ${MAX_RESPONSES_PER_JOB} plekken vrij`}</span>
      </div>
      <span className="job-row-go" aria-hidden="true"><Icon name="arrow" size={20} /></span>
    </Link>
  );
}
