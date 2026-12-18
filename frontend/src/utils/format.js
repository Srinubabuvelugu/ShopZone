export function formatPrice(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(Number(value));
}

// Flask sends the database's local time labelled as GMT,
// so show it as it is, without converting the time zone.
export function formatDate(value) {
    if (!value) return "-";
    return new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
}

export function imageUrl(filename) {
    return `/api/images/products/${encodeURIComponent(filename)}`;
}
