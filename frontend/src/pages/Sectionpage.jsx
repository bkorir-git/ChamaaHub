
export default function SectionPage({ title }) {
  return (
    <div className="dashboard-section">
      <h4>{title}</h4>
      <p className="text-secondary mb-0">
        The {title.toLowerCase()} section will be developed here.
      </p>
    </div>
  );
}
