import { redirect } from 'next/navigation';
import { isGalleryEditor } from '../../../gallery-access';
import PublishedPage from '../../../cms-page';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Private draft preview | LOS CUTS',
  robots: { index: false, follow: false },
};
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isGalleryEditor())) redirect('/admin/login');
  const { id } = await params;
  return (
    <>
      <div className="cms-preview-bar">
        Private saved draft · <a href={'/admin?id=' + id}>Back to editor</a>
      </div>
      <PublishedPage id={id} draft />
    </>
  );
}
