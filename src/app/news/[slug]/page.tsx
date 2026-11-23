import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Chip, PostCard } from "@/components/cards";
import { Comments } from "@/components/Comments";
import { Cover } from "@/components/Cover";
import { getArt } from "@/lib/art";
import { getPost, getPosts } from "@/lib/content";

// Members only: the gate in the root layout holds this page back for visitors.
export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return { title: post ? `${post.title} | Nerddom United` : "Nerddom United" };
}

async function PostPageContent({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  const [art, posts] = await Promise.all([getArt(), getPosts()]);
  const postArt = post.artFrom ? art[post.artFrom] : undefined;
  const more = posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <main className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
      <Link href="/news" className="text-link">
        All news
      </Link>

      <article className="mt-6">
        <Chip channel={post.channel} />
        <h1 className="display mt-3 max-w-4xl text-4xl sm:text-6xl">{post.title}</h1>
        <p className="mt-4 text-dim">
          {post.author}, {post.date}. {post.readMins} min read
        </p>
        {(postArt?.banner || postArt?.cover) && (
          <Cover
            title={post.title}
            channel={post.channel}
            src={postArt.banner ?? postArt.cover}
            sizes="(min-width: 1152px) 1088px, 100vw"
            className="mt-8 aspect-[16/6] w-full rounded-2xl"
            priority
          />
        )}
        <div className="prose mt-10">
          {post.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </article>

      <Comments kind="post" target={post.slug} />

      <section className="mt-16">
        <h2 className="display text-3xl">Keep reading</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {more.map((p) => (
            <PostCard key={p.slug} post={p} art={p.artFrom ? art[p.artFrom] : undefined} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default function PostPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <PostPageContent params={params} />
    </Suspense>
  );
}
