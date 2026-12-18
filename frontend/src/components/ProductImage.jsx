import { useState } from "react";
import { ImageOff } from "lucide-react";
import { imageUrl } from "../utils/format";

// Product photo, with an icon when the photo is missing
function ProductImage({ filename, alt = "" }) {

    const [failed, setFailed] = useState(false);

    return (
        <span className="product-image">
            {filename && !failed
                ? <img src={imageUrl(filename)} alt={alt} loading="lazy" onError={() => setFailed(true)} />
                : <ImageOff aria-label="No photo" />}
        </span>
    );
}

export default ProductImage;
