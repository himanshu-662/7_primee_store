import React, { useState } from 'react';
import { Edit3, ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import { CATEGORIES, type Product, type ProductImageSlide } from '../data/products';
import { api, resolveMediaUrl } from '../api/client';
import { formatINR } from '../utils/currency';

interface UploadedImageDraft {
  dataUrl?: string;
  url?: string;
  label: string;
  viewMode: ProductImageSlide['viewMode'];
}

interface Props {
  products: Product[];
  onProductCreated: (product: Product) => void;
  onProductUpdated: (product: Product) => void;
  onProductDeleted: (productId: string) => void;
}

const VIEW_MODES: ProductImageSlide['viewMode'][] = ['hero', 'detail', 'lifestyle', 'angle'];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export const ProductCrudManager: React.FC<Props> = ({
  products,
  onProductCreated,
  onProductUpdated,
  onProductDeleted,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Cases');
  const [brand, setBrand] = useState('7 primee');
  const [price, setPrice] = useState('1499');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [warranty, setWarranty] = useState('24 Months 7 primee Replacement Warranty');
  const [inStock, setInStock] = useState(true);
  const [imageDrafts, setImageDrafts] = useState<UploadedImageDraft[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Cases');
    setBrand('7 primee');
    setPrice('1499');
    setCompareAtPrice('');
    setTagline('');
    setDescription('');
    setWarranty('24 Months 7 primee Replacement Warranty');
    setInStock(true);
    setImageDrafts([]);
    setImageUrlInput('');
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category);
    setBrand(p.brand);
    setPrice(String(p.price));
    setCompareAtPrice(p.compareAtPrice ? String(p.compareAtPrice) : '');
    setTagline(p.tagline);
    setDescription(p.description);
    setWarranty(p.warranty || '24 Months 7 primee Replacement Warranty');
    setInStock(p.inStock);
    setImageDrafts(
      (p.images ?? []).map((img) => ({
        url: img.url,
        label: img.label,
        viewMode: img.viewMode,
      }))
    );
    setStatusMsg(`Editing ${p.name} (${p.id})`);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const drafts: UploadedImageDraft[] = [];
    for (let i = 0; i < files.length; i++) {
      const dataUrl = await readFileAsDataUrl(files[i]);
      const idx = imageDrafts.length + i;
      drafts.push({
        dataUrl,
        label: idx === 0 ? 'Studio Front View' : `Product View ${idx + 1}`,
        viewMode: VIEW_MODES[idx % VIEW_MODES.length],
      });
    }
    setImageDrafts((prev) => [...prev, ...drafts]);
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const clean = imageUrlInput.trim();
    if (!clean) return;
    const idx = imageDrafts.length;
    setImageDrafts((prev) => [
      ...prev,
      {
        url: clean,
        label: idx === 0 ? 'Studio Front View' : `Product View ${idx + 1}`,
        viewMode: VIEW_MODES[idx % VIEW_MODES.length],
      },
    ]);
    setImageUrlInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) return;
    setSaving(true);
    setStatusMsg('');

    const hasNewDataUploads = imageDrafts.some((d) => Boolean(d.dataUrl));

    if (editingId) {
      const res = await api.replaceProduct(editingId, {
        name: name.trim(),
        category: category as Product['category'],
        brand: brand.trim() || '7 primee',
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
        tagline: tagline.trim() || 'Precision mobile accessory',
        description: description.trim() || tagline.trim() || 'Precision mobile accessory',
        warranty: warranty.trim(),
        inStock,
        images:
          !hasNewDataUploads && imageDrafts.length > 0
            ? imageDrafts
                .filter((d) => Boolean(d.url))
                .map((d) => ({ url: d.url!, label: d.label, viewMode: d.viewMode }))
            : undefined,
        uploadedImages: hasNewDataUploads ? imageDrafts : undefined,
      });
      setSaving(false);
      if (res.error || !res.data?.product) {
        setStatusMsg(res.error || 'Failed to update product');
        return;
      }
      onProductUpdated(res.data.product);
      setStatusMsg(`Updated ${res.data.product.name} (${res.data.product.id})`);
      resetForm();
      return;
    }

    const created = await api.createProduct({
      name: name.trim(),
      category,
      brand: brand.trim() || '7 primee',
      price: Number(price) || 999,
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
      tagline: tagline.trim() || 'Precision mobile accessory',
      description: description.trim() || tagline.trim() || 'Precision mobile accessory',
      warranty: warranty.trim(),
      inStock,
      uploadedImages: imageDrafts.length > 0 ? imageDrafts : undefined,
    });
    setSaving(false);
    if (!created) {
      setStatusMsg('Could not create product. Ensure you are signed in as Store Manager or Super Admin.');
      return;
    }
    onProductCreated(created);
    setStatusMsg(`Created ${created.name} (ID: ${created.id}) with ${created.images?.length ?? 0} saved images`);
    resetForm();
  };

  const handleToggleStock = async (p: Product) => {
    const updated = await api.updateProduct(p.id, { inStock: !p.inStock });
    onProductUpdated(updated ?? { ...p, inStock: !p.inStock });
  };

  const handleDelete = async (p: Product) => {
    const res = await api.deleteProduct(p.id);
    if (res.error) {
      setStatusMsg(res.error);
      return;
    }
    onProductDeleted(p.id);
    if (editingId === p.id) resetForm();
    setStatusMsg(`Deleted ${p.name} (${p.id})`);
  };

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <form className="admin-panel-box" style={{ display: 'grid', gap: 12 }} onSubmit={handleSubmit}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h3 style={{ margin: 0 }}>{editingId ? `Edit Product (${editingId})` : 'Add New Product'}</h3>
          {editingId && (
            <button type="button" className="btn-glass" style={{ height: 32, fontSize: 12 }} onClick={resetForm}>
              <X size={13} />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
          <input
            required
            className="dark-input"
            placeholder="Product name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <select
            className="dark-input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.slice(1).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            className="dark-input"
            placeholder="Brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
          />
          <input
            required
            type="number"
            className="dark-input"
            placeholder="Price (₹)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <input
            type="number"
            className="dark-input"
            placeholder="MRP / Compare Price (₹)"
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
          />
          <input
            className="dark-input"
            placeholder="Short tagline"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
          />
        </div>

        <textarea
          className="dark-input"
          rows={2}
          style={{ paddingTop: 10, paddingBottom: 10, minHeight: 62 }}
          placeholder="Full product description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Real-time Image Uploader */}
        <div className="order-card" style={{ gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ImagePlus size={16} color="#dc2626" />
              <strong style={{ fontSize: 13 }}>Product Images (Saved in DB with Product ID)</strong>
            </div>
            <label className="btn-glass" style={{ height: 34, fontSize: 12, cursor: 'pointer' }}>
              <Upload size={13} />
              <span>Upload Real-Time Photos</span>
              <input
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={handleFilesSelected}
              />
            </label>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              className="dark-input"
              style={{ flex: 1, minWidth: 180 }}
              placeholder="Or paste an image URL..."
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
            />
            <button type="button" className="btn-glass" onClick={handleAddImageUrl}>
              Add URL
            </button>
          </div>

          {imageDrafts.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
              {imageDrafts.map((img, idx) => (
                <div key={idx} className="order-card" style={{ padding: 8, gap: 6 }}>
                  <div style={{ position: 'relative', height: 76, borderRadius: 8, overflow: 'hidden', background: '#181822' }}>
                    <img
                      src={img.dataUrl || img.url}
                      alt={img.label}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <button
                      type="button"
                      className="btn-glass"
                      style={{ position: 'absolute', top: 4, right: 4, width: 24, height: 24, padding: 0 }}
                      aria-label="Remove image"
                      onClick={() => setImageDrafts((prev) => prev.filter((_, k) => k !== idx))}
                    >
                      <X size={12} />
                    </button>
                  </div>
                  <input
                    className="dark-input"
                    style={{ fontSize: 11, minHeight: 30, padding: '4px 8px' }}
                    value={img.label}
                    onChange={(e) =>
                      setImageDrafts((prev) =>
                        prev.map((d, k) => (k === idx ? { ...d, label: e.target.value } : d))
                      )
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
            <span>In Stock &amp; Active</span>
          </label>
          <button type="submit" className="ref-cta-btn" disabled={saving}>
            <Plus size={14} />
            <span>{saving ? 'Saving...' : editingId ? 'Save Product Changes' : 'Create Product'}</span>
          </button>
        </div>

        {statusMsg && (
          <div style={{ fontSize: 13, color: '#22C55E', fontWeight: 600 }}>{statusMsg}</div>
        )}
      </form>

      <div className="admin-panel-box">
        <h3>Inventory &amp; Catalog ({products.length} SKUs)</h3>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img
                      src={resolveMediaUrl(p.images?.[0]?.url)}
                      alt={p.name}
                      style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', display: 'block' }}
                    />
                  </td>
                  <td>
                    <strong>{p.name}</strong>
                    <span style={{ display: 'block', fontSize: 11, color: 'var(--ink-muted)' }}>
                      {p.id} · {p.sku}
                    </span>
                  </td>
                  <td>{p.category}</td>
                  <td>{formatINR(p.price)}</td>
                  <td>
                    <button
                      type="button"
                      className={`status-pill ${p.inStock ? 'ok' : 'warn'}`}
                      onClick={() => handleToggleStock(p)}
                    >
                      {p.inStock ? 'In Stock' : 'Out of Stock'}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ height: 30, fontSize: 12 }}
                        onClick={() => startEdit(p)}
                      >
                        <Edit3 size={12} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ height: 30, fontSize: 12 }}
                        aria-label={`Delete ${p.name}`}
                        onClick={() => handleDelete(p)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
