/* The site search index, built at build time and fetched by the header search sheet only when it is opened. */
import { searchItems } from '@/lib/searchItems';
export const dynamic = 'force-static';
export const GET = () => Response.json(searchItems());
