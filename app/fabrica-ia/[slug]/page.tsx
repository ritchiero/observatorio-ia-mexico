import { notFound } from 'next/navigation';
import { FabricaDetail, fabricaMetadata } from '@/components/FabricaIa';
import { fabricaProject, fabricaProjects } from '@/data/fabrica-ia';

export const dynamicParams = false;
export function generateStaticParams() { return fabricaProjects.map(({slug}) => ({slug})); }

type Props = { params: Promise<{slug: string}> };
export async function generateMetadata({params}: Props) {
  const project = fabricaProject((await params).slug);
  if (!project) notFound();
  return fabricaMetadata('es', project);
}
export default async function Page({params}: Props) {
  const project = fabricaProject((await params).slug);
  if (!project) notFound();
  return <FabricaDetail project={project} lang="es" />;
}
