import { queryCollection } from '@nuxt/content/server';
import { Feed } from 'feed';

export default defineEventHandler(async (event) => {
	const allPosts = await queryCollection(event, 'blog').all();

	const posts = allPosts.filter(p => !p.path.startsWith('/blog/_')).sort((a, b) => {
		return new Date(b.date).getTime() - new Date(a.date).getTime();
	});

	const feed = new Feed({
		title: 'Pretendo Network Blog',
		description: 'The latest updates in condensed chunks',
		updated: posts[0] ? new Date(posts[0].date) : undefined,
		id: 'http://pretendo.network/',
		link: 'https://pretendo.network/blog/',
		image: 'https://pretendo.network/assets/images/opengraph/opengraph-image.png',
		favicon: 'http://pretendo.network/favicon.ico',
		copyright: 'Pretendo Network',
		feedLinks: {
			rss: 'https://pretendo.network/blog/feed.xml'
		}
	});

	feed.addExtension({
		name: '_attributes',
		objects: { 'xmlns:dc': 'http://purl.org/dc/elements/1.1/' }
	});

	posts.forEach((post) => {
		feed.addItem({
			title: post.title,
			id: post.path,
			link: `https://pretendo.network${post.path}`,
			description: post.caption,
			extensions: [
				{ name: 'dc:creator', objects: { _text: post.author } }
			],
			date: new Date(post.date),
			image: new URL(post.cover_image, 'https://pretendo.network').href
		});
	});

	feed.addCategory('Technology');

	setHeader(event, 'content-type', 'application/rss+xml');

	return feed.rss2();
});
