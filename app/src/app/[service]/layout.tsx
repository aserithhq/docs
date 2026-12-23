import { notFound } from 'next/navigation';
import DocsFrame from '@/components/DocsFrame';
import { getService, getServices, getServiceTree } from '@/lib/source';

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ service: s.slug }));
}

export default async function ServiceLayout({
  params,
  children,
}: {
  params: Promise<{ service: string }>;
  children: React.ReactNode;
}) {
  const { service: serviceSlug } = await params;
  const [services, current, tree] = await Promise.all([
    getServices(),
    getService(serviceSlug),
    getServiceTree(serviceSlug),
  ]);
  if (!current || !tree) notFound();

  return (
    <DocsFrame services={services} currentService={current} tree={tree}>
      {children}
    </DocsFrame>
  );
}
