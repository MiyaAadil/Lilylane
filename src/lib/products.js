export function mapProduct(row) {
  return {
    id: row.id,
    legacyId: row.legacy_id ?? null,
    name: row.name,
    image: row.image_url,
    price: Number(row.price),
    ...(row.old_price == null ? {} : { oldPrice: Number(row.old_price) }),
  };
}

export function getProductStoragePath(imageUrl) {
  try {
    const pathname = new URL(imageUrl).pathname;
    const marker = '/storage/v1/object/public/products/';
    const markerIndex = pathname.indexOf(marker);
    return markerIndex < 0 ? null : decodeURIComponent(pathname.slice(markerIndex + marker.length));
  } catch {
    return null;
  }
}
