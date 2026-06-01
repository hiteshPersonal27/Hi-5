import { getLaptopEnquiryLink, formatPrice } from '../utils/whatsapp';

/**
 * LaptopCard Component
 * Displays individual laptop with specs and WhatsApp button
 */
function LaptopCard({ laptop }) {
    const primaryImage = Array.isArray(laptop.images) && laptop.images.length > 0
        ? laptop.images[0]
        : laptop.image_url || 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=400';

    const condition = laptop.condition || (Number(laptop.stock) > 0 ? 'In Stock' : 'Out of Stock');

    const specRows = [
        laptop.brand ? { icon: '🏷️', value: laptop.brand } : null,
        laptop.processor ? { icon: '⚡', value: laptop.processor } : null,
        laptop.ram ? { icon: '🧠', value: laptop.ram } : null,
        laptop.storage ? { icon: '💽', value: laptop.storage } : null,
        laptop.graphics ? { icon: '🎮', value: laptop.graphics } : null,
        laptop.display ? { icon: '🖥️', value: laptop.display } : null,
        laptop.warranty ? { icon: '🛡️', value: laptop.warranty } : null,
        laptop.stock !== undefined ? { icon: '📦', value: `${laptop.stock} in stock` } : null,
        laptop.description ? { icon: '📝', value: laptop.description } : null,
    ].filter(Boolean);

    // Get condition badge color
    const getConditionClass = (condition) => {
        const normalizedCondition = condition.toLowerCase();

        switch (normalizedCondition) {
            case 'new': return 'badge-new';
            case 'imported': return 'badge-imported';
            case 'used': return 'badge-used';
            case 'in stock': return 'badge-new';
            case 'out of stock': return 'badge-used';
            default: return '';
        }
    };

    return (
        <div className="laptop-card">
            {/* Laptop Image */}
            <div className="laptop-image-container">
                <img
                    src={primaryImage}
                    alt={laptop.name}
                    className="laptop-image"
                    loading="lazy"
                />
                <span className={`condition-badge ${getConditionClass(condition)}`}>
                    {condition}
                </span>
            </div>

            {/* Laptop Details */}
            <div className="laptop-details">
                <h3 className="laptop-name">{laptop.name}</h3>

                <div className="laptop-specs">
                    {specRows.map((spec, index) => (
                        <div key={index} className="spec-row">
                            <span className="spec-icon">{spec.icon}</span>
                            <span className="spec-text">{spec.value}</span>
                        </div>
                    ))}
                </div>

                <div className="laptop-footer">
                    <span className="laptop-price">{formatPrice(laptop.price)}</span>
                    <a
                        href={getLaptopEnquiryLink(laptop)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-whatsapp"
                    >
                        <span className="whatsapp-icon">📱</span>
                        Send on WhatsApp
                    </a>
                </div>
            </div>
        </div>
    );
}

export default LaptopCard;
