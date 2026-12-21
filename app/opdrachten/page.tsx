import { redirect } from 'next/navigation';

/** The public job counts page is gone (low numbers put people off); old links land on the page for painters. */
export default function Page() {
  redirect('/voor-schilders');
}
