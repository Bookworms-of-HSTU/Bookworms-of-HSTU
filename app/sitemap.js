import { adminDb } from './lib/firebase/server';

const URL = 'https://bookworms-of-hstu.vercel.app';

export default async function sitemap() {
  const staticRoutes = [
    { path: '', changefreq: 'daily', priority: 1.0 },
    { path: '/about', changefreq: 'monthly', priority: 0.8 },
    { path: '/contact', changefreq: 'monthly', priority: 0.5 },
    { path: '/gallery', changefreq: 'weekly', priority: 0.7 },
    { path: '/library', changefreq: 'weekly', priority: 0.7 },
    { path: '/magazine', changefreq: 'weekly', priority: 0.7 },
    { path: '/notices', changefreq: 'daily', priority: 0.9 },
    { path: '/blog', changefreq: 'daily', priority: 0.9 },
  ];

  const routes = staticRoutes.map(route => ({
    url: `${URL}${route.path}`,
    lastModified: new Date().toISOString(),
    changefreq: route.changefreq,
    priority: route.priority,
  }));

  // Get dynamic routes from the 'blogs' collection
  try {
    const blogsSnapshot = await adminDb.collection('blogs').get();
    const blogs = blogsSnapshot.docs.map(doc => {
      const data = doc.data();
      // Use Firestore's update time or a created timestamp for lastModified
      const lastModifiedDate = doc.updateTime?.toDate() || data.createdAt?.toDate();
      return {
        url: `${URL}/blog/${doc.id}`,
        lastModified: lastModifiedDate ? lastModifiedDate.toISOString() : new Date().toISOString(),
        changefreq: 'weekly',
        priority: 0.6,
      };
    });
    
    // Combine and return all routes
    return [...routes, ...blogs];

  } catch (error) {
    console.error("Error fetching blog posts for sitemap:", error);
    // If we can't fetch dynamic routes, return just the static ones.
    return routes;
  }
}
