// Load Razorpay's payment popup script only when it is needed
export function loadRazorpay() {
    return new Promise((resolve, reject) => {
        if (window.Razorpay) {
            resolve();
            return;
        }
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve();
        script.onerror = () => {
            script.remove();
            reject(new Error("Could not load Razorpay. Check your internet connection."));
        };
        document.body.appendChild(script);
    });
}
