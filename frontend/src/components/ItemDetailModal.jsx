import { useEffect, useMemo } from "react";
import "../CSS/ItemDetailModal.css";

const CUSTOMIZATION_GROUPS = [
  { key: "fabrics", label: "Fabrics" },
  { key: "eshra", label: "Eshra" },
  { key: "paintings", label: "Paintings" },
  { key: "marble", label: "Marble" },
  { key: "glass", label: "Glass" },
];

const getValueName = (value) =>
  typeof value === "string" ? value : value?.name || value?.label || "";

const ItemDetailModal = ({ item, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const productName = item.product?.name || "Product";
  const productId = item.product?.productId || "—";
  const supplierName = item.supplier?.name || "Not specified";
  const description = item.description?.trim();
  const imageSource = useMemo(() => {
    const images = item.product?.images;
    if (Array.isArray(images)) return images[0] || "";
    return images || item.product?.image || "";
  }, [item.product]);

  const customizationGroups = CUSTOMIZATION_GROUPS.map((group) => ({
    ...group,
    values: (item[group.key] || []).map(getValueName).filter(Boolean),
  })).filter((group) => group.values.length > 0);

  return (
    <div
      className="item-detail-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <article
        className="item-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="item-detail-title"
      >
        <header className="item-detail-header">
          <div className="item-detail-heading">
            <h2 id="item-detail-title">{productName}</h2>
            <span className="item-detail-product-id">Product #{productId}</span>
          </div>
          <button
            type="button"
            className="item-detail-close"
            onClick={onClose}
            aria-label="Close product details"
          >
            ×
          </button>
        </header>

        <div className="item-detail-body">
          <section
            className={`item-detail-overview${
              imageSource ? "" : " item-detail-overview--no-image"
            }`}
          >
            {imageSource && (
              <div className="item-detail-visual">
                <img src={imageSource} alt={productName} />
              </div>
            )}

            <div className="item-detail-summary">
              <div className="item-detail-stat">
                <span>Quantity</span>
                <strong>{item.quantity || 1}</strong>
              </div>
              <div className="item-detail-stat">
                <span>Supplier</span>
                <strong>{supplierName}</strong>
              </div>
            </div>
          </section>

          <section className="item-detail-section">
            <div className="item-detail-section-title">
              <h3>Customizations</h3>
              <span>{customizationGroups.length} selected</span>
            </div>

            {customizationGroups.length > 0 ? (
              <div className="item-detail-options">
                {customizationGroups.map((group) => (
                  <div key={group.key} className="item-detail-option-group">
                    <span className="item-detail-option-label">{group.label}</span>
                    <div className="item-detail-chips">
                      {group.values.map((value, index) => (
                        <span
                          key={`${group.key}-${value}-${index}`}
                          className="item-detail-chip"
                        >
                          {value}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="item-detail-empty">No customizations selected.</div>
            )}
          </section>

          {description && (
            <section className="item-detail-section">
              <div className="item-detail-section-title">
                <h3>Notes</h3>
              </div>
              <p className="item-detail-notes">{description}</p>
            </section>
          )}
        </div>

        <footer className="item-detail-footer">
          <button type="button" onClick={onClose}>
            Done
          </button>
        </footer>
      </article>
    </div>
  );
};

export default ItemDetailModal;
