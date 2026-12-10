
export default function PageHeader({ title, description, action, onAction }) {
    return (
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
            <div>
                <h4 className="fw-bold mb-1">{title}</h4>
                <p className="text-secondary mb-0">{description}</p>
            </div>

            {action && (
                <button className="btn btn-primary" onClick={onAction}>
                    {action}
                </button>
            )}
        </div>
    );
}
