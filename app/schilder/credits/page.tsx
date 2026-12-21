import { redirect } from 'next/navigation';

/** Credits are gone: every lead is paid directly. Old links land on the payments page. */
export default function Page() {
  redirect('/schilder/betalingen');
}
