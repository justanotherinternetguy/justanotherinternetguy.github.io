import { getCollection, type CollectionEntry } from 'astro:content';

/** Every post, newest first, including the ones with a page of their own. */
export async function getPosts() {
	return (await getCollection('posts')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Where a post lives: its own page if it has one, else /posts/<id>.html. */
export const postHref = (post: CollectionEntry<'posts'>) => post.data.page ?? `/posts/${post.id}.html`;
