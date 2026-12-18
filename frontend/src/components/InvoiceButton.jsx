import { useState } from "react";
import { Download } from "lucide-react";
import { useShop } from "../context/ShopContext";
import API from "../services/api";

function InvoiceButton({ orderid }) {

    const { showToast } = useShop();
    const [loading, setLoading] = useState(false);

    const handleDownload = async () => {
        setLoading(true);
        try {
            // blob = file data. Make a temporary link to it and click the link.
            const response = await API.get(`/orders/${orderid}/invoice`, { responseType: "blob" });
            const url = URL.createObjectURL(response.data);
            const link = document.createElement("a");
            link.href = url;
            link.download = `ShopZone-invoice-${orderid}.pdf`;
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch {
            showToast("Could not download the invoice. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <button className="btn-light" onClick={handleDownload} disabled={loading}>
            <Download size={18} /> {loading ? "Preparing..." : "Download invoice"}
        </button>
    );
}

export default InvoiceButton;
