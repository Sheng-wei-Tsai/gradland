import EIcon from '@/components/icons/EIcon';
import { sanitizeSalaryDisplay } from '@/lib/jobs/classify';
import type { FeaturedListing } from '@/app/api/jobs/listings/route';

/** Paid listing posted directly by an employer via /post-a-role. */
export default function FeaturedJobCard({ listing }: { listing: FeaturedListing }) {
  const salary = sanitizeSalaryDisplay(listing.salary);
  return (
    <article className="job-card job-card-featured" style={{ position: 'relative' }}>
      <span className="tag tag-featured" style={{ position: 'absolute', top: '1rem', right: '1rem' }}>★ Featured</span>
      <div style={{ marginBottom: '0.75rem', paddingRight: '5.5rem' }}>
        <h3 className="job-card-title">{listing.title}</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 0.55rem' }}>
          {listing.company} · {listing.location}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          <span className="tag">{listing.job_type}</span>
          {salary && (
            <span className="tag tag-salary">
              <EIcon name="coin" size={12} />{salary}
            </span>
          )}
          <span className="tag tag-featured-source">Direct listing</span>
        </div>
      </div>
      <p style={{
        fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.62, marginBottom: '0.85rem',
        overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
      }}>
        {listing.description}
      </p>
      <a href={listing.apply_url} target="_blank" rel="noopener noreferrer" className="job-apply-link">
        Apply →
      </a>
    </article>
  );
}
