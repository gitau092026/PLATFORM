import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Tag, AlignLeft, DollarSign, Image as ImageIcon, Layout, Box } from 'lucide-react';
import { Header } from '../components/Header';

export const Route = createFileRoute('/admin/product/$productId')({
  component: AdminProductForm,
});

function AdminProductForm() {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { productId } = Route.useParams();
  const queryClient = useQueryClient();
  const isNew = productId === 'new';

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    slug: '',
    type: 'E-Book',
    description: '',
    priceUsd: 0,
    originalPriceUsd: 0,
    priceKes: 0,
    originalPriceKes: 0,
    coverImage: 'https://xnvibozhaztmwxgfbzvy.supabase.co/storage/v1/object/public/product-files/book-cover.png',
    pdfAssetUrl: 'guide.pdf',
    stats: '[]',
    features: '[]',
    benefits: '[]',
  });

  const { isLoading: productLoading } = useQuery({
    queryKey: ['admin-product', productId],
    queryFn: async () => {
      if (isNew) return null;
      const { data, error } = await supabase.from('products').select('*').eq('id', productId).single();
      if (error) throw error;
      
      // Populate form
      setFormData({
        title: data.title,
        subtitle: data.subtitle,
        slug: data.slug,
        type: data.type,
        description: data.description,
        priceUsd: data.priceUsd,
        originalPriceUsd: data.originalPriceUsd,
        priceKes: data.priceKes,
        originalPriceKes: data.originalPriceKes,
        coverImage: data.coverImage,
        pdfAssetUrl: data.pdfAssetUrl,
        stats: JSON.stringify(data.stats, null, 2),
        features: JSON.stringify(data.features, null, 2),
        benefits: JSON.stringify(data.benefits, null, 2),
      });
      return data;
    },
    enabled: !isNew && !!user,
  });

  const saveMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      // Parse JSON fields safely
      let stats = [], features = [], benefits = [];
      try { stats = JSON.parse(data.stats); } catch (e) {}
      try { features = JSON.parse(data.features); } catch (e) {}
      try { benefits = JSON.parse(data.benefits); } catch (e) {}

      const payload = {
        title: data.title,
        subtitle: data.subtitle,
        slug: data.slug,
        type: data.type,
        description: data.description,
        "priceUsd": Number(data.priceUsd),
        "originalPriceUsd": Number(data.originalPriceUsd),
        "priceKes": Number(data.priceKes),
        "originalPriceKes": Number(data.originalPriceKes),
        "coverImage": data.coverImage,
        "pdfAssetUrl": data.pdfAssetUrl,
        stats,
        features,
        benefits,
      };

      if (!isNew) {
        const { error } = await supabase.from('products').update(payload).eq('id', productId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate({ to: '/admin' });
    }
  });

  if (authLoading || productLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-white">Loading...</div>;
  }

  if (!user) {
    navigate({ to: '/login' });
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'coverImage' | 'pdfAssetUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (field === 'coverImage') setUploadingCover(true);
    else setUploadingPdf(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage.from('product-files').upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage.from('product-files').getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, [field]: publicUrlData.publicUrl }));
    } catch (err: any) {
      alert(`Error uploading file: ${err.message}`);
    } finally {
      if (field === 'coverImage') setUploadingCover(false);
      else setUploadingPdf(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-foreground flex flex-col font-sans pb-20 selection:bg-primary/30 relative">
      {/* Background gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      <Header />
      
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 sm:px-6 relative z-10">
        <Link to="/admin" className="inline-flex items-center gap-2 text-sm font-medium text-white/50 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-4xl font-display font-bold tracking-tight text-white">
              {isNew ? 'Create Product' : 'Edit Product'}
            </h1>
            <p className="text-white/50 mt-2 text-sm">Fill out the details below to publish your digital product.</p>
          </div>
          <button
            onClick={handleSubmit}
            disabled={saveMutation.isPending}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:hover:scale-100"
          >
            <Save className="h-4 w-4" />
            {saveMutation.isPending ? 'Saving...' : 'Save Product'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Main Details */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Basic Details Card */}
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-xl">
                <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                  <div className="p-2 bg-primary/20 rounded-lg text-primary">
                    <Tag className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Basic Information</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-white/70 mb-2">Product Title</label>
                    <input required name="title" value={formData.title} onChange={handleChange} className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-white/20" placeholder="e.g. Digital Product" />
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-sm font-medium text-white/70 mb-2">Subtitle</label>
                    <input required name="subtitle" value={formData.subtitle} onChange={handleChange} className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-white/20" placeholder="e.g. Profit System" />
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-sm font-medium text-white/70 mb-2">URL Slug</label>
                    <input required name="slug" value={formData.slug} onChange={handleChange} className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-white/20" placeholder="e.g. digital-product" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-white/70 mb-2">Description</label>
                    <textarea required name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-white/20" placeholder="A brief description of your product..." />
                  </div>
                </div>
              </div>

              {/* JSON Data Card */}
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-xl">
                <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                  <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
                    <Layout className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Features & Data</h2>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Stats (JSON Array)</label>
                    <textarea name="stats" value={formData.stats} onChange={handleChange} rows={4} className="w-full font-mono text-xs rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white/80 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Features (JSON Array)</label>
                    <textarea name="features" value={formData.features} onChange={handleChange} rows={6} className="w-full font-mono text-xs rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white/80 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Benefits (JSON String Array)</label>
                    <textarea name="benefits" value={formData.benefits} onChange={handleChange} rows={4} className="w-full font-mono text-xs rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white/80 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all" />
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column - Pricing & Media */}
            <div className="space-y-8">
              
              {/* Pricing Card */}
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-xl">
                <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                  <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Pricing</h2>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Price (USD)</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-white/40">$</span>
                      <input required type="number" step="0.01" name="priceUsd" value={formData.priceUsd} onChange={handleChange} className="w-full rounded-xl border border-white/10 bg-black/40 pl-8 pr-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Original Price (USD)</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-white/40">$</span>
                      <input required type="number" step="0.01" name="originalPriceUsd" value={formData.originalPriceUsd} onChange={handleChange} className="w-full rounded-xl border border-white/10 bg-black/40 pl-8 pr-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all" />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/5">
                    <label className="block text-sm font-medium text-white/70 mb-2">Price (KES)</label>
                    <input required type="number" name="priceKes" value={formData.priceKes} onChange={handleChange} className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Original Price (KES)</label>
                    <input required type="number" name="originalPriceKes" value={formData.originalPriceKes} onChange={handleChange} className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all" />
                  </div>
                </div>
              </div>

              {/* Media Card */}
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-xl">
                <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                  <div className="p-2 bg-pink-500/20 rounded-lg text-pink-400">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Media & Type</h2>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Product Type</label>
                    <select name="type" value={formData.type} onChange={handleChange} className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all">
                      <option value="E-Book" className="bg-[#111]">E-Book</option>
                      <option value="Video Course" className="bg-[#111]">Video Course</option>
                      <option value="Masterclass" className="bg-[#111]">Masterclass</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Cover Image URL</label>
                    <div className="flex gap-2">
                      <input required name="coverImage" value={formData.coverImage} onChange={handleChange} className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all" />
                      <label className={`flex items-center justify-center px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary font-medium rounded-xl cursor-pointer transition-colors ${uploadingCover ? 'opacity-50 pointer-events-none' : ''}`}>
                        {uploadingCover ? '...' : 'Upload'}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'coverImage')} />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">PDF Asset URL</label>
                    <div className="flex gap-2">
                      <input required name="pdfAssetUrl" value={formData.pdfAssetUrl} onChange={handleChange} className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all" />
                      <label className={`flex items-center justify-center px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary font-medium rounded-xl cursor-pointer transition-colors ${uploadingPdf ? 'opacity-50 pointer-events-none' : ''}`}>
                        {uploadingPdf ? '...' : 'Upload'}
                        <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleFileUpload(e, 'pdfAssetUrl')} />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
          
          {saveMutation.isError && (
            <div className="text-red-400 text-sm mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
              <span className="font-bold">Error saving product:</span> {saveMutation.error.message}
            </div>
          )}
        </form>
      </main>
    </div>
  );
}
