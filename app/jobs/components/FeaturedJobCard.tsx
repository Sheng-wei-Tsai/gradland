import EIcon from '@/components/icons/EIcon';
import type { FeaturedListing } from '@/app/api/jobs/listings/route';

/** Paid listing posted directly by an employer via /post-a-role. */
export default function FeaturedJobCard({ listing }: { listing: FeaturedListing }) {
  return (
    <article className="job-card job-card-featured" style={{ position: 'relative' }}>
      <span className="tag tag-featured" style={{ position: 'absolute', top: '1rem', right: '1rem' }}>★ Featured</span>
      <div style={{ marginBottom: '0.75rem', paddingRight: '5rem' }}>
        <h3 className="job-card-title">{listing.title}</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
          {listing.company} · {listing.location}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          <span className="tag">{listing.job_type}</span>
          {listing.salary && (
            <span className="tag" style={{ color: 'var(--terracotta)', display: 'inline-flex', alignItems: 'center', gap: '0.25em' }}>
              <EIcon name="coin" size={12} />{listing.salary}
            </span>
          )}
          <span className="tag tag-featured-source">Direct listing</span>
        </div>
      </div>
      <p style={{
        fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '0.75rem',
        overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
      }}>
        {listing.description}
      </p>
      <a href={listing.apply_url} target="_blank" rel="noopener noreferrer" style={{
        display: 'inline-flex', alignItems: 'center', minHeight: '44px', background: 'var(--gold)', color: 'var(--ink)',
        padding: '0.4rem 1.1rem', borderRadius: '99px', fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none',
      }}>
        Apply →
      </a>
    </article>
  );
}
