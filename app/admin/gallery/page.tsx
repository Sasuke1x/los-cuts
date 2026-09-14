import { redirect } from 'next/navigation';
import { isGalleryEditor, configured } from '../../gallery-access';
import Manager from './manager';
import './manager.css';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Gallery Manager | LOS CUTS',
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (!configured())
    return (
      <main className="manager-access">
        <h1>Gallery setup is in progress.</h1>
        <p>The owner needs to finish setting up gallery access.</p>
        <a href="/gallery">View gallery</a>
      </main>
    );
  if (!(await isGalleryEditor())) redirect('/admin/login');
  return <Manager />;
}
