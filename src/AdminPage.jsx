import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { defaultProducts } from './catalog.js';
import { getProductStoragePath, mapProduct } from './lib/products.js';
import { supabase, supabaseConfigured } from './lib/supabase.js';

const buttonClass = 'inline-block cursor-pointer rounded-full bg-[#333] px-6 py-2.5 text-[15px] text-white transition-colors hover:bg-[#e97db1] disabled:cursor-not-allowed disabled:opacity-60';
const imageLimit = 5 * 1024 * 1024;

function extensionForType(type) {
  return ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' })[type] || null;
}

async function uploadProductImage(file, path) {
  if (!extensionForType(file.type)) throw new Error('Use a JPEG, PNG, WebP, or GIF image.');
  if (file.size > imageLimit) throw new Error('Choose an image smaller than 5 MB.');
  const { error } = await supabase.storage.from('products').upload(path, file, {
    contentType: file.type,
    cacheControl: '3600',
    upsert: true,
  });
  if (error) throw error;
  return supabase.storage.from('products').getPublicUrl(path).data.publicUrl;
}

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const signIn = async (event) => {
    event.preventDefault();
    setBusy(true);
    setErrorMessage('');
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setErrorMessage(error.message);
    } catch (error) {
      setErrorMessage(error.message || 'Could not sign in. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const requestPasswordReset = async () => {
    if (!email.trim()) {
      setErrorMessage('Enter your admin email first.');
      return;
    }
    setBusy(true);
    setErrorMessage('');
    setNotice('');
    try {
      const redirectTo = new URL('/admin/reset-password', window.location.origin).href;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error) setErrorMessage(error.message);
      else setNotice('If an account exists for that email, Supabase will send a password reset link.');
    } catch (error) {
      setErrorMessage(error.message || 'Could not request a password reset.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-md rounded-xl border border-black/10 bg-white p-7 shadow-sm">
      <h1 className="text-[32px] font-semibold text-[#333]">Admin sign in</h1>
      <form className="mt-6 grid gap-4" onSubmit={signIn}>
        <label className="grid gap-1.5 text-sm text-[#555]">Email
          <input className="rounded border border-black/20 px-3 py-2.5 text-base text-[#333]" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label className="grid gap-1.5 text-sm text-[#555]">Password
          <input className="rounded border border-black/20 px-3 py-2.5 text-base text-[#333]" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {notice && <p className="text-sm text-green-800" role="status">{notice}</p>}
        {errorMessage && <p className="text-sm text-red-700" role="alert">{errorMessage}</p>}
        <button className={buttonClass} type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <button className="justify-self-start text-sm text-[#666] underline hover:text-[#e97db1] disabled:opacity-50" type="button" onClick={requestPasswordReset} disabled={busy}>Forgot password?</button>
      </form>
    </section>
  );
}

function PasswordResetForm() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const updatePassword = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    if (password !== confirmPassword) {
      setErrorMessage('The passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) setErrorMessage(error.message);
      else setDone(true);
    } catch (error) {
      setErrorMessage(error.message || 'Could not update the password.');
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
    await supabase.auth.signOut();
    navigate('/admin', { replace: true });
  };

  return (
    <section className="mx-auto max-w-md rounded-xl border border-black/10 bg-white p-7 shadow-sm">
      <h1 className="text-[30px] font-semibold text-[#333]">Set a new password</h1>
      {done ? (
        <>
          <p className="mt-3 text-sm leading-6 text-green-800" role="status">Your password was updated. Sign in with the new password.</p>
          <button className={`${buttonClass} mt-5`} type="button" onClick={finish}>Continue to sign in</button>
        </>
      ) : (
        <form className="mt-5 grid gap-4" onSubmit={updatePassword}>
          <label className="grid gap-1.5 text-sm text-[#555]">New password
            <input className="rounded border border-black/20 px-3 py-2.5 text-base text-[#333]" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>
          <label className="grid gap-1.5 text-sm text-[#555]">Confirm new password
            <input className="rounded border border-black/20 px-3 py-2.5 text-base text-[#333]" type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
          </label>
          {errorMessage && <p className="text-sm text-red-700" role="alert">{errorMessage}</p>}
          <button className={buttonClass} type="submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
        </form>
      )}
    </section>
  );
}

function ProductForm({ product, onCancel, onSave }) {
  const [name, setName] = useState(product?.name || '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [oldPrice, setOldPrice] = useState(product?.oldPrice == null ? '' : String(product.oldPrice));
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(product?.image || '');
  const [errorMessage, setErrorMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const chooseImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!extensionForType(file.type)) {
      setErrorMessage('Use a JPEG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > imageLimit) {
      setErrorMessage('Choose an image smaller than 5 MB.');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrorMessage('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setBusy(true);
    try {
      await onSave({
        id: product?.id,
        name: name.trim(),
        price: Number(price),
        oldPrice: oldPrice === '' ? null : Number(oldPrice),
        imageUrl: product?.image || '',
        imageFile,
      });
    } catch (error) {
      setErrorMessage(error.message || 'Could not save this product.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mb-8 rounded-xl border border-black/10 bg-white p-5 shadow-sm sm:p-7">
      <h2 className="text-[23px] font-semibold">{product ? 'Update product' : 'Add a product'}</h2>
      <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <label className="grid gap-1.5 text-sm text-[#555] sm:col-span-2">Product name
          <input className="rounded border border-black/20 px-3 py-2.5 text-base text-[#333]" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required />
        </label>
        <label className="grid gap-1.5 text-sm text-[#555]">Price (Rs.)
          <input className="rounded border border-black/20 px-3 py-2.5 text-base text-[#333]" type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} required />
        </label>
        <label className="grid gap-1.5 text-sm text-[#555]">Previous price (optional)
          <input className="rounded border border-black/20 px-3 py-2.5 text-base text-[#333]" type="number" min="0" step="0.01" value={oldPrice} onChange={(event) => setOldPrice(event.target.value)} />
        </label>
        <label className="grid gap-1.5 text-sm text-[#555] sm:col-span-2">Product image (up to 5 MB)
          <input className="rounded border border-black/20 px-3 py-2.5 text-sm text-[#333] file:mr-3 file:rounded-full file:border-0 file:bg-[#fff0f7] file:px-4 file:py-2" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={chooseImage} required={!product} />
        </label>
        {imagePreview && <img className="h-36 w-36 rounded border border-black/10 bg-[#fff9fc] object-contain p-2 sm:col-span-2" src={imagePreview} alt="Product preview" />}
        {errorMessage && <p className="text-sm text-red-700 sm:col-span-2" role="alert">{errorMessage}</p>}
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button className={buttonClass} type="submit" disabled={busy}>{busy ? 'Saving…' : product ? 'Save changes' : 'Add product'}</button>
          {product && <button className="rounded-full border border-black/20 px-5 py-2 text-sm" type="button" onClick={onCancel}>Cancel</button>}
        </div>
      </form>
    </section>
  );
}

function AdminPanel({ products, onProductSaved, onProductDeleted, onCatalogImported }) {
  const [editingProduct, setEditingProduct] = useState(null);
  const [notice, setNotice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const saveProduct = async ({ id, name, price, oldPrice, imageUrl, imageFile }) => {
    if (!name || !Number.isFinite(price) || price < 0 || (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice < 0))) {
      throw new Error('Enter a name and valid prices.');
    }
    let finalImageUrl = imageUrl;
    let uploadedPath = null;
    if (imageFile) {
      const extension = extensionForType(imageFile.type);
      uploadedPath = `catalog/${crypto.randomUUID()}.${extension}`;
      finalImageUrl = await uploadProductImage(imageFile, uploadedPath);
    }
    const values = { name, price, old_price: oldPrice, image_url: finalImageUrl };
    const query = id
      ? supabase.from('products').update(values).eq('id', id).select().single()
      : supabase.from('products').insert(values).select().single();
    const { data, error } = await query;
    if (error) throw error;
    if (imageFile && imageUrl) {
      const oldPath = getProductStoragePath(imageUrl);
      if (oldPath) await supabase.storage.from('products').remove([oldPath]);
    }
    onProductSaved(mapProduct(data));
    setEditingProduct(null);
    setNotice(id ? 'Product updated.' : 'Product added.');
    setErrorMessage('');
  };

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    setBusy(true);
    setErrorMessage('');
    const { error } = await supabase.from('products').delete().eq('id', product.id);
    if (error) {
      setErrorMessage(error.message);
      setBusy(false);
      return;
    }
    const imagePath = getProductStoragePath(product.image);
    if (imagePath) await supabase.storage.from('products').remove([imagePath]);
    onProductDeleted(product.id);
    setNotice('Product deleted.');
    setBusy(false);
  };

  const importCatalog = async () => {
    if (products.length > 0) return;
    setBusy(true);
    setErrorMessage('');
    setNotice('Importing current products and images…');
    try {
      const rows = [];
      for (const product of defaultProducts) {
        const response = await fetch(product.image);
        if (!response.ok) throw new Error(`Could not read the image for ${product.name}.`);
        const file = await response.blob();
        if (file.size > imageLimit) throw new Error(`${product.name} has an image larger than 5 MB.`);
        const extension = extensionForType(file.type) || 'png';
        const path = `catalog/${product.id}.${extension}`;
        const imageUrl = await uploadProductImage(new File([file], `${product.id}.${extension}`, { type: file.type || 'image/png' }), path);
        rows.push({
          legacy_id: product.id,
          name: product.name,
          price: product.price,
          old_price: product.oldPrice ?? null,
          image_url: imageUrl,
        });
      }
      const { data, error } = await supabase.from('products').insert(rows).select();
      if (error) throw error;
      const mappedProducts = data.map(mapProduct);
      onCatalogImported(mappedProducts);
      setNotice(`Imported ${mappedProducts.length} products.`);
    } catch (error) {
      setNotice('');
      setErrorMessage(error.message || 'Catalog import failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-[36px] font-semibold text-[#333]">Product admin</h1><p className="mt-1 text-[#666]">Add, update, or remove products from the catalog.</p></div>
        <button className="rounded-full border border-black/20 px-5 py-2 text-sm hover:bg-[#fff0f7]" type="button" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>
      {notice && <p className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-800" role="status">{notice}</p>}
      {errorMessage && <p className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">{errorMessage}</p>}
      {editingProduct && <ProductForm key={editingProduct.id} product={editingProduct} onCancel={() => setEditingProduct(null)} onSave={saveProduct} />}
      {!editingProduct && <ProductForm onSave={saveProduct} />}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[23px] font-semibold">Products ({products.length})</h2>
          {products.length === 0 && <button className={buttonClass} type="button" onClick={importCatalog} disabled={busy}>{busy ? 'Importing…' : 'Import current catalog'}</button>}
        </div>
        {products.length === 0 ? <p className="rounded-lg bg-[#fff9fc] p-6 text-[#666]">No products in Supabase yet. Import the current catalog or add a product above.</p> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article key={product.id} className="flex gap-4 rounded-lg border border-black/10 bg-white p-4 shadow-sm">
                <img className="h-24 w-24 shrink-0 rounded bg-[#fff9fc] object-contain" src={product.image} alt={product.name} />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold">{product.name}</h3>
                  <p className="mt-1 text-sm text-[#e97db1]">Rs. {product.price.toLocaleString('en-IN')}</p>
                  <div className="mt-3 flex gap-4 text-sm">
                    <button className="underline hover:text-[#e97db1] disabled:opacity-50" type="button" disabled={busy} onClick={() => setEditingProduct(product)}>Edit</button>
                    <button className="underline hover:text-red-700 disabled:opacity-50" type="button" disabled={busy} onClick={() => deleteProduct(product)}>Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function AdminPage({ products, onProductSaved, onProductDeleted, onCatalogImported, session, sessionLoading, passwordRecovery }) {
  const [membership, setMembership] = useState({ status: 'checking', error: '' });

  useEffect(() => {
    let active = true;
    if (!session?.user) {
      setMembership({ status: 'signed-out', error: '' });
      return () => { active = false; };
    }
    setMembership({ status: 'checking', error: '' });
    supabase.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        setMembership(error
          ? { status: 'error', error: error.message }
          : { status: data ? 'admin' : 'not-admin', error: '' });
      });
    return () => { active = false; };
  }, [session]);

  return (
    <main className="min-h-[70vh] px-[9%] pb-12 pt-[120px] max-[991px]:px-5">
      {!supabaseConfigured ? (
        <section className="mx-auto max-w-xl rounded-xl border border-[#f1c9dc] bg-[#fff7fb] p-6 text-[#70455a]">
          <h1 className="text-[28px] font-semibold">Supabase connection needed</h1>
          <p className="mt-2 text-sm leading-6">Add the Project URL and publishable key to `.env.local`, then restart the app.</p>
        </section>
      ) : sessionLoading ? (
        <p className="text-[#666]" role="status">Restoring your session…</p>
      ) : passwordRecovery && session ? (
        <PasswordResetForm />
      ) : membership.status === 'signed-out' ? (
        <LoginForm />
      ) : membership.status === 'checking' ? (
        <p className="text-[#666]" role="status">Checking admin access…</p>
      ) : membership.status === 'error' ? (
        <section className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-red-800" role="alert">
          <h1 className="text-[24px] font-semibold">Could not verify admin access</h1><p className="mt-2 text-sm">{membership.error}</p>
          <button className="mt-4 underline" type="button" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </section>
      ) : membership.status === 'not-admin' ? (
        <section className="mx-auto max-w-xl rounded-xl border border-[#f1c9dc] bg-[#fff7fb] p-6 text-[#70455a]">
          <h1 className="text-[28px] font-semibold">Admin access not assigned</h1>
          <p className="mt-2 text-sm leading-6">This account is signed in, but it is not listed in the Supabase `admin_users` table.</p>
          <button className="mt-4 underline" type="button" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </section>
      ) : (
        <AdminPanel products={products} onProductSaved={onProductSaved} onProductDeleted={onProductDeleted} onCatalogImported={onCatalogImported} />
      )}
    </main>
  );
}
