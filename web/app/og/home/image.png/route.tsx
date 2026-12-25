import demo from '@/lib/demo.json';
import { home } from '@/lib/home';
import { socialCard } from '@/lib/og';
import { site } from '@/lib/site';

export const revalidate = false;

export function GET() {
  return socialCard({
    title: site.tagline,
    description: home.lede,
    context: demo.sessions[0].steps[0].command.split(' | ')[0],
  });
}
