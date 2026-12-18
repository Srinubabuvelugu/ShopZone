function StatusBadge({ status }) {
    return <span className={`badge ${status.replaceAll(" ", "-")}`}>{status}</span>;
}

export default StatusBadge;
